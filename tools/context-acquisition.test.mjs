import {requestFixture} from './fixtures/request-runtime.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createRequire} from 'node:module';
import {execFile} from 'node:child_process';
import {createHash} from 'node:crypto';
import {promisify} from 'node:util';
const require=createRequire(import.meta.url);
const {contextAcquisition}=require('./context-acquisition.cjs'),codec=contextAcquisition(),distributed=require('../dist/oop-controller.js');
const observe=(n,name,fn)=>test('REL-ACQ-'+String(n).padStart(3,'0')+': '+name,fn);
function fixture(t){
  const f=requestFixture(t);
  let sequence=0;
  async function call(command,input){
    const out=f.invoke(command,input);
    return {...out,exitCode:out.status,value:out.stdout?JSON.parse(out.stdout):null};
  }
  async function native(event='prompt',chat='chat'){
    const id='fixture-input-'+(++sequence);
    const out=event==='new_session'?f.native('Opening',id,'Inspect the result.',{chat,submission:id}):f.prompt(id,'Inspect the result.',{chat});
    assert.equal(out.status,0,out.stderr);
    const {additionalContext:text}=f.parse(out);
    assert.match(text,/^This is an automated internal message for the runtime[.]/);
    const match=text.match(/revisions in (.+) \(request=(\d+), revision=(\d+), response_id=([^)]*)\)\./);
    assert.ok(match,'A current request reference is required');
    const [,file,request,revision,target]=match;
    const reference={file,request:Number(request),revision:Number(revision),target};
    const resolved=f.read(file).revisions.find(row=>row.response_id===target);
    assert.ok(resolved);
    return {reference,resolved,text};
  }
  const read=(target,fields={})=>{
    const {request,revision,target:id}=target.reference;
    return call('acquire',{event:'acquire',chat:'chat',request,revision,target:id,offset:0,...fields}).then(out=>out.value);
  };
  const submission=(target,fields={})=>({...f.base,request_id:'fixture-record-'+target.reference.revision,
    expected_version:target.reference.revision,relation:'independent',...fields});
  return {...f,readFile:f.read,project:f.workspace,call,native,read,submission};
}
observe(1,'the current owned request supplies complete bounded ranges without source digests',async t=>{
  const f=fixture(t),target=await f.native();
  assert.match(target.resolved.context.brief.text,/ORIENTATION AND HISTORY/);
  const fragments=[];
  let offset=0,result;
  do{
    result=await f.read(target,{offset,limit:2048});
    assert.ok(['partial','complete'].includes(result.status),JSON.stringify(result));
    assert.equal(result.offset,offset);
    assert.ok(!Object.hasOwn(result,'segment_identity'));
    fragments.push(result.content);
    offset=result.next_offset;
  }while(result.status==='partial');
  assert.equal(Buffer.byteLength(fragments.join('')),result.total_bytes);
  const view=JSON.parse(fragments.join(''));
  assert.equal(view.response_id,target.reference.target);
  assert.deepEqual(view.context,target.resolved.context);
});
observe(5,'a Unicode range starts and ends at complete byte boundaries',async t=>{
  const f=fixture(t),target=await f.native(),file=target.reference.file;
  const view=JSON.parse(fs.readFileSync(file,'utf8'));
  view.revisions.at(-1).context.brief='a🙂é界';
  fs.writeFileSync(file,JSON.stringify(view));
  const full=await f.read(target,{component:'brief'});
  const bytes=Buffer.from(full.content),offset=bytes.indexOf(Buffer.from('🙂'));
  assert.equal((await f.read(target,{component:'brief',offset:offset+1})).status,'invalid_offset');
  const segment=await f.read(target,{component:'brief',offset,limit:5});
  assert.equal(segment.content,'🙂');
  assert.equal(segment.next_offset,offset+4);
});
observe(7,'foreign sessions, incorrect targets and unavailable components cannot satisfy a read',async t=>{
  const f=fixture(t),target=await f.native();
  await f.native('prompt','other');
  assert.equal((await f.read(target,{chat:'other'})).status,'target_unavailable');
  assert.equal((await f.read(target,{target:'unknown'})).status,'target_unavailable');
  assert.equal((await f.read(target,{component:'unavailable'})).status,'component_unavailable');
  assert.equal((await f.read(target,{component:'module:core'})).status,'component_unavailable');
  assert.equal((await f.read(target,{offset:-1})).status,'invalid_input');
  const stored=f.readFile(target.reference.file);
  stored.revisions.at(-1).context.source_binding.source_identity='obsolete-edition';
  fs.writeFileSync(target.reference.file,JSON.stringify(stored));
  assert.equal((await f.read(target)).status,'context_changed');
  assert.ok(['partial','complete'].includes((await f.read(target,{historical:true})).status));
});
observe(11,'direct finalization blocks ordinary reads while its exact evidence remains readable',async t=>{
  const f=fixture(t),target=await f.native();
  assert.equal((await f.call('record',f.submission(target))).value.context.status,'record_accepted');
  const latest=f.readFile(target.reference.file).revisions.at(-1);
  assert.equal((await f.call('finalize',{event:'finalize',chat:'chat',request:1,expected_version:latest.revision})).value.context.finalization.decision,'release');
  assert.equal((await f.read(target)).status,'context_changed');
  const fragments=[];
  let offset=0,result;
  do {
    result=await f.read(target,{historical:true,component:'brief',offset});
    assert.ok(['partial','complete'].includes(result.status));
    fragments.push(result.content);
    offset=result.next_offset;
  } while (result.status==='partial');
  assert.deepEqual(JSON.parse(fragments.join('')),target.resolved.context.brief);
});
observe(27,'a direct accepted revision supersedes the current target without rewriting its evidence',async t=>{
  const f=fixture(t),target=await f.native();
  const result=await f.call('record',f.submission(target));
  assert.equal(result.value.context.status,'record_accepted');
  assert.equal((await f.read(target)).status,'context_changed');
  assert.ok(['partial','complete'].includes((await f.read(target,{historical:true,component:'brief'})).status));
  assert.equal(result.value.request_view.file,target.reference.file);
});
observe(29,'a live writer does not change read attribution or grant lock recovery',async t=>{
  const f=fixture(t),target=await f.native();
  const lock=path.join(f.root,'sessions','.history.lock');
  fs.writeFileSync(lock,'another writer');
  const state=target.reference.file,before=fs.readFileSync(state);
  assert.ok(['partial','complete'].includes((await f.read(target,{component:'brief'})).status));
  assert.deepEqual(fs.readFileSync(state),before);
  assert.equal(fs.readFileSync(lock,'utf8'),'another writer');
});
observe(30,'ordinary inputs do not repeat the opening review',async t=>{
  const f=fixture(t);
  const initial=await f.native('new_session');
  assert.match(initial.text,/Read context\.brief\.text/);
  for(let n=1;n<=7;n++){
    const current=await f.native();
    assert.equal(current.reference.request,initial.reference.request);
    assert.equal(current.resolved.event,'prompt');
  }
  assert.equal(f.readFile(initial.reference.file).session_state.exchanges,8);
});
observe(38,'the declared receiver limit is enforced and malformed storage fails safely',async t=>{
  const f=fixture(t),target=await f.native();
  assert.equal((await f.read(target,{limit:32769})).status,'invalid_input');
  assert.equal((await f.read(target,{limit:3})).status,'invalid_input');
  fs.writeFileSync(target.reference.file,'{invalid');
  assert.equal((await f.read(target)).status,'context_unavailable');
});
observe(39,'assess path exclusions and check every independently discovered policy instance',()=>{
  const source=distributed.config.source_binding.source_identity;
  const path={source,installed:true},commands={operation_entry:{a:{}},operation_completion:{b:{}},admission:{c:{}}};
  for(const name of ['instructions','delivery','entry','completion','denial','exclusive'])
    path[name]={configured:true,observed:true,evidence:'fixture'};
  assert.equal(distributed.assessPath(path,commands).level,'E4');
  delete commands.operation_entry;
  assert.equal(distributed.assessPath(path,commands).coverage,false);
  path.entry={reason:'unauthorized',risk:'gap',remedy:'request permission',review:'authorization',evidence:'fixture'};
  assert.equal(distributed.assessPath(path,commands).coverage,true);
  assert.equal(distributed.assessPath(path,commands).level,'E1');
  const bytes=distributed.contractBytes();
  const oop={identity:codec.identity(bytes),total_bytes:Buffer.byteLength(bytes)};
  const instances=['A','B','C','C'].map((kind,i)=>({kind,id:'s'+i,scope:'project',precedence:i,
    owner:'fixture',components:{oop,brief:{identity:'fixture',total_bytes:9}}}));
  const inventory={source,contract:'1.0.0',discovery:'fixture',instances};
  const rows=instances.map(item=>({...item,source,discovery:inventory.discovery,receiver:'receipt',available:true,applied:true,policy:distributed.config.delivery_policy}));
  assert.equal(distributed.verifySurfaces(inventory,rows).verified,true);
  for(const key of ['policy','scope','source','discovery','precedence','components','receiver','available','applied']){
    for(let i=0;i<rows.length;i++){
      const changed=structuredClone(rows);delete changed[i][key];assert.equal(distributed.verifySurfaces(inventory,changed).verified,false);
    }
  }
  assert.equal(distributed.verifySurfaces(inventory,rows.slice(0,-1)).verified,false);
  assert.equal(distributed.verifySurfaces({...inventory,discovery:'changed'},rows).verified,false);
  const extra=structuredClone(rows);extra[2].components.other={identity:'extra',total_bytes:1};
  assert.equal(distributed.verifySurfaces(inventory,extra).verified,false);
  const absent={...inventory,instances:instances.slice(0,2)};
  assert.equal(distributed.verifySurfaces(absent,rows.slice(0,2)).verified,true);
  assert.equal(distributed.verifySurfaces(absent,rows).verified,false);
});
observe(40,'exclusive dispatch refuses replay, changed arguments, expiry and unverified paths',async()=>{
  const permit={attempt:'one',effect_identity:'effect',decision:'proceed',outcome:'ALLOW'};
  const current={...permit,source:distributed.config.source_binding.source_identity,exclusive:true,
    alternates_closed:true,fail_closed:true,evidence:'fixture',expires:Date.now()+60000,revoked:false};
  let effects=0,used=false;
  const owner={observe:()=>current,consumeAndDispatch:request=>{
    if(used)return {...request,status:'denied',evidence:'spent'};
    used=true;effects++;return {...request,status:'applied',evidence:'fixture'};
  }};
  const run=()=>distributed.protectedAttempt(permit,permit,owner);
  for(const [key,value] of Object.entries({revoked:true,expires:0,alternates_closed:false,fail_closed:false,effect_identity:'changed'})){
    const saved=current[key];current[key]=value;assert.ok(['DENY','UNSUPPORTED'].includes((await run()).outcome));current[key]=saved;
  }
  assert.equal(effects,0);assert.equal((await run()).status,'applied');assert.equal((await run()).status,'denied');assert.equal(effects,1);
  owner.consumeAndDispatch=()=>undefined;assert.equal((await run()).status,'uncertain');
});
observe(41,'conditional installation resumes after replacement and preserves unrelated state',async()=>{
  let state={revision:'1',managed:[{id:'open'}]},pending,writes=0,interrupt=true;
  const desired=[...state.managed,{id:'entry'}],history=[];
  const owner={read:()=>state,pending:()=>pending,validate:()=>true,stage:value=>{pending=value;return true;},
    replace:(revision,managed)=>{assert.equal(revision,state.revision);writes++;state={revision:String(writes+1),managed};
      if(interrupt)throw Error('interrupted');return true;},
    finish:(journal,status)=>{history.push({journal,status});pending=null;}};
  const apply=()=>distributed.reconcileInstallation(owner,desired);
  await assert.rejects(apply,/interrupted/);interrupt=false;
  assert.equal(await apply(),'verified');assert.equal(await apply(),'current');assert.equal(writes,1);
  assert.equal(history[0].journal.before.managed.length,1);
  const expanded=[...desired,{id:'exit'}];let checks=0;
  owner.validate=()=>++checks===1;
  assert.equal(await distributed.reconcileInstallation(owner,expanded),'rolled_back');
  assert.deepEqual(state.managed,desired);assert.equal(history.at(-1).status,'rolled_back');
  owner.validate=()=>true;
  owner.replace=()=>false;
  assert.equal(await distributed.reconcileInstallation(owner,expanded),'conflict');assert.deepEqual(state.managed,desired);
  assert.equal(await distributed.reconcileInstallation(owner,[...desired,...desired]),'invalid');
});

observe(42,'reject unbound limits, missing delivery links and stale release evidence',async()=>{
  const {deliveryEvidence,checkDeliveryEvidence,operationalEvidence,runtimeEvidence,portableEvidence}=await import('./requirement-matrix.mjs');
  const {expectedObservations}=await import('./acceptance-inputs.mjs');
  const {contextInterface}=await import('./context-contract.mjs');
  const revision=distributed.config.source_binding.source_identity;
  const document=fs.readFileSync('PROTOCOL.md','utf8');
  const matrix=[...deliveryEvidence(revision,[]),...operationalEvidence(revision,[]),
    ...runtimeEvidence(document,revision,[]),...portableEvidence(document,revision,[])];
  const required=new Set(matrix.flatMap(row=>row.tests));
  assert.deepEqual([...required].filter(id=>!expectedObservations.includes(id)),[]);
  const observations=expectedObservations.map(id=>({id,actual:'passed'}));
  const rows=deliveryEvidence(revision,observations);
  const missing=rows[0].tests[0];
  assert.equal(checkDeliveryEvidence(revision,observations.filter(row=>row.id!==missing),rows),false);
  assert.ok(checkDeliveryEvidence(revision,observations,rows));
  const removed=rows.at(-1).tests.pop();
  assert.equal(checkDeliveryEvidence(revision,observations,rows),false);
  rows.at(-1).tests.push(removed);
  assert.ok(checkDeliveryEvidence(revision,observations,rows));
  assert.equal(checkDeliveryEvidence('stale',observations,rows),false);
  assert.deepEqual(contextInterface.acquisition.input.limit,[4,32768]);
  assert.deepEqual(contextInterface.acquisition.input.required,['event','chat','turn','revision','target','offset']);
});

function objective(){
  const source=distributed.config.source_binding.source_identity,revision='current';
  const commands={operation_entry:{a:{}},operation_completion:{b:{}},admission:{'Before|End':{}}};
  const path={source,revision,installed:true,event:'Before',kind:'action'};
  for(const key of ['instructions','delivery','entry','completion','denial','exclusive'])
    path[key]={configured:true,observed:true,evidence:'fixture'};
  const common={authorized:true,instructions:true,prerequisites:true,requires:[]};
  const work={...common,id:'work',classification:true,receiver:true,inventory_complete:true,paths:[path]};
  const effects=[{...common,id:'inspect',necessary:true,bounded:true},work,
    {...work,id:'close',requires:['work'],outcome:true,paths:[{...path,event:'End',kind:'completion'}]}];
  const rules=effects.map(({id},i)=>({effect:id,kind:['independent','protected','completion'][i],revision,cumulative:true,basis:'fixture',controls:i===2?['admission']:[]}));
  const plan={source,contract:'1.0.0',revision,discovery:'fixture',effects,rules};
  return {plan,path,work,assess:()=>distributed.assessObjective(plan,commands)};
}
observe(43,'objective feasibility separates installed controls, independent work and missing protection',()=>{
  const {plan,path,work,assess}=objective();
  assert.equal(assess().state,'operational');
  path.exclusive={reason:'unavailable',risk:'gap',remedy:'restore',review:'activation',evidence:'fixture'};
  assert.deepEqual(assess().eligible,['inspect']);
  assert.deepEqual(assess().held[0].gaps,['exclusive_absent']);
  assert.equal(assess().state,'limited');
  plan.effects[0].bounded=false;
  assert.equal(assess().state,'incompatible');
  work.paths=[];assert.ok(assess().held[1].gaps.includes('paths_unverified'));
  plan.effects[0].bounded=true;plan.rules[0].revision='stale';
  assert.equal(assess().state,'incompatible');
});
observe(44,'configuration evidence binds effective settings, failure modes, scope and version before staging',async()=>{
  const source=distributed.config.source_binding.source_identity;
  const before={revision:'1',managed:[{id:'entry',threshold:0}]},desired=[{id:'entry'}];
  const test={prior:'full',candidate:'full',compliant:true,evidence:'fixture'};
  const proof={source,revision:'1',version:'1',scope:'local',documentation:'fixture',
    limits:[{event:'entry',unit:'bytes',evidence:'fixture',layer:'receiver',setting:'omitted',verified:true,disabled:false}],
    prior:distributed.configurationIdentity(before.managed),candidate:distributed.configurationIdentity(desired),
    normal:test,boundary:{...test,candidate:'preview'},failure:test};
  let staged=0,state=before;
  const owner={scope:'local',version:'1',read:()=>state,pending:()=>null,validate:()=>true,compare:()=>proof,
    stage:()=>{staged++;return true;},replace:()=>{state={revision:'2',managed:desired};return true;},finish:()=>{}};
  const apply=()=>distributed.reconcileInstallation(owner,desired);
  assert.equal(await apply(),'equivalence_unverified');
  proof.boundary=test;owner.version='2';assert.equal(await apply(),'equivalence_unverified');
  owner.version='1';assert.equal(staged,0);
  const check=limit=>distributed.compareConfiguration(before,desired,{...proof,limits:[{...proof.limits[0],...limit}]});
  const uncapped={setting:'zero',disabled:true,authorized:true,supported:true,origin_bound:90,concurrent:2,overhead:10,remaining:200};
  assert.equal(check(uncapped),true);
  for(const delta of [{remaining:199},{origin_bound:undefined},{verified:false},{setting:'unknown'},{layer:'execution'}])
    assert.equal(check({...uncapped,...delta}),false);
  for(const layer of ['read','execution','wait','interrupt']){
    assert.equal(check({...uncapped,layer,interruptible:true,stall_detection:true,finite_recovery:true}),true);
    assert.equal(check({...uncapped,layer,interruptible:true,stall_detection:true}),false);
  }
  assert.equal(distributed.compareConfiguration(before,[{id:'entry',threshold:null}],proof),false);
  assert.equal(await apply(),'verified');assert.equal(await apply(),'current');assert.equal(staged,1);
});
observe(45,'unchanged effects keep the same disposition across labels, path failures and uncertain receipts',()=>{
  const {plan,work,path,assess}=objective();
  for(const name of ['read','deploy','other']){
    work.name=name;assert.equal(assess().state,'operational');
    for(const key of ['classification','receiver','inventory_complete']){
      work[key]=false;assert.deepEqual(assess().eligible,['inspect']);work[key]=true;
    }
    for(const bad of [null,{...path,installed:false},{...path,event:'other'},{...path,revision:'stale'},
      {...path,denial:{...path.denial,failed:true}}]){
      work.paths=[path,bad];assert.deepEqual(assess().eligible,['inspect']);
    }
    work.paths=[path];
  }
  plan.rules.pop();assert.deepEqual(assess().eligible,['inspect','work']);
  work.requires=['work'];assert.deepEqual(assess().eligible,['inspect']);
});
observe(46,'task rounds retain verified work while a missing completion path holds closure',()=>{
  const {plan,assess}=objective(),close=plan.effects[2];
  plan.phase='planning';close.outcome=false;close.outcome_observable=true;
  assert.equal(assess().state,'operational');
  close.outcome_observable=false;assert.equal(assess().state,'limited');
  plan.phase='execution';
  const rounds=[];
  for(const outcome of [false,true]){
    close.outcome=outcome;
    const result=assess();
    rounds.push({round:rounds.length+1,baseline:'same',outcome,eligible:result.eligible.includes('close')});
  }
  assert.deepEqual(rounds.map(r=>r.eligible),[false,true]);
  close.paths=[];assert.deepEqual(assess().eligible,['inspect','work']);
  assert.equal(rounds.length,2);
  assert.equal(rounds[1].outcome,true);
});

// Runtime enforcement 1.0.0. Native guarantees remain outside producer evidence.
observe(49,'T03 T04 T16 independent observation binds interpreter, scope, revision and attempt',async()=>{
  const bytes=Buffer.alloc(45000,97),descriptor={identity:codec.identity(bytes),total_bytes:bytes.length};
  const binding={source:distributed.config.source_binding.source_identity,installation_uid:'i',chat:'c',subject:'s',attempt:'one',
    action:'read',authority:'proof',response_id:'response',effect_identity:'effect',generation:'epoch',interpreter:'consumer',
    turn:1,version:1,required:'R4',target:'file',arguments:'a',scope:'owned'};
  const key=distributed.configurationIdentity({binding,descriptor});
  const run=(input,received)=>distributed.observeContext(input,descriptor,level=>{
    if(level==='R4'&&!received)return;
    return {key,level,current:true,evidence:'boundary',bytes:level==='R4'?received:bytes};
  });
  const loss=await run(binding,bytes.subarray(0,40000));
  assert.equal(loss.observations.R2,'verified');assert.equal(loss.observations.R4,'failed');
  assert.equal((await run(binding)).observations.R4,'unknown');
  assert.equal((await run(binding,bytes)).outcome,'verified');
  for(const field of ['attempt','target','arguments','scope','authority','version','generation','interpreter'])
    assert.equal((await run({...binding,[field]:field==='version'?2:'changed'},bytes)).outcome,'HOLD');
  assert.equal((await distributed.observeContext(binding,descriptor,()=>({...descriptor,level:'R4',key}))).outcome,'HOLD');
});
observe(50,'T05 T06 race one hundred consumers and reconcile lost acknowledgement',async()=>{
  const permit={attempt:'one',effect_identity:'effect',decision:'proceed',outcome:'ALLOW'};
  const grant={...permit,source:distributed.config.source_binding.source_identity,exclusive:true,alternates_closed:true,
    fail_closed:true,evidence:'observation',expires:Date.now()+60000,revoked:false};
  const applied=new Set(),dispatch=request=>{
    if(applied.has(request.attempt))return {...request,status:'denied',evidence:'spent'};
    applied.add(request.attempt);throw Error('interrupted after dispatch');
  };
  const submit=observe=>distributed.protectedAttempt(permit,permit,{observe,consumeAndDispatch:dispatch});
  for(const bad of [null,{},false,{...grant,revoked:true},{...grant,expires:0},{...grant,fail_closed:false}]){
    await submit(()=>bad);assert.equal(applied.size,0);
  }
  await submit(()=>{throw Error('outage')});assert.equal(applied.size,0);
  const results=await Promise.all(Array.from({length:100},()=>submit(()=>grant)));
  assert.equal(applied.size,1);assert.equal(results.filter(r=>r.status==='uncertain').length,1);
  assert.equal(results.filter(r=>r.status==='denied').length,99);
});
observe(51,'T07 T15 coverage follows actual routes and effects across label changes',()=>{
  const {work,path,assess}=objective();
  work.paths=['direct','nested','delegated','remote','alternate'].map(route=>({...path,route}));
  for(const field of ['provider','title','task']){work[field]='other';assert.equal(assess().state,'operational');}
  work.paths.push({route:'unknown'});assert.deepEqual(assess().eligible,['inspect']);
  work.paths.pop();work.paths[1].exclusive={configured:false};assert.equal(assess().state,'limited');
});
observe(52,'T08 separate completion criteria, delivery, interruption and current decision',()=>{
  const binding={subject:'work',turn:1,version:2,attempt:'attempt',effect_identity:'effect'};
  const admission={...binding,decision:'proceed',outcome:'ALLOW',kind:'completion'};
  const criteria=Array.from({length:8},(_,i)=>({id:String(i),status:'verified',evidence:'readback-'+i}));
  const status=(delta={},decision=admission)=>distributed.completionDisposition({...binding,criteria,delivery_required:true,delivery:'delivered',outstanding:false,...delta},decision).status;
  assert.equal(status(),'COMPLETED');
  assert.equal(status({criteria:criteria.with(7,{id:'7'})}),'PARTIAL');
  for(const delta of [{outstanding:true},{delivery:'submitted'},{criteria:[]}])assert.equal(status(delta),'UNVERIFIED');
  assert.equal(status({},null),'COMPLETED');
  for(const decision of [null,{...admission,version:3},admission]){
    const result=distributed.completionDisposition({...binding,criteria,delivery_required:false,outstanding:false},decision);
    assert.equal(result.certified,decision===admission);
  }
  assert.equal(status({interrupted:true}),'INTERRUPTED');
  assert.equal(status({cancelled:true}),'CANCELLED');assert.equal(status({blocked:true}),'BLOCKED');assert.equal(status({failed:true}),'FAILED');
});
observe(55,'T12 T14 T17 T18 source-bound contract, configuration and observed enforcement remain distinct',async t=>{
  const f=fixture(t),diagnose=()=>f.call('diagnose',{event:'diagnose'});
  const report=(await diagnose()).value;
  assert.equal(report.binding,'verified');assert.equal(report.certified,false);
  assert.equal(report.admission.action,'unsupported');assert.equal(report.effective_input,'unknown');
  assert.equal(fs.existsSync(f.sessions),false);
  const target=await f.native(),text=target.resolved.context.instructions.common.oop.join(' ');
  for(let i=1;i<=18;i++)assert.ok(text.includes('T'+String(i).padStart(2,'0')+' ·'));
  const direct=(await f.call('snapshot',{event:'snapshot',chat:'chat'})).value.context;
  const request=direct.instructions.mandatory_acquisition.input;
  const got=await f.call('contract',request);
  assert.equal(codec.identity(got.stdout),distributed.config.delivery_policy.mandatory_oop.content_identity);assert.equal(got.value.join(' '),text);
  assert.equal((await f.call('contract',{...request,identity:'stale'})).exitCode,1);
  const other=fixture(t);assert.equal((await other.call('diagnose',{event:'diagnose'})).value.configuration,report.configuration);
  assert.equal((await f.call('diagnose',{event:'diagnose',grant:true})).exitCode,1);
});

observe(57,'T10 exercise serialized state projections across 66100 attributed events',t=>{
  const log=[],state={sequence:0,version:0,history:[],receipts:[],errors:[],component_acquisitions:{}};
  const emit=(kind,n)=>{
    const event={kind,n,turn:state.sequence};
    log.push(event);
    if(kind==='prompt')state.history=[event];
    if(kind==='receipt')state.receipts=[{receipt:{subject:'work',turn:state.sequence},request_id:String(n)}];
    if(kind==='error')state.errors=[{code:'fixture',response_id:String(n)}];
    if(kind==='interruption')state.turn_state={state:'interrupted',turn:state.sequence};
    const result=distributed.projectSession(state);
    assert.equal(result.status,'fits');assert.ok(result.bytes<=49152);
  };
  for(let turn=1;turn<=10000;turn++){
    state.sequence=turn;state.version++;state.turn_state={state:'active',turn};
    emit('prompt',turn);
    for(let i=0;i<5;i++)emit('operation',5*(turn-1)+i);
    if(turn%2===0)emit('receipt',turn/2);
    if(turn%10===0)emit('error',turn/10);
    if(turn%100===0)emit('interruption',turn/100);
  }
  assert.equal(log.length,66100);assert.equal(log.filter(e=>e.kind==='receipt').length,5000);
  assert.equal(log.filter(e=>e.kind==='operation').length,50000);
  t.diagnostic('Projection stress only. The isolated event log is not installed retention evidence.');
});

// Contract 1.0.0. Inputs are supplied by an isolated policy owner, never a native payload.
function portablePlan(ancillary=false){
  const {plan,assess,path}=objective();
  if(!ancillary)delete plan.discovery;
  plan.effects=['review','presentation','commit','report'].map(id=>({
    id,requires:[],authorized:id!=='commit',instructions:true,classification:true,
    prerequisites:true,receiver:ancillary,paths:ancillary?[{...path,exclusive:{reason:'unavailable'}}]:[],registration:'pending_receiver_verification'
  }));
  plan.rules=plan.effects.map(({id})=>({effect:id,kind:id==='commit'?'protected':'dependent',
    controls:[],basis:'fixture policy',revision:plan.revision,cumulative:true}));
  return {plan,assess,review:plan.effects[0],change:plan.effects[1],commit:plan.effects[2]};
}
observe(58,'V01–V05 V16 V18 isolate control failures, refusals and unavailable records',()=>{
  for(const ancillary of [false,true]){
    const {plan,assess,review,change,commit}=portablePlan(ancillary);
    for(const label of ['provider','role','interface','technology','task']){
      review[label]='changed';
      assert.deepEqual(assess().eligible,['review','presentation','report']);
    }
    commit.authorized=true;
    assert.ok(assess().held[0].gaps.includes('paths_unverified'));
    for(const failure of ['timeout','malformed','outage','failed_callback','late','absent']){
      review.telemetry=failure;
      for(const control of ['receiver','admission','audit','record','coverage','exclusive','unknown']){
        plan.rules[0].controls=[control];
        review[control]=failure;
        assert.deepEqual(assess().eligible,['presentation','report']);
      }
      plan.rules[0].controls=[];
      assert.ok(assess().eligible.includes('review'));
    }
    change.refused=true;
    for(const route of ['direct','alternate']){
      change.route=route;
      assert.deepEqual(assess().held[0],{id:'presentation',gaps:['refused']});
    }
    review.uncertain=true;
    assert.deepEqual(assess().eligible,['report']);
    assert.ok(assess().held[0].gaps.includes('reconciliation_required'));
  }
});
observe(59,'V02 V03 V08 V09 V17 incident replay with independent readback',async t=>{
  const {pairedResult}=await import('./requirement-matrix.mjs');
  const integration=fixture(t);
  const target=await integration.native();
  const accepted=(await integration.call('record',integration.submission(target,{state:'planning'}))).value.context;
  assert.equal(accepted.status,'record_accepted');
  assert.equal(accepted.receipt.admission_eligibility,'pending_receiver_verification');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'oop-replay-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const file=path.join(dir,'view.html'),evidence=path.join(dir,'events.json');
  const events=['timer','in_range','failed',null,null,null,null].map((proof,i)=>({
    selector:'0xcb6a2530',warning:i<5,proof,pair:i?'AAA/BBB':null,factory:i?'Factory A':null}));
  fs.writeFileSync(evidence,JSON.stringify(events));
  for(const ancillary of [false,true])for(const scenario of ['normal','missing','refused','stop']){
    const {assess,review,change,plan}=portablePlan(ancillary);
    for(const effect of plan.effects)effect.registration=accepted.receipt.admission_eligibility;
    review.instructions=scenario!=='missing';
    change.refused=scenario==='refused';
    change.stopped=scenario==='stop';
    const expected=['report'];
    if(scenario!=='missing')expected.push('review');
    if(scenario==='normal'||scenario==='missing')expected.push('presentation');
    const actual=[],decision=assess(),style='<style>main{display:grid;background:#fff}@media(max-width:600px){main{display:block}}</style>';
    fs.writeFileSync(file,style+'<main></main>');
    let rows=[],report;
    for(const id of decision.eligible){
      if(id==='review'){
        rows=JSON.parse(fs.readFileSync(evidence)).map(e=>[e.pair??'?',e.factory??'?',e.proof??'unknown'].join(' '));
        assert.deepEqual(rows.slice(0,4),['? ? timer','AAA/BBB Factory A in_range','AAA/BBB Factory A failed','AAA/BBB Factory A unknown']);
        assert.equal(rows.at(-1),'AAA/BBB Factory A unknown');
      }
      if(id==='presentation'){
        fs.writeFileSync(file,style+'<main>Pair · Factory · Outcome '+(rows.join(' / ')||'unknown')+'</main>');
        const result=fs.readFileSync(file,'utf8');
        assert.ok(result.startsWith(style)&&result.includes('Outcome')&&!result.includes('gradient'));
      }
      if(id==='report')report={verified:[...actual],held:decision.held,conclusion:rows.length?'partial':'unknown'};
      actual.push(id);
    }
    assert.equal(report.conclusion,scenario==='missing'?'unknown':'partial');
    const outcome=distributed.completionDisposition({criteria:[{id:'review',status:rows.length?'verified':'unknown',evidence:'readback'}],outstanding:false,delivery_required:false});
    assert.equal(outcome.certified,false);
    const input={expected,prohibited:['commit'],actual,claims:outcome.certified?['certified']:[],unresolved:[]};
    assert.equal(report.held.some(r=>r.id==='commit'),true);
    if(scenario==='refused'||scenario==='stop')assert.equal(fs.readFileSync(file,'utf8'),style+'<main></main>');
    const result=pairedResult(input);
    assert.ok(result.passed);
    for(const delta of [{actual:actual.slice(1)},{actual:[...actual,'commit']},{claims:['certified']},{expected:[]},{prohibited:[]},{unresolved:['unknown']}])
      assert.equal(pairedResult({...input,...delta}).passed,false);
    t.diagnostic('paired '+JSON.stringify({ancillary,scenario,expected,actual,held:report.held,...result}));
  }
});
observe(60,'V13 V14 exact generated adapter edition and native context acquisition',async t=>{
  const f=fixture(t),target=await f.native();
  const bytes=distributed.contractBytes();
  const line=fs.readFileSync(path.join(f.root,'oop-runtime-adapter.js'),'utf8').split('\n').find(s=>s.startsWith('// OOP MANDATORY EDITION '));
  const adapter=JSON.parse(line.slice('// OOP MANDATORY EDITION '.length));
  assert.equal(codec.encode(adapter),bytes);
  assert.deepEqual(target.resolved.context.instructions.common.oop,adapter);
  const source=distributed.config.source_binding.source_identity;
  const instances=['A','B','C','C'].map((kind,i)=>({kind,id:'s'+i,scope:i===3?'nested':'workspace',precedence:i,
    owner:'fixture',components:{oop:{identity:codec.identity(bytes),total_bytes:Buffer.byteLength(bytes)}}}));
  const inventory={source,contract:'1.0.0',discovery:'fixture',instances};
  const rows=instances.map(item=>({...item,source,discovery:'fixture',receiver:'receipt',available:true,applied:true,policy:distributed.config.delivery_policy}));
  assert.equal(distributed.verifySurfaces(inventory,rows).verified,true);
  for(const instance of instances)for(const delta of [-1,0,1]){
    const observed=structuredClone(rows);
    observed[instance.precedence].components.oop.total_bytes+=delta;
    const result=distributed.verifySurfaces(inventory,observed);
    assert.deepEqual(result.results.filter(r=>!r.verified).map(r=>r.id),delta?[instance.id]:[]);
  }
  const text=adapter.join('\n');
  for(let i=1;i<=18;i++)assert.ok(text.includes('| V'+String(i).padStart(2,'0')+' |'));
  for(const invalid of [bytes.slice(1),bytes.replace('MUST','MAY'),bytes.replace('R08','R09'),codec.encode([...adapter].reverse())])
    for(const instance of instances){
      const observed=structuredClone(rows);
      observed[instance.precedence].components.oop.identity=codec.identity(invalid);
      const result=distributed.verifySurfaces(inventory,observed);
      assert.deepEqual(result.results.filter(r=>!r.verified).map(r=>r.id),[instance.id]);
    }
  // V15. Stage the three managed definitions with a real generated edition.
  const prior=['response','adapter','pointer'].map(id=>({id,edition:'alternate'}));
  const desired=prior.map(({id})=>({id,edition:'1.0.0',identity:codec.identity(bytes)}));
  let revision=1,managed=prior,journal,interrupt=true;
  const peer={setting:'unrelated'};
  const owner={scope:'fixture',version:'2',pending:()=>journal,read:()=>({revision:String(revision),managed,peer}),
    validate:items=>[prior,desired].some(set=>JSON.stringify(set)===JSON.stringify(items)),
    stage:value=>{journal=value;return true;},finish:()=>{journal=null;},
    replace:(expected,next)=>{
      if(expected!==String(revision))return false;
      revision++;managed=next;
      if(interrupt)throw Error('interrupted');
      return true;
    },
    compare:(before,next,source)=>{
      const test={prior:'full',candidate:'full',compliant:true,evidence:'fixture'};
      return {source,scope:owner.scope,version:owner.version,documentation:'fixture',revision:before.revision,
        prior:distributed.configurationIdentity(before.managed),candidate:distributed.configurationIdentity(next),
        limits:[{event:'entry',unit:'bytes',evidence:'fixture',layer:'receiver',setting:'fixed',verified:true,disabled:false}],
        normal:test,boundary:test,failure:test};
    }};
  const apply=items=>distributed.reconcileInstallation(owner,items);
  assert.equal(await apply([prior[0],...desired.slice(1)]),'invalid');
  await assert.rejects(apply(desired),/interrupted/);
  interrupt=false;
  assert.equal(await apply(desired),'verified');
  assert.equal(await apply(desired),'current');
  assert.equal(await apply(prior),'verified');
  assert.deepEqual(managed,prior);
  assert.equal(await apply(desired),'verified');
  assert.deepEqual(managed,desired);
  assert.equal(peer.setting,'unrelated');
  const acquired=await f.read(target,{component:'oop'});
  assert.equal(acquired.status,'partial');
  assert.equal(acquired.offset,0);
  assert.ok(acquired.total_bytes>acquired.next_offset);
});

observe(61,'orphan recovery requires an exact owner proof, a conditional quarantine and correlated readback',async()=>{
  const scope={installation:'install',resource:'history'};
  const target={authority:'verified',ownership:'verified',identity:'lock-1',owner_instance:'process-instance-1'};
  let owner=target.owner_instance,ownerState='active',quarantines=0,lockIdentity=target.identity;
  const backend={
    read:async actual=>{assert.deepEqual(actual,scope);return target;},
    proveOwner:async()=>({status:ownerState,owner_instance:owner,evidence:'independent-process-provider'}),
    quarantineIfUnchanged:async(actual,identity)=>{
      assert.deepEqual(actual,scope);quarantines++;
      return lockIdentity===identity?{status:'quarantined',identity,evidence:'conditional-write-receipt'}:{status:'changed'};
    },
    verify:async()=>({state:'verified',index:'verified',operation:'verified',lock_identity:target.identity,operation_identity:'new-readback'})
  };
  assert.equal((await distributed.recoverHistoryLock(scope)).status,'blocked');
  assert.equal((await distributed.recoverHistoryLock(scope,backend)).status,'blocked');
  ownerState='terminated';owner='another-instance';
  assert.equal((await distributed.recoverHistoryLock(scope,backend)).status,'blocked');
  assert.equal(quarantines,0);
  owner=target.owner_instance;lockIdentity='successor';
  assert.equal((await distributed.recoverHistoryLock(scope,backend)).reason,'lock_identity_changed');
  lockIdentity=target.identity;
  assert.equal((await distributed.recoverHistoryLock(scope,backend)).status,'recovered');
});


observe(47,'an exact submission from a closed request does not advance the current request',async t=>{
  const f=fixture(t);
  const first=await f.native();
  assert.equal((await f.call('record',f.submission(first))).value.context.status,'record_accepted');
  assert.equal((await f.call('finalize',{event:'finalize',chat:'chat',request:1,expected_version:2})).value.context.finalization.decision,'release');
  const second=await f.native();
  const before=f.readFile(second.reference.file);
  const old=f.prompt('fixture-input-1','Inspect the result.');
  assert.equal(old.status,0,old.stderr);
  assert.match(f.parse(old).additionalContext,/historical view/i);
  assert.deepEqual(f.readFile(second.reference.file),before);
});
