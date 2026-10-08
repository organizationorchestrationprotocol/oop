'use strict';
const {runtimePaths}=require('./runtime-paths.cjs');
const {expandInstructionRecords,composeRuntimeInstructions}=require('./runtime-instructions.cjs');
// Owned local guidance discovery. Neither readable instructions nor valid grants establish native permission.
function runtimeGuidance(){
  const pathPolicy=runtimePaths();
  const fs=process.getBuiltinModule('node:fs'),path=process.getBuiltinModule('node:path'),{createHash}=process.getBuiltinModule('node:crypto');
  const identity=bytes=>'sha256:'+createHash('sha256').update(bytes).digest('hex');
  const guidePath=root=>path.join(root,'configuration.json');
  const unavailable=(root,status,reason)=>({status,tool_type:path.basename(root),locator:guidePath(root),reason,
    next_action:'Resolve owned guidance under the shared tool_guidance procedure; integration readiness remains unverified.'});
  function readConfiguration(root){
    const locator=guidePath(root);
    try{
      const stat=fs.lstatSync(locator);if(!stat.isFile()||stat.isSymbolicLink()||stat.nlink!==1||stat.size>262144||!pathPolicy.aliasFree(locator))return unavailable(root,'invalid','unsafe_guide');
      const raw=fs.readFileSync(locator);
      if(raw.length>262144)return unavailable(root,'invalid','unsafe_guide');
      const bytes=new TextDecoder('utf-8',{fatal:true}).decode(raw);
      const stack=[];
      for(let i=0;i<bytes.length;i++){
        const ch=bytes[i];
        if(ch==='"'){
          let end=i+1;for(;end<bytes.length;end++){if(bytes[end]==='\\'){end++;continue;}if(bytes[end]==='"')break;}
          const top=stack.at(-1);if(top?.keys&&top.key){const key=JSON.parse(bytes.slice(i,end+1));if(top.keys.has(key))return unavailable(root,'invalid','duplicate_json_field');top.keys.add(key);top.key=false;}i=end;
        }else if(ch==='{')stack.push({keys:new Set(),key:true});else if(ch==='[')stack.push({});else if(ch==='}'||ch===']')stack.pop();else if(ch===','&&stack.at(-1)?.keys)stack.at(-1).key=true;
      }
      const document=JSON.parse(bytes);
      if(!document||typeof document!=='object'||Array.isArray(document)||document.format!==1||
        Object.keys(document).some(key=>!['format','runtime','enforcement','guidance','instructions','adoption','identity','native'].includes(key)))return unavailable(root,'invalid','guide_header_invalid');
      return {document,bytes,locator};
    }catch(error){return unavailable(root,error.code==='ENOENT'?'missing':error instanceof SyntaxError?'invalid':'unavailable',error.code==='ENOENT'?'guide_absent':'guide_unreadable_or_invalid');}
  }
  function enforcementDisabled(configuration){
    const policy=configuration?.document?.enforcement;
    return !!policy&&Object.hasOwn(policy,'disabled')&&policy.disabled===true;
  }
  function discover(scope,registration,configuration=readConfiguration(scope.owned),contractIds=[],organization=[]){
    const root=scope.owned,tool=registration.runtime_name;
    if(!pathPolicy.runtimeLocation(scope.root,root,tool))return unavailable(root,'unknown','runtime_name_binding_unresolved');
    if(!configuration.document)return configuration;
    const {document:h,locator}=configuration;
    if(h.runtime?.runtime_name!==tool||registration.installation_uid!==undefined&&h.runtime.installation_uid!==registration.installation_uid)
      return unavailable(root,'unknown','runtime_identity_binding_unresolved');
    if(!Array.isArray(h.instructions)||h.instructions.length>32)return unavailable(root,'invalid','guide_header_invalid');
    const records=expandInstructionRecords(h.instructions,'workspace');
    const accepted=composeRuntimeInstructions({layers:{organization:{state:'found',records:organization},workspace:{state:'found',records}},
      canonical:()=>true,contractIds,sourceIdentity:null,sha:identity});
    const ownedIds=new Set(records.map(record=>record?.id));
    const conflicts=accepted.conflicts.filter(id=>id==='invalid-record'||ownedIds.has(id));
    if(conflicts.length)return {...unavailable(root,'invalid','instruction_conflict'),conflicts};
    const instructions=accepted.records.workspace;
    const recordsForDelivery=instructions.map(({authorization,...record})=>({...record,layer:'runtime',
      ...(authorization?{authorization:{...authorization,native_receipts:[]}}:{})}));
    const {source_ref,applicability}=h.guidance??{};
    if((source_ref!==undefined&&(typeof source_ref!=='string'||!source_ref.trim()||source_ref.length>1024))||
      (applicability!==undefined&&(typeof applicability!=='string'||!applicability.trim()||applicability.length>2000)))return unavailable(root,'invalid','guide_header_invalid');
    return {status:'available',tool_type:tool,locator,content_identity:identity(JSON.stringify({source_ref,applicability,instructions:recordsForDelivery})),
      source_ref,applicability,workspace_ref:scope.root,instructions:recordsForDelivery,
      assurance:'Verify applicability, provenance and actual native consent before dependent reliance. Native receipts stay with the installation.'};
  }
  return {discover,enforcementDisabled,readConfiguration};
}
module.exports={runtimeGuidance};
