'use strict';
// Serialized producer implementation. Acquisition reads owned data; it never executes caller commands.
function contextAcquisition() {
  const {createHash}=process.getBuiltinModule('node:crypto');
  const identity=x=>'sha256:'+createHash('sha256').update(x).digest('hex');
  // One allocation may occupy at most a quarter of the 32 MiB store budget.
  const extent=33554432/4;
  const bounds=Object.freeze({extent,attempts:8,event_depth:2,invalidations:3,segments:64,segment_bytes:8192,contention_ms:2000,episode_ms:1800000});
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  function encode(value) {
    const compact=JSON.stringify(value);
    const lines=[];
    let start=0,column=0,quoted=false,escaped=false;
    for(let i=0;i<compact.length;i++){
      const code=compact.charCodeAt(i);
      if(code<128)column++;
      else if(code<2048)column+=2;
      else if(code>=0xd800&&code<=0xdbff){column+=4;i++;}
      else column+=3;
      if(quoted){
        if(escaped)escaped=false;
        else if(code===92)escaped=true;
        else if(code===34)quoted=false;
      }else if(code===34)quoted=true;
      else if(column>=512&&[44,58,123,125,91,93].includes(code)){
        lines.push(compact.slice(start,i+1));
        start=i+1;
        column=0;
      }
    }
    const text=[...lines,compact.slice(start)].join('\n')+'\n';
    if(Buffer.byteLength(text)>extent)throw Error('output_invalid');
    return text;
  }
  const componentPaths={brief:['brief'],oop:['instructions','common','oop'],
    knowledge:['instructions','common','profiles'],adoption:['instructions','common','adoption'],
    organization:['instructions','organization'],workspace:['instructions','workspace'],tool:['tool_instructions'],submission:['procedure'],
    diagnostics:['session_errors']};
  function componentOwner(context, key) {
    const fields=componentPaths[key];
    return fields.slice(0,-1).reduce((value,field)=>value?.[field],context);
  }
  function components(context) {
    return Object.fromEntries(Object.entries(componentPaths).flatMap(([key,fields])=>{
      const value=componentOwner(context,key)?.[fields.at(-1)];
      if(value==null)return [];
      const bytes=encode(value),contentIdentity=identity(bytes);
      return [[key,{identity:contentIdentity,total_bytes:Buffer.byteLength(bytes),locator:'d-'+contentIdentity.slice(7)+'.json'}]];
    }));
  }
  function protectedView(context) {
    const descriptors=Object.fromEntries(Object.entries(components(context)).filter(([name])=>name!=='diagnostics')
      .map(([name,value])=>[name,{identity:value.identity,total_bytes:value.total_bytes}]));
    return {components:Object.fromEntries(Object.entries(descriptors).map(([name,value])=>[name,value.identity])),descriptors};
  }
  function viewComponent(view,key) {
    if(!Object.hasOwn(componentPaths,key))return;
    return componentOwner(view.context,key)?.[componentPaths[key].at(-1)];
  }
  function dependency(message) {
    const copy=JSON.parse(JSON.stringify(message));
    // Only delivery metadata is excluded. Governing status, scope, content and revisions remain dependencies.
    delete copy.context_manifest;
    if(copy.freshness){delete copy.freshness.attempt_at;if(copy.freshness.last_success)delete copy.freshness.last_success.at;}
    if(copy.session_errors)copy.session_errors=[...new Map(copy.session_errors.filter(e=>e.code!=='index_reconciled')
      .map(({response_id,created_at,event,...e})=>[JSON.stringify(e),e])).values()];
    if(copy.session_errors?.length===0)delete copy.session_errors;
    if(copy.instructions?.mandatory)delete copy.instructions.mandatory.prior;
    // Object order is presentation. Array order and all unclassified fields remain material.
    return identity(JSON.stringify(copy,(_,v)=>object(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v));
  }
  async function recoverHistoryLock(scope, backend) {
    const blocked=reason=>({status:'blocked',reason});
    if (!backend||typeof backend.read!=='function'||typeof backend.proveOwner!=='function'||
        typeof backend.quarantineIfUnchanged!=='function'||typeof backend.verify!=='function') {
      return blocked('recovery_backend_unavailable');
    }
    const target=await backend.read(scope);
    if (target?.authority!=='verified'||target.ownership!=='verified'||!target.identity||!target.owner_instance) {
      return blocked('lock_ownership_unverified');
    }
    const proof=await backend.proveOwner(target.owner_instance);
    if (proof?.status!=='terminated'||proof.owner_instance!==target.owner_instance||!proof.evidence) {
      return blocked('lock_owner_active_or_unknown');
    }
    const receipt=await backend.quarantineIfUnchanged(scope,target.identity,proof);
    if (receipt?.status==='changed') return blocked('lock_identity_changed');
    if (receipt?.status!=='quarantined'||receipt.identity!==target.identity||!receipt.evidence) {
      return {status:'uncertain',reason:'quarantine_unverified'};
    }
    const verified=await backend.verify(scope,receipt);
    if (verified?.state!=='verified'||verified.index!=='verified'||verified.operation!=='verified'||
        verified.lock_identity!==target.identity||!verified.operation_identity) {
      return {status:'uncertain',reason:'recovery_readback_unverified',receipt};
    }
    return {status:'recovered',receipt,verification:verified};
  }
  return {encode,dependency,bounds,identity,recoverHistoryLock,protectedView,viewComponent};
}
module.exports={contextAcquisition};
