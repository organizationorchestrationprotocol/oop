import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import runtimeFixtures from './context-session.cjs';
import {contractAnchors,parseContract} from '../bootstrap-contracts.cjs';

export const controllerFile=fileURLToPath(new URL('../../dist/oop-controller.js',import.meta.url));
const template=fs.readFileSync(new URL('../../dist/templates/oop-runtime-adapter.js',import.meta.url),'utf8');

export function requestFixture(t,{chat='chat',runtime='runtime', sections={},briefOnly=false,operationsTools=false}={}){
  const workspace=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'oop-requests-')));
  t.after(()=>fs.rmSync(workspace,{recursive:true,force:true}));
  const root=path.join(workspace,'.priv','runtime-'+runtime);
  const local=path.join(workspace,'.priv','common');
  for(const directory of [root,path.join(local,'oop'),path.join(workspace,'operations')])fs.mkdirSync(directory,{recursive:true});
  fs.writeFileSync(path.join(local,'configuration.json'),JSON.stringify({format:1,workspace:{id:'fixture'},instructions:[]}));
  fs.writeFileSync(path.join(root,'configuration.json'),JSON.stringify(runtimeFixtures.runtimeDocument({
    format:1,interface:'oop-context-1',runtime_name:runtime,installation_uid:'install-'+runtime,owned_scope:root,project_root:workspace,
    lifecycle:'active',filesystem_local:true,instruction_sources:{organization:null},
    product_identity:{vendor:'Fixture Vendor',product:'Fixture Runtime',evidence_ref:'fixture-product-identity'}
  },{guidance:{turn_brief:'english'},...sections})));
  const adapter=path.join(root,'oop-runtime-adapter.js');
  const distribution=path.join(local,'oop','dist');
  const executable=briefOnly?path.join(distribution,'oop-controller.js'):controllerFile;
  if(briefOnly){
    fs.mkdirSync(distribution);
    fs.copyFileSync(controllerFile,executable);
    fs.cpSync(path.join(path.dirname(controllerFile),'brief'),path.join(distribution,'brief'),{recursive:true});
    if(operationsTools)fs.cpSync(path.join(path.dirname(controllerFile),'operations'),path.join(distribution,'operations'),{recursive:true});
    const {workspace_tools:profile}=parseContract(fs.readFileSync(new URL('../../dist/bootstrap.md',import.meta.url),'utf8'),contractAnchors.installation).bootstrap;
    const host=process.platform+'-'+process.arch,target_version=profile.tools.nodejs.target_version;
    const managed=path.join(local,'tools','nodejs',host,target_version);
    const name=path.basename(process.execPath);
    fs.mkdirSync(managed,{recursive:true});
    fs.copyFileSync(process.execPath,path.join(managed,name));
    fs.writeFileSync(path.join(managed,profile.receipt.file),JSON.stringify({format:profile.receipt.record_format,
      tool:'nodejs',host,target_version,resolved_version:process.versions.node,executable:name,version_output:process.version,
      origin:'official',source_ref:'fixture-node',release_evidence:'fixture-owned-copy',artifact_digest:'sha256:'+'1'.repeat(64)}));
  }
  const sessions=path.join(root,'sessions');
  const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
  const soleSession=()=>path.join(sessions,fs.readdirSync(sessions).find(entry=>!entry.startsWith('.')));
  const invoke=(command,input)=>invokeArgs([root,command],input);
  function invokeArgs(args,input) {
    const run=spawnSync(process.execPath,[executable,...args],{input:JSON.stringify(input),encoding:'utf8',timeout:12000});
    assert.ifError(run.error);
    return run;
  }
  const f={adapter,root,distribution,sessions,read,soleSession,invoke,invokeArgs,requestFile:(number=1)=>path.join(soleSession(),'R'+number+'.json')};
  const {source,manifest}=requestAdapter();
  fs.writeFileSync(f.adapter,source);
  const native=(notification,correlation,text,extra={})=>f.invoke('enforcement',{
    notification,workspace,chat,correlation,text,...extra});
  const parse=run=>{assert.ok(run.stdout,run.stderr);return JSON.parse(run.stdout);};
  const prompt=(id,text,extra={})=>native('Input',id,text,{submission:id,...extra});
  const base={event:'record',chat,request:1,state:'inquiry',subject:'subject',level:'G0',related_ticket:false,facets:['information']};
  return {...f,parse,prompt,base,native,workspace,manifest,requestAdapterSource:source};
}

export function requestAdapter(){
  const response=stdout=>({stdout,stderr:'',exit_code:0});
  const escapedCharacters=['"','\\',...Array.from({length:32},(_,index)=>String.fromCodePoint(index))];
  const manifest={schema_version:1,silent_quit:response(''),
    character_map:Object.fromEntries(escapedCharacters.map(character=>[character,JSON.stringify(character).slice(1,-1)])),
    routes:{
    new_session:{responses:{default:response('{"additionalContext":"{{additionalContext}}","route":"opening"}')}},
    prompt:{responses:{default:response('{"additionalContext":"{{additionalContext}}","route":"input"}')}},
    finalizing:{responses:{
      release:response('{"decision":"release"}'),
      block:response('{"decision":"block","reason":"{{additionalContext}}"}')
    }}
  }};
  const source=template
    .replace('// OOP-EDIT-BEGIN manifest\nnull',()=> '// OOP-EDIT-BEGIN manifest\n'+JSON.stringify(manifest))
    .replace('// OOP-EDIT-BEGIN host\nnull',`// OOP-EDIT-BEGIN host
{
  project(raw) {
    if(raw.ephemeral) return null;
    const event={Input:'prompt',Submitted:'prompt',Opening:'new_session',Finish:'finalizing'}[raw.notification];
    return {event,chat:raw.chat,session_ref:raw.chat,cwd:raw.workspace,turn_ref:raw.correlation,
      ...(event!=='finalizing'&&{prompt_text:raw.text,submission_ref:raw.submission})};
  }
}`);
  return {source,manifest};
}

export function captureRequestContext({id, facet, warm, loss}) {
  const cleanups = [];
  try {
    const f = requestFixture({after: cleanup=>cleanups.push(cleanup)});
    if(warm || loss) {
      f.parse(f.prompt('seed','Read the current result.'));
      const accepted = f.parse(f.invoke('record',{...f.base,request_id:'fixture-seed',expected_version:1,relation:'independent'}));
      assert.equal(accepted.context.status,'record_accepted',JSON.stringify(accepted.context.diagnostic));
    }
    const notice = f.parse(f.prompt(id,'Review the result for this measurement.')).additionalContext;
    assert.equal(typeof notice,'string');
    const latest = ()=>f.read(f.requestFile()).revisions.at(-1).context.brief;
    let prior_brief;
    if(facet==='information' || facet==='durable_write') {
      prior_brief=latest().text;
      const writable=facet==='durable_write';
      const {payload}=latest().transitions.subjects[0].destinations.find(route=>
        route.state===(writable?'planning':'inquiry') && route.payload.level===(writable?'G1':'G0'));
      const accepted=f.parse(f.invoke('record',{...payload,subject:'fixture-subject',request_id:'fixture-classification',
        facets:writable?['local_write']:['information']}));
      assert.equal(accepted.context.status,'record_accepted',JSON.stringify(accepted.context.diagnostic));
    }
    const brief=latest().text;
    if(facet!=='context_loss')return {notice,brief,...(prior_brief&&{prior_brief})};
    const locator=JSON.parse(notice.match(/ with (\{"event":"acquire",[^\n]+\})\. Continue/)[1]);
    let offset=0, recovered_view='';
    for(let i=0;i<64;i++){
      const segment=f.parse(f.invoke('acquire',{...locator,offset}));
      assert.ok(['partial','complete'].includes(segment.status),JSON.stringify(segment));
      recovered_view+=segment.content;
      if(segment.status==='complete')return {notice,brief,recovered_view};
      assert.ok(Number.isInteger(segment.next_offset)&&segment.next_offset>offset);
      offset=segment.next_offset;
    }
    throw Error('Measurement acquisition exceeded its segment bound');
  } finally {
    for(const cleanup of cleanups.reverse())cleanup();
  }
}
