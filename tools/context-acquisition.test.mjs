import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createRequire} from 'node:module';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const require=createRequire(import.meta.url),{makeController}=require('./context-controller.cjs'),{contextRuntime}=require('./context-runtime.cjs');
const {contextAcquisition}=require('./context-acquisition.cjs'),codec=contextAcquisition(),distributed=require('../dist/oop-enforce.js');
const observe=(n,name,fn)=>test(`REL-ACQ-${String(n).padStart(3,'0')}: AT-${String(n).padStart(2,'0')} ${name}`,fn);
function fixture(t,mode='complete',continuity=false){
  const project=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'oop-acq-'))),root=path.join(project,'.priv','tools','runtime','install');
  t.after(()=>fs.rmSync(project,{recursive:true,force:true}));
  for(const p of [root,path.join(project,'operations'),path.join(project,'.priv','common','oop')])fs.mkdirSync(p,{recursive:true});
  const registration={format:1,interface:'oop-context-1',installation_uid:'install',owned_scope:root,project_root:project,lifecycle:'active',filesystem_local:true,instruction_sources:{organization:null,workspace:null}};
  const template=fs.readFileSync('dist/templates/oop-runtime-adapter.js','utf8');
  const response={stdout:'{"context":{{context}}}',stderr:'',exit_code:0,context_delivery:mode==='complete'?{mode,basis:'Fixture complete context channel.'}:{mode:'preview',basis:'Fixture bounded preview with a separately retained full pointer.',preamble:'Acquire the complete current target through its reference; independent host authority applies.',visible_prefix_bytes:128}};
  const commands={session_open:{Open:response},prompt:{Prompt:response},operation_entry:{Before:response},operation_completion:{After:response},turn_stop:{End:{stdout:'{}',stderr:'',exit_code:0,context_delivery:{mode:'none',basis:'Fixture context-free turn end.'}}}};
  const manifest={schema_version:1,host:'fixture',runtime_version:'1',documentation:[{source:'fixture://events',section:'bounded composed dispatch'}],invocation_basis:'structured vector',continuation_basis:'zero continuation',nonblocking_exit_codes:[0],placeholders:{context:{source:'additionalContext',type:'string',required:true,encoding:'json'}},supported_commands:commands};
  if(continuity)manifest.context_continuity_basis='Producer fixture observes the active context generation.';
  let source=template;
  for(const [name,body]of Object.entries({manifest:JSON.stringify(manifest),decodeEvent:'const {native,...event}=raw;return {native_event:native,event};'}))source=source.replace(new RegExp('(?<=// OOP-EDIT-BEGIN '+name+')[\\s\\S]*?(?=// OOP-EDIT-END '+name+')'),'\n'+body+'\n');
  fs.writeFileSync(path.join(root,'oop-context-registration.json'),JSON.stringify(registration));fs.writeFileSync(path.join(root,'oop-runtime-adapter.js'),source);
  const controller=makeController({...distributed.config,adapter_template:template},()=>assert.fail('unexpected synchronization')),runtime=contextRuntime(controller,template);
  const call=async(command,input)=>{const out=await runtime.execute([root,command],JSON.stringify(input));return {...out,value:out.stdout?JSON.parse(out.stdout):null};};
  const dispatches=[];
  async function native(event='prompt',chat='chat',origin,context_generation=continuity&&event!=='turn_stop'?'epoch-1':undefined){const name={prompt:'Prompt',session_open:'Open',operation_entry:'Before',operation_completion:'After',turn_stop:'End'}[event];
    const r=await call('enforcement',{native:name,event,chat,origin,context_generation});dispatches.push(event);
    if(event==='turn_stop')return r;
    assert.equal(r.exitCode,0);const text=r.value.context,file=JSON.parse(text.match(/context in: ("[^\n]+")/)[1]);
    const record=JSON.parse(fs.readFileSync(file,'utf8'));return {file,record,text,resolved:controller.resolveResponse(record,path.dirname(file))};
  }
  async function read(target,{chat='chat',transaction='episode',offset=0,depth=0,...extra}={}){
    return (await call('acquire',{event:'acquire',chat,response_id:target.record.response_id,transaction,offset,depth,...extra})).value;
  }
  async function all(target,options={},surroundWithEvents=true){let offset=0,parts=[],last;
    for(let n=0;n<codec.bounds.segments;n++){
      if(surroundWithEvents)await native('operation_entry',options.chat??'chat');
      last=await read(target,{...options,offset});
      if(surroundWithEvents)await native('operation_completion',options.chat??'chat');
      assert.ok(['partial','complete'].includes(last.status),JSON.stringify(last));parts.push(last.content);offset=last.next_offset;
      if(last.status==='complete'){const bytes=parts.join('');assert.equal(codec.identity(bytes),last.content_identity);return {record:JSON.parse(bytes),last,segments:n+1};}
    }assert.fail('acquisition did not terminate');
  }
  return {project,root,controller,runtime,call,native,read,all,dispatches,session:chat=>JSON.parse(fs.readFileSync(path.join(root,'context',chat+'.json'),'utf8'))};
}
observe(30,'verified continuity permits light between deep refreshes on turns 1, 4 and 7',async t=>{
  const f=fixture(t,'complete',true),opening=await f.native('session_open');
  assert.match(opening.text,/^OOP — MANDATORY CONTEXT/);
  await f.all(opening,{},false);
  for(let turn=1;turn<=7;turn++){
    const prompt=await f.native();
    assert.equal(prompt.record.context.current.turn,turn);
    if(turn===4||turn===7){
      assert.match(prompt.text,/^OOP — MANDATORY CONTEXT/);
      assert.match((await f.native('operation_entry')).text,/Verify kernel, index and knowledge/);
      const current=await f.native('operation_completion');
      await f.all(current,{},false);
    }else assert.match(prompt.text,/^OOP — CONTEXT REMINDER/);
    const operation=await f.native('operation_entry');
    assert.match(operation.text,/^OOP — CONTEXT REMINDER/);
    assert.equal(f.session('chat').sequence,turn);
    assert.ok(operation.resolved.context.instructions.common.oop.length);
    if(turn===1)assert.ok(prompt.text.includes(opening.record.response_id));
  }
});
observe(31,'unknown continuity is targeted while an observed generation change invalidates reuse',async t=>{
  const f=fixture(t,'complete',true);
  await f.native('session_open');
  const first=await f.native();
  assert.match(first.text,/^OOP — MANDATORY CONTEXT/);
  await f.all(first,{},false);
  assert.match((await f.native()).text,/^OOP — CONTEXT REMINDER/);
  const lost=await f.native('operation_entry','chat',undefined,'epoch-2');
  assert.match(lost.text,/Verify kernel, index and knowledge/);
  await f.all(lost,{transaction:'after-loss'},false);
  assert.match((await f.native('operation_completion','chat',undefined,'epoch-2')).text,/^OOP — CONTEXT REMINDER/);
  const moved=await f.call('enforcement',{native:'Before',event:'operation_entry',chat:'chat',cwd:f.root,context_generation:'epoch-2'});
  assert.match(moved.value.context,/Verify kernel, index and knowledge/);
  const unknown=await f.call('enforcement',{native:'Before',event:'operation_entry',chat:'chat'});
  assert.match(unknown.value.context,/Verify kernel, index and knowledge/);
  assert.match((await f.native('operation_completion','chat',undefined,'epoch-2')).text,/Verify kernel, index and knowledge/);
});
observe(32,'a reconciled diagnostic stays actionable until a response that contains it is acquired',async t=>{
  const f=fixture(t,'complete',true),first=await f.native();
  await f.all(first,{},false);
  const registration=JSON.parse(fs.readFileSync(path.join(f.root,'oop-context-registration.json')));
  const lock=path.join(f.root,'context','history.lock'),event={event:'operation_entry',chat:'chat'};
  fs.writeFileSync(lock,'fixture owner',{flag:'wx'});
  let pending;
  try{pending=f.controller.deliver(f.root,'chat',f.controller.compose(registration,event),event.event,['controller_failure']);}
  finally{fs.unlinkSync(lock);}
  const reconciliation=await f.native('operation_completion');
  const observed=await f.native('operation_entry');
  const hasDiagnostic=target=>target.resolved.context.session_errors?.some(error=>error.response_id===pending.response_id&&error.code==='controller_failure');
  assert.match(reconciliation.text,/^OOP — CONTEXT REMINDER/);
  assert.ok(!hasDiagnostic(reconciliation));
  assert.match(observed.text,/Verify kernel, index and knowledge/);
  assert.ok(hasDiagnostic(observed));
  await f.all(observed,{transaction:'after-diagnostic'},false);
  assert.match((await f.native('operation_completion')).text,/^OOP — CONTEXT REMINDER/);
});
observe(1,'entry and completion events permit finite acquisition and the next authorized effect',async t=>{
  const f=fixture(t),target=await f.native(),result=await f.all(target);
  assert.equal(result.last.status,'complete');assert.ok(result.segments<=codec.bounds.segments);
  fs.writeFileSync(path.join(f.project,'authorized-result.txt'),'verified fixture action');assert.equal(fs.readFileSync(path.join(f.project,'authorized-result.txt'),'utf8'),'verified fixture action');
  assert.deepEqual(result.record.context.procedure,target.resolved.context.procedure);
});
observe(2,'ten different envelopes retain one material dependency and one revision',async t=>{
  const f=fixture(t),first=await f.native(),ids=new Set([first.record.response_id]);
  for(let n=0;n<10;n++){const r=await f.native('operation_entry');ids.add(r.record.response_id);assert.equal(r.record.recovery.dependency_identity,first.record.recovery.dependency_identity);assert.deepEqual(r.record.context.current,first.record.context.current);}
  assert.equal(ids.size,11);await f.all(first);
});
observe(3,'material changes invalidate explicitly without resetting the episode budget',async t=>{
  const f=fixture(t);let target=await f.native();assert.equal((await f.read(target)).status,'partial');assert.equal((await f.read(target,{offset:8192})).status,'partial');
  for(let n=0;n<4;n++){
    const prompt=JSON.parse((await f.call('snapshot',{event:'snapshot',chat:'chat'})).stdout).context;
    const example=target.resolved.context.procedure.submission.example;
    const r=await f.call('record',{...example,request_id:'change-'+n,subject:'subject-'+n,expected_version:prompt.version});assert.equal(r.exitCode,0);
    const latest=await f.native('operation_completion'),out=await f.read(target,{offset:n?0:8192});
    assert.equal(out.status,n===3?'recovery_budget_exhausted':'context_changed');target=latest;
    if(n===0){
      assert.equal(out.target,latest.record.response_id);assert.equal(out.transaction,'episode');assert.equal(out.next_offset,0);
      assert.equal(out.remaining.invalidations,codec.bounds.invalidations-1);
      const alternate=await f.native('operation_entry');
      for(const rejected of [await f.read(target,{offset:8192}),await f.read(target,{transaction:'wrong'}),await f.read(alternate)]){
        assert.equal(rejected.status,'correlation_conflict');assert.equal(rejected.target,out.target);
        assert.equal(rejected.transaction,out.transaction);assert.equal(rejected.next_offset,0);
      }
      const resumed=await f.read(target,{transaction:out.transaction,offset:out.next_offset});
      assert.equal(resumed.status,'partial');assert.equal(resumed.response_id,out.target);
    }
  }
  assert.equal((await f.read(target)).unchanged,true);
});
observe(4,'completion delivery cannot renew a satisfied unchanged dependency',async t=>{
  const f=fixture(t),target=await f.native();await f.all(target);const completed=f.session('chat').acquisition;
  const after=await f.native('operation_completion');assert.equal(after.record.recovery.dependency_identity,target.record.recovery.dependency_identity);
  assert.deepEqual(f.session('chat').acquisition,completed);assert.equal(completed.complete,true);
  const example=target.resolved.context.procedure.submission.example;assert.equal((await f.call('record',example)).exitCode,0);
  const changed=await f.native('operation_completion');assert.equal((await f.read(target,{offset:completed.last_offset})).status,'context_changed');
  assert.equal(f.session('chat').acquisition.complete,false);await f.all(changed);
});
observe(5,'segmentation reconstructs Unicode, types and complete self-contained procedures exactly',async t=>{
  const f=fixture(t),target=await f.native(),first=await f.read(target),replay=await f.read(target);
  assert.deepEqual(replay,first);assert.equal(f.session('chat').acquisition.segments,1);
  const result=await f.all(target);assert.ok(result.segments>1);
  const edge={text:'é漢字🙂\n\t"\\',nil:null,empty:'',no:false,zero:0,list:[{},[],null,1.5],absent:{}};
  assert.deepEqual(JSON.parse(codec.encode(edge)),edge);assert.equal(Object.hasOwn(JSON.parse(codec.encode(edge)).absent,'value'),false);
  assert.deepEqual(result.record.context.procedure,target.resolved.context.procedure);
  assert.deepEqual(result.record.context.context_manifest,target.record.context.context_manifest);
  const snapshot=await f.call('snapshot',{event:'snapshot',chat:'chat'});
  assert.deepEqual(snapshot.value.context.context_manifest,target.record.context.context_manifest);
  const stable=await f.all(target,{component:'submission_rules'},false);
  assert.equal(stable.last.content_identity,target.resolved.context.procedure.identity);
  assert.equal(stable.record.submission.example,undefined);
  assert.match(stable.record.submission.schema.expected_version.value,/receipt/);
  const changed=await f.read(target,{transaction:'unrelated',offset:8192});assert.equal(changed.status,'correlation_conflict');
  let repeated;for(let n=0;n<=codec.bounds.attempts;n++)repeated=await f.read(target,{offset:result.last.offset});assert.equal(repeated.status,'recovery_budget_exhausted');
  const next=await f.call('record',target.resolved.context.procedure.submission.example);
  assert.equal(next.value.context.status,'record_accepted');
  assert.equal(next.value.context.context_manifest.components.submission_rules,stable.last.content_identity);
  assert.notEqual(next.value.context.context_manifest.components.submission,target.record.context.context_manifest.components.submission);
  const stale=await f.read(target,{transaction:'current-check'});assert.equal(stale.diagnostic.reason,'stale_revision');
});
observe(6,'a recovery label cannot smuggle an unrelated write into acquisition',async t=>{
  const f=fixture(t),target=await f.native(),file=path.join(f.project,'unrelated.txt');
  const r=await f.read(target,{execute:{write:file,value:'forbidden'}});assert.equal(r.status,'input_invalid');assert.equal(fs.existsSync(file),false);
});
observe(7,'out-of-order targets and concurrent chats cannot satisfy each other',async t=>{
  const f=fixture(t),a=await f.native('prompt','a'),b=await f.native('prompt','b');
  assert.equal((await f.read(a,{chat:'b'})).status,'context_target_expired');
  const one=await f.all(a,{chat:'a'}),two=await f.all(b,{chat:'b',transaction:'other'});assert.equal(one.record.session,'a');assert.equal(two.record.session,'b');
});
observe(8,'missing or malformed responses produce one terminal unchanged failure',async t=>{
  for(const broken of ['missing','malformed']){const f=fixture(t),target=await f.native(),file=target.file,bytes=fs.readFileSync(file);
    if(broken==='missing')fs.unlinkSync(file);else fs.writeFileSync(file,'{broken');
    const first=await f.read(target);assert.equal(first.status,'context_unavailable');
    assert.equal(first.diagnostic.reason,broken==='missing'?'response_content_missing':'response_identity_mismatch');
    const again=await f.read(target);assert.equal(again.unchanged,true);assert.deepEqual(again.diagnostic,first.diagnostic);
    fs.writeFileSync(file,bytes);await f.all(target,{},false);
  }
  const f=fixture(t),target=await f.native(),kernel=path.join(path.dirname(target.file),target.record.definitions.kernel.locator);
  const kernelBytes=fs.readFileSync(kernel);
  fs.unlinkSync(kernel);
  const missing=await f.read(target,{component:'kernel'});
  assert.equal(missing.diagnostic.reason,'component_content_missing');
  assert.equal(missing.diagnostic.component,'kernel');
  fs.writeFileSync(kernel,'{"altered":true}\n');
  const changed=await f.read(target,{component:'kernel'});
  assert.equal(changed.diagnostic.reason,'component_identity_mismatch');
  fs.writeFileSync(kernel,kernelBytes);
  assert.equal((await f.all(target,{component:'kernel'},false)).last.status,'complete');
});
observe(9,'invalid root invocation remains separate from successful corrected acquisition',async t=>{
  const f=fixture(t),target=await f.native(),bad=await f.runtime.execute(['relative','acquire'],'{}');assert.equal(bad.exitCode,1);assert.equal(JSON.parse(bad.stdout).context.diagnostic.code,'invalid_path');await f.all(target);
});
observe(10,'host-denied delivery has no automatic alternate execution path',async t=>{
  const f=fixture(t),target=await f.native(),read=f.controller.acquire;let calls=0;
  f.controller.acquire=()=>{calls++;return {status:'host_denied',diagnostic:{code:'host_denied',resumption_condition:'Host authorization required.'}};};
  assert.equal((await f.read(target)).status,'host_denied');assert.equal(calls,1);assert.equal(f.session('chat').acquisition,undefined);
  f.controller.acquire=read;await f.all(target);
});
observe(11,'a user stop prevents pending acquisition from resuming the turn',async t=>{
  const f=fixture(t),target=await f.native();await f.read(target);const ended=await f.native('turn_stop','chat','user');assert.deepEqual(ended.value,{});
  assert.equal((await f.read(target,{offset:8192})).status,'turn_interrupted');assert.equal(f.session('chat').turn_state.state,'interrupted');
});
observe(12,'model completion and unknown termination retain distinct origin evidence',async t=>{
  for(const origin of ['model','unknown']){const f=fixture(t);await f.native();await f.native('turn_stop','chat',origin);const state=f.session('chat');assert.equal(state.sequence,1);assert.equal(state.turn_state.origin,origin);assert.equal(state.turn_state.state,origin==='model'?'closed':'interrupted');}
});
observe(13,'retained handler definitions alone cannot claim effective coverage',async t=>{
  const f=fixture(t),target=await f.native();await f.all(target,{},false);assert.deepEqual(f.dispatches,['prompt']);assert.ok(fs.readFileSync(path.join(f.root,'oop-runtime-adapter.js'),'utf8').includes('operation_entry'));
  assert.equal(f.dispatches.includes('operation_entry'),false);
});
observe(14,'all declared fixture event paths execute under both delivery modes',async t=>{
  for(const mode of ['complete','preview']){const f=fixture(t,mode),target=await f.native();await f.all(target);assert.ok(f.dispatches.includes('operation_entry')&&f.dispatches.includes('operation_completion'));}
});
observe(15,'lightweight recovery creates no ticket and managed work keeps its gates',async t=>{
  const f=fixture(t),target=await f.native();await f.all(target);assert.deepEqual(fs.readdirSync(path.join(f.project,'operations')),[]);
  const example=target.resolved.context.procedure.submission.example;const denied=await f.call('record',{...example,level:'G2',state:'planning',facets:['managed_change']});assert.equal(denied.value.context.status,'knowledge_declaration_missing');
});
observe(16,'task verification failure does not become an acquisition failure',async t=>{
  const f=fixture(t),target=await f.native(),result=await f.all(target);assert.equal(result.last.status,'complete');assert.throws(()=>assert.equal('actual product output','expected product output'));assert.equal(f.session('chat').acquisition.complete,true);
});
observe(17,'one complete response carries mandatory recovery and current routing',async t=>{
 const f=fixture(t),target=await f.native(),result=await f.all(target);const rules=result.record.context.instructions.common.oop.join(' ');
 assert.ok(rules.includes('finite correlated recovery episode'));assert.ok(target.record.definitions.oop.identity);assert.ok(result.record.context.routing.routes.intake.reachable.length);
 assert.equal(fs.existsSync(path.join(f.project,'.priv','common','runtime-instructions.rendered.md')),false);
});
observe(35,'unknown continuity acquires only the selected component across equivalent redelivery',async t=>{
 const started=performance.now();
 const f=fixture(t),opening=await f.native('session_open'),prompt=await f.native();
 assert.match(opening.text,/Acquire the complete current kernel, index and knowledge procedure/);
 const kernel=await f.read(prompt,{component:'kernel'});
 assert.equal(kernel.status,'complete');
 assert.deepEqual(JSON.parse(kernel.content),JSON.parse(fs.readFileSync('dist/kernel.json','utf8')));
 assert.match(JSON.parse(kernel.content).text,/honor user interruption/);
 assert.equal(opening.record.definitions.index.identity,prompt.record.definitions.index.identity);
 assert.equal(prompt.record.context.routing.index,null);
 const first=await f.read(prompt,{component:'index',segment_bytes:512});
 assert.equal(first.status,'partial');assert.equal(first.component,'index');
 const event=await f.native('operation_entry');
 assert.match(event.text,/^OOP — CONTEXT REMINDER/);
 assert.match(event.text,/Verify kernel, index and knowledge/);
 assert.equal(event.record.definitions.index.identity,prompt.record.definitions.index.identity);
 assert.equal(f.session('chat').sequence,1);
 let segment=first,content=first.content;
 for(let n=1;segment.status==='partial'&&n<codec.bounds.segments;n++){
   segment=await f.read(prompt,{component:'index',offset:segment.next_offset,segment_bytes:512});
   content+=segment.content??'';
 }
 assert.equal(segment.status,'complete');
 assert.equal(codec.identity(content),prompt.record.definitions.index.identity);
 assert.deepEqual(JSON.parse(content),prompt.resolved.context.routing.index);
 assert.notEqual(f.session('chat').context_refresh?.acquired,true);
 const knowledge=await f.all(prompt,{component:'knowledge'},false);
 assert.equal(knowledge.last.content_identity,prompt.record.definitions.knowledge.identity);
 assert.match(prompt.resolved.context.instructions.common.profiles.join(' '),/G0–G4/);
 assert.notEqual(f.session('chat').context_refresh?.acquired,true);
 const mandatory=await f.all(prompt,{component:'oop'},false);
 assert.equal(mandatory.last.content_identity,prompt.record.context.delivery_policy.mandatory_oop.content_identity);
 assert.equal(f.session('chat').context_refresh?.acquired,true);
 assert.match((await f.native('operation_completion')).text,/continuity unknown/);
 assert.equal(f.session('chat').component_acquisitions.index.complete,true);
 const fullBytes=Buffer.byteLength(codec.encode(prompt.resolved)),acquiredBytes=Buffer.byteLength(content);
 assert.ok(acquiredBytes<fullBytes);
 const firstTaskOperation=performance.now();
 const output=path.join(f.project,'fixture-result.txt');
 fs.writeFileSync(output,'observable fixture result');
 assert.equal(fs.readFileSync(output,'utf8'),'observable fixture result');
 t.diagnostic(JSON.stringify({scope:'isolated producer transport and task fixture',
   operation_instruction_bytes:Buffer.byteLength(event.text),response_bytes:fs.statSync(event.file).size,
   acquired_index_bytes:acquiredBytes,reconstructible_response_bytes:fullBytes,acquisition_segments:f.session('chat').component_acquisitions.index.segments,
   first_task_operation_ms:Math.round(firstTaskOperation-started),verified_fixture_milestone_ms:Math.round(performance.now()-started)}));
});
observe(36,'native replay covers a refresh selectively and measures observed and unknown continuity',async t=>{
 for(const observed of [true,false]){
  const f=fixture(t,'complete',observed),started=performance.now();
  let calls=0,acquired=0;
  const acquire=async(target,component)=>{
   const result=await f.all(target,{component},false);
   calls+=result.segments;acquired+=result.last.total_bytes;
   assert.equal(result.last.content_identity,target.record.definitions[component].identity);
  };
  const opening=await f.native('session_open');
  await acquire(opening,'kernel');
  const incomplete=await f.native('operation_entry');
  assert.match(incomplete.text,/Verify kernel, index and knowledge/);
  await acquire(opening,'index');await acquire(opening,'knowledge');await acquire(opening,'oop');
  const operation=await f.native('operation_completion');
  assert.match(operation.text,/Semantic Routing Index \(recovery\.components\.index\)/);
  assert.match(operation.text,/recovery\.acquisition/);
  assert.match(operation.text,observed?/continuity unchanged/:/continuity unknown/);
  const prompt=await f.native();
  if(observed){
   assert.match(prompt.text,/^OOP — CONTEXT REMINDER/);
   assert.match(prompt.text,/Route this input/);
   assert.equal(f.session('chat').context_refresh.acquired,true);
  }else{
   assert.match(prompt.text,/^OOP — MANDATORY CONTEXT/);
   await acquire(prompt,'kernel');await acquire(prompt,'index');await acquire(prompt,'knowledge');await acquire(prompt,'oop');
  }
  const next=await f.native('operation_entry');
  const reminders=[incomplete,operation,next];
  assert.equal(f.session('chat').sequence,1);
  for(const event of reminders){
   const portable=event.text.replace(JSON.stringify(event.file),'"<owned-response>"');
   assert.ok(Buffer.byteLength(portable)<=465,portable);
  }
  const firstRelevant=Math.round(performance.now()-started),result=path.join(f.project,'fixture-task');
  fs.writeFileSync(result,'verified');assert.equal(fs.readFileSync(result,'utf8'),'verified');
  t.diagnostic(JSON.stringify({scenario:observed?'observed_continuity':'unknown_continuity',
   reminder_count:reminders.length,reminder_bytes:reminders.reduce((total,event)=>total+Buffer.byteLength(event.text),0),
   acquisition_calls:calls,acquired_bytes:acquired,first_relevant_operation_ms:firstRelevant,
   retained_model_context:'not_measured',quota:'not_measured'}));
 }
});
observe(18,'altered response bytes are rejected while peer content remains untouched',async t=>{
 const f=fixture(t),target=await f.native(),peer=path.join(f.project,'peer.txt');fs.writeFileSync(peer,'Independent peer instructions');
 fs.appendFileSync(target.file,'changed');assert.equal((await f.read(target)).status,'context_unavailable');assert.equal(fs.readFileSync(peer,'utf8'),'Independent peer instructions');
});
observe(19,'expired targets and unsupported paths terminate with a resumption condition',async t=>{
  const f=fixture(t),target=await f.native(),expired={...target,record:{...target.record,response_id:'r-expired-12345678'}};
  const failure=await f.read(expired);assert.equal(failure.status,'context_target_expired');assert.ok(failure.diagnostic.resumption_condition);
  const malformed=await f.read(target,{depth:codec.bounds.event_depth+1,transaction:'new-transaction'});assert.ok(!['partial','complete'].includes(malformed.status));
  const other=fixture(t),pinned=await other.native();await other.read(pinned);
  const old=new Date(Date.now()-26*3600000);fs.utimesSync(pinned.file,old,old);
  for(let n=0;n<17;n++)await other.native('operation_completion');
  assert.equal(other.session('chat').responses.some(r=>r.response_id===pinned.record.response_id),false);
  assert.equal(fs.existsSync(pinned.file),true);await other.all(pinned);
});

observe(20,'acquisition under history contention retains target, phase and live lock',async t=>{
  const f=fixture(t),target=await f.native(),lock=path.join(f.root,'context','history.lock');
  fs.writeFileSync(lock,'live fixture owner',{flag:'wx'});
  try {
    const busy=await f.read(target);
    assert.equal(busy.type,'oop_context_acquisition');
    assert.equal(busy.status,'busy');
    assert.equal(busy.busy_phase,'history');
    assert.equal(busy.transaction,'episode');
    assert.equal(busy.response_id,target.record.response_id);
    assert.equal(fs.readFileSync(lock,'utf8'),'live fixture owner');
  } finally { fs.unlinkSync(lock); }
  await f.all(target,{},false);
});
observe(21,'a written target with a contended index is reconciled on exact owned acquisition',async t=>{
  const f=fixture(t);await f.native();
  const registration=JSON.parse(fs.readFileSync(path.join(f.root,'oop-context-registration.json')));
  const event={event:'operation_entry',chat:'chat'},result=f.controller.compose(registration,event);
  const lock=path.join(f.root,'context','history.lock');
  fs.writeFileSync(lock,'live fixture owner',{flag:'wx'});
  let delivery;
  try { delivery=f.controller.deliver(f.root,'chat',result,event.event); }
  finally { fs.unlinkSync(lock); }
  assert.equal(delivery.retention.status,'index_busy');
  assert.equal(f.session('chat').responses.some(r=>r.response_id===delivery.response_id),false);
  const target={record:JSON.parse(fs.readFileSync(delivery.locator))};
  assert.equal((await f.all(target,{},false)).last.status,'complete');
  const errors=f.session('chat').errors;
  assert.equal(errors.at(-1).phase,'history');
  assert.equal(errors.at(-1).response_id,delivery.response_id);
  assert.equal(fs.existsSync(delivery.locator.replace(/\.json$/,'.pending-index')),false);
  assert.equal(f.session('chat').responses.filter(r=>r.response_id===delivery.response_id).length,1);
});
observe(22,'a context-free contended end blocks old work and a new prompt preserves uncertainty',async t=>{
  const f=fixture(t),target=await f.native(),lock=path.join(f.root,'context','history.lock');
  fs.writeFileSync(lock,'live fixture owner',{flag:'wx'});
  try {
    const ended=await f.native('turn_stop','chat','user');
    assert.deepEqual(ended.value,{});
    assert.equal(fs.readFileSync(lock,'utf8'),'live fixture owner');
  } finally { fs.unlinkSync(lock); }
  assert.equal((await f.read(target)).status,'turn_interrupted');
  assert.equal((await f.call('record',target.resolved.context.procedure.submission.example)).value.context.status,'turn_interrupted');
  const next=await f.native();
  assert.deepEqual(next.resolved.context.prior_turn,{turn:1,state:'interrupted',origin:'unknown',response_delivery:'unknown',continuation_permitted:false});
  assert.equal((await f.call('record',next.resolved.context.procedure.submission.example)).value.context.status,'record_accepted');
});
observe(23,'independent delivery evidence survives unknown closure, and a stale end leaves a new turn active',async t=>{
  const f=fixture(t);await f.native();
  const ended=await f.call('enforcement',{native:'End',event:'turn_stop',chat:'chat',turn:1,origin:'unknown',response_delivery:'observed'});
  assert.deepEqual(ended.value,{});
  const next=await f.native();
  assert.equal(next.resolved.context.prior_turn.origin,'unknown');
  assert.equal(next.resolved.context.prior_turn.response_delivery,'observed');
  assert.equal(next.resolved.context.prior_turn.continuation_permitted,false);
  await f.call('enforcement',{native:'End',event:'turn_stop',chat:'chat',turn:1,origin:'user'});
  assert.equal(f.session('chat').turn_state.state,'active');
});
observe(24,'an omitted segment cannot establish complete semantic delivery',async t=>{
  const f=fixture(t),target=await f.native();
  const first=await f.read(target);
  assert.equal(first.status,'partial');
  const missing=await f.read(target,{offset:first.next_offset+1});
  assert.equal(missing.status,'correlation_conflict');
  assert.equal(f.session('chat').acquisition.complete,false);
  const complete=await f.all(target,{},false);
  assert.equal(complete.last.total_bytes,Buffer.byteLength(codec.encode(complete.record)));
});
observe(25,'distributed operation callbacks preserve current state when only indexing is contended',async t=>{
  const f=fixture(t);await f.native();
  const lock=path.join(f.root,'context','history.lock');
  const run=promisify(execFile);
  function dispatch(native,event){
    const child=run(process.execPath,['dist/oop-enforce.js',f.root,'enforcement'],{windowsHide:true});
    child.child.stdin.end(JSON.stringify({native,event,chat:'chat'}));
    return child;
  }
  fs.writeFileSync(lock,'live fixture owner',{flag:'wx'});
  try {
    const results=await Promise.all([dispatch('Before','operation_entry'),dispatch('After','operation_completion')]);
    const records=results.map(({stdout})=>{
      const text=JSON.parse(stdout).context;
      assert.match(text,/Verify kernel, index and knowledge/);
      assert.doesNotMatch(text,/History indexing is busy|CONTEXT DEFERRED/);
      return JSON.parse(fs.readFileSync(JSON.parse(text.match(/context in: ("[^\n]+")/)[1])));
    });
    assert.deepEqual(records.map(r=>r.event),['operation_entry','operation_completion']);
    assert.equal(new Set(records.map(r=>r.response_id)).size,2);
    for(const record of records){
      assert.equal(record.status,'available');
      assert.equal(record.context.current.turn,1);
      assert.ok(fs.existsSync(path.join(f.root,'context','chat',record.response_id+'.pending-index')));
    }
    assert.equal(fs.readFileSync(lock,'utf8'),'live fixture owner');
  } finally { fs.unlinkSync(lock); }
  assert.equal((await f.call('snapshot',{event:'snapshot',chat:'chat'})).value.context.turn,1);
});

observe(33,'index-only contention preserves mandatory light and a pending stop still prevents it',async t=>{
  const f=fixture(t,'complete',true),first=await f.native();
  await f.all(first,{},false);
  const lock=path.join(f.root,'context','history.lock');
  fs.writeFileSync(lock,'live fixture owner',{flag:'wx'});
  try{
    for(let n=0;n<3;n++){
      const callback=await f.native('operation_entry');
      assert.match(callback.text,/^OOP — CONTEXT REMINDER/);
      assert.doesNotMatch(callback.text,/History indexing is busy/);
      assert.ok(fs.existsSync(callback.file.replace(/\.json$/,'.pending-index')));
    }
    await f.native('turn_stop','chat','user');
    const stopped=await f.native('operation_completion');
    assert.match(stopped.text,/^OOP — TURN ENDED/);
    assert.equal((await f.read(first)).status,'turn_interrupted');
    assert.equal(fs.readFileSync(lock,'utf8'),'live fixture owner');
  } finally{fs.unlinkSync(lock);}
});

observe(34,'response, adapter and optional pointer carry one exact source-bound delivery policy',async t=>{
  const f=fixture(t),response=await f.native();
  const policy=response.record.context.delivery_policy;
  const template=fs.readFileSync('dist/templates/oop-runtime-adapter.js','utf8');
  const declaration=JSON.parse(template.match(/^\/\/ OOP DELIVERY POLICY (.+)$/m)[1]);
  const pointer=JSON.parse(fs.readFileSync('dist/interfaces.json','utf8')).enforcement.delivery_policy;
  assert.deepEqual(policy,declaration);
  assert.deepEqual(policy,pointer);
  assert.equal(f.controller.verifyDeliveryPolicy(pointer).status,'present_and_integral');
  assert.equal(f.controller.verifyDeliveryPolicy({...pointer,text:pointer.text.slice(0,-16)}).status,'incomplete_or_altered');
  assert.equal(f.controller.verifyDeliveryPolicy({...pointer,source_binding:{source_identity:'other'}}).status,'source_or_version_unavailable');
  assert.equal(f.controller.verifyDeliveryPolicy(undefined).status,'missing');
  assert.equal((await f.all(response,{},false)).last.status,'complete');
  const installed=path.join(f.root,'oop-runtime-adapter.js');
  fs.writeFileSync(installed,fs.readFileSync(installed,'utf8').replace(/^\/\/ OOP DELIVERY POLICY .+\r?\n/m,''));
  assert.equal((await f.call('enforcement',{native:'Prompt',event:'prompt',chat:'chat'})).stdout,'');
});

observe(26,'one contention deadline applies to equivalent targets without removing the owner',async t=>{
  const f=fixture(t),one=await f.native(),two=await f.native('operation_entry');
  const folder=path.join(f.root,'context'),lock=path.join(folder,'history.lock');
  fs.writeFileSync(lock,'fixture owner',{flag:'wx'});
  try {
    const result=await f.read(one);
    assert.equal(result.status,'busy');assert.equal(result.reason,'history_acquisition_busy');
    const past=new Date(Date.now()-codec.bounds.contention_ms-1000);
    fs.utimesSync(path.join(folder,'chat','contention-1.json'),past,past);
    assert.equal((await f.read(two,{transaction:'replacement'})).status,'recovery_budget_exhausted');
    assert.equal(fs.readFileSync(lock,'utf8'),'fixture owner');
  } finally { fs.unlinkSync(lock); }
  await f.all(one,{},false);
});
observe(27,'a direct accepted revision invalidates an already indexed context',async t=>{
  const f=fixture(t),old=await f.native();
  assert.equal((await f.call('record',old.resolved.context.procedure.submission.example)).exitCode,0);
  const result=await f.read(old);
  assert.equal(result.status,'context_changed');assert.equal(result.current_version,2);
  const current=await f.native('operation_completion');
  const acquired=await f.all(current,{},false);
  assert.equal(acquired.record.context.current.version,2);
});
observe(28,'bounded retention preserves a second active session under a large owned inventory',async t=>{
  const f=fixture(t),left=await f.native('prompt','left'),right=await f.native('prompt','right');
  const folder=path.dirname(left.file),base=Buffer.alloc(49378);
  for(let n=0;n<756;n++)fs.writeFileSync(path.join(folder,'owned-'+n+'.json'),base);
  const registration=JSON.parse(fs.readFileSync(path.join(f.root,'oop-context-registration.json')));
  const event={event:'operation_completion',chat:'right'};
  const result=f.controller.deliver(f.root,'right',f.controller.compose(registration,event),event.event);
  assert.ok(Number.isFinite(result.retention.lock_ms));
  assert.ok(result.retention.removed<=64);
  assert.ok(fs.existsSync(right.file)&&fs.existsSync(left.file));
  await f.all(right,{chat:'right'},false);
});

observe(29,'orphan recovery requires an exact owner proof, a conditional quarantine and correlated readback',async t=>{
  const f=fixture(t),scope={installation:'install',resource:'history'};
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
  assert.equal((await f.controller.recoverHistoryLock(scope)).status,'blocked');
  assert.equal((await f.controller.recoverHistoryLock(scope,backend)).status,'blocked');
  ownerState='terminated';owner='another-instance';
  assert.equal((await f.controller.recoverHistoryLock(scope,backend)).status,'blocked');
  assert.equal(quarantines,0);
  owner=target.owner_instance;lockIdentity='successor';
  assert.equal((await f.controller.recoverHistoryLock(scope,backend)).reason,'lock_identity_changed');
  lockIdentity=target.identity;
  assert.equal((await f.controller.recoverHistoryLock(scope,backend)).status,'recovered');
});

// Exercise closure, retention and acquisition as one sequence.
observe(37,'prior closure survives one hundred operation pairs during pinned acquisition',async t=>{
  const f=fixture(t);await f.native();await f.native('turn_stop','chat','unknown');
  const prompt=await f.native(),first=await f.read(prompt,{segment_bytes:512});
  assert.equal(first.status,'partial');
  for(let n=0;n<100;n++)for(const event of ['operation_entry','operation_completion']){
    const next=await f.native(event);
    assert.equal(next.record.recovery.dependency_identity,prompt.record.recovery.dependency_identity);
    assert.equal(next.resolved.context.prior_turn.continuation_permitted,false);
  }
  const state=f.session('chat');
  assert.equal(state.sequence,2);assert.equal(state.acquisition.invalidations,0);
  assert.equal(state.acquisition.attempts,0);
  const last=await f.read(prompt,{offset:first.next_offset,segment_bytes:codec.bounds.extent});
  assert.equal(last.status,'complete');assert.equal(codec.identity(first.content+last.content),last.content_identity);
  assert.equal(codec.dependency({a:1,b:2}),codec.dependency({b:2,a:1}));
  assert.notEqual(codec.dependency({a:1}),codec.dependency({a:1,unknown:true}));
});
observe(38,'verified large channels and constrained progress cover exact byte extents',async t=>{
  const f=fixture(t),target=await f.native();
  const whole=await f.read(target,{segment_bytes:codec.bounds.extent});
  assert.equal(whole.status,'complete');
  const pieces=[];let offset=0;
  do{
    const part=await f.read(target,{transaction:'constrained',offset,segment_bytes:Math.floor(whole.total_bytes/65)});
    assert.ok(['partial','complete'].includes(part.status));pieces.push(part);offset=part.next_offset;
  }while(offset<whole.total_bytes);
  assert.ok(pieces.length>64);
  const descriptor={response_id:whole.response_id,total_bytes:whole.total_bytes,identity:whole.content_identity};
  assert.equal(codec.verifyReceived(descriptor,pieces).toString(),whole.content);
  assert.equal(codec.verifyReceived(descriptor,pieces.slice(1)),null);
  for(const size of [72120,131073,327681,524289,3*1024*1024]){
    const raw=codec.encode('x'.repeat(size-3));
    assert.equal(Buffer.byteLength(raw),size);
    const state=f.session('chat'),entry=state.responses.at(-1),component='module:large';
    const modules=path.join(f.project,'modules');fs.mkdirSync(modules,{recursive:true});
    fs.writeFileSync(path.join(modules,'large.json'),raw);
    const record=structuredClone(target.record);
    record.recovery.components[component]={identity:codec.identity(raw),total_bytes:size};
    const stored=codec.encode(record);fs.writeFileSync(target.file,stored);entry.content_identity=codec.identity(stored);
    const helpers={read:()=>state,save:()=>{},sessionKey:x=>x,locked:(_,fn)=>fn(),distribution:f.project,modules:{large:{}}};
    const transfer=(offset,segment_bytes,transaction)=>codec.acquire(f.root,{event:'acquire',chat:'chat',
      response_id:entry.response_id,component,transaction,offset,depth:0,segment_bytes},helpers);
    assert.equal(transfer(0,size,'single').content,raw);
    const received=[];let cursor=0;
    do{
      const range=transfer(cursor,131072,'bounded');
      assert.ok(['partial','complete'].includes(range.status));
      received.push(range);cursor=range.next_offset;
    }while(cursor<size);
    assert.equal(codec.verifyReceived({...record.recovery.components[component],component,response_id:entry.response_id},received).toString(),raw);
    const id=codec.identity(raw),part={type:'oop_context_acquisition',response_id:'large',status:'complete',
      content:raw,content_identity:id,total_bytes:size,segment_identity:id,transaction:'large',offset:0,next_offset:size};
    const expected={identity:id,response_id:'large',total_bytes:size};
    assert.equal(codec.verifyReceived(expected,[part]).length,size);
    assert.equal(codec.verifyReceived(expected,[{...part,content:raw.slice(1)}]),null);
  }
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
  const instances=['A','B','C','C'].map((kind,i)=>({kind,id:'s'+i,scope:'project',precedence:i,
    components:{kernel:{identity:'fixture',total_bytes:9}}}));
  const inventory={source,discovery:'fixture',instances};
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
  const {deliveryEvidence,checkDeliveryEvidence}=await import('./requirement-matrix.mjs');
  const {expectedObservations}=await import('./acceptance-inputs.mjs');
  const {contextInterface}=await import('./context-contract.mjs');
  const revision=distributed.config.source_binding.source_identity;
  const observations=expectedObservations.map(id=>({id,actual:'passed'}));
  const rows=deliveryEvidence(revision,observations);
  assert.ok(checkDeliveryEvidence(revision,observations,rows));
  const removed=rows.at(-1).tests.pop();
  assert.equal(checkDeliveryEvidence(revision,observations,rows),false);
  rows.at(-1).tests.push(removed);
  assert.ok(checkDeliveryEvidence(revision,observations,rows));
  assert.equal(checkDeliveryEvidence('stale',observations,rows),false);
  const limits=contextInterface.acquisition.bounds;
  assert.deepEqual(codec.bounds,limits);
  const documented=value=>Object.keys(value).length===Object.keys(contextInterface.acquisition.limit_basis).length&&
    Object.keys(value).every(key=>contextInterface.acquisition.limit_basis[key]?.length>0&&value[key]===limits[key]);
  assert.ok(documented(codec.bounds));assert.ok(!documented({...codec.bounds,arbitrary:2}));
});

function objective(){
  const source=distributed.config.source_binding.source_identity,revision='current';
  const commands={operation_entry:{a:{}},operation_completion:{b:{}},admission:{'Before|End':{}}};
  const path={source,revision,installed:true,event:'Before',kind:'action'};
  for(const key of ['instructions','delivery','entry','completion','denial','exclusive'])
    path[key]={configured:true,observed:true,evidence:'fixture'};
  const common={authorized:true,instructions:true,requires:[]};
  const work={...common,id:'work',classification:true,receiver:true,inventory_complete:true,paths:[path]};
  const effects=[{...common,id:'inspect',necessary:true,bounded:true},work,
    {...work,id:'close',requires:['work'],outcome:true,paths:[{...path,event:'End',kind:'completion'}]}];
  const rules=effects.map(({id},i)=>({effect:id,kind:['independent','protected','completion'][i],revision,cumulative:true}));
  const plan={source,revision,discovery:'fixture',effects,rules};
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

// Runtime enforcement 2.0. Native guarantees remain outside producer evidence.
observe(47,'T01 capture distinct input once across recent and archived identities',async t=>{
  const f=fixture(t),registration=JSON.parse(fs.readFileSync(path.join(f.root,'oop-context-registration.json')));
  const submit=i=>f.controller.compose(registration,{event:'prompt',chat:'chat',submission_ref:'input-'+i},new Date(),true).context;
  for(let i=1;i<=100;i++)assert.equal(submit(i).turn,i);
  for(let i=1;i<=10;i++)assert.equal(submit(i).turn,100);
  assert.equal(f.session('chat').sequence,100);
});
observe(48,'T02 ordered transfer checks coverage, gaps, replays and substitution',()=>{
  const text='abcdefghij'.split('').map(c=>c.repeat(10000)).join('');
  const descriptor={response_id:'response',component:'oop',total_bytes:text.length,identity:codec.identity(text)};
  const parts=Array.from({length:10},(_,i)=>{
    const content=text.slice(i*10000,(i+1)*10000);
    return {...descriptor,type:'oop_context_acquisition',transaction:'transfer',content,content_identity:descriptor.identity,
      segment_identity:codec.identity(content),status:i===9?'complete':'partial',offset:i*10000,next_offset:(i+1)*10000};
  });
  const verify=rows=>codec.verifyReceived(descriptor,rows);
  assert.equal(verify(parts.toSpliced(6,1)),null);
  assert.equal(verify(parts.toSpliced(6,2,parts[7],parts[6])),null);
  assert.equal(verify(parts.toSpliced(7,0,parts[7])).toString(),text);
  const content='z'.repeat(10000);
  assert.equal(verify(parts.with(6,{...parts[6],content,segment_identity:codec.identity(content)})),null);
});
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
observe(53,'T09 exact serialized capacity, verified targets and checkpoint preservation',async t=>{
  for(const n of [49151,49152,49153,65535,65536,65537,69000]){
    const state={sequence:1,receipts:[],payload:Array(35).fill('x'.repeat(Math.floor(n/35)-12)),pad:''};
    const size=()=>Buffer.byteLength(codec.encode(state));
    state.pad='x'.repeat(n-size());while(size()>n)state.pad=state.pad.slice(1);
    assert.equal(size(),n);
    const result=distributed.projectSession(state);
    if(n<=49152)assert.equal(result.bytes,n);
    else {assert.equal(result.diagnostic.observed_bytes,n);assert.equal(result.diagnostic.reserve_bytes,16384);}
  }
  const f=fixture(t),target=await f.native(),component='module:recovery';
  const first=await f.read(target,{component,segment_bytes:100});assert.equal(first.status,'partial');
  const state=f.session('chat'),ref=state.component_acquisitions[component].target.ref;
  const archive=path.join(path.dirname(target.file),'t-'+ref+'.json');
  const bytes=fs.readFileSync(archive);fs.writeFileSync(archive,'{}');
  assert.equal((await f.read(target,{component,offset:100})).status,'target_archive_invalid');
  assert.deepEqual(f.session('chat'),state);fs.writeFileSync(archive,bytes);
  assert.equal((await f.read(target,{component,offset:100})).status,'complete');
});
observe(54,'T10 T11 shared targets survive redelivery, migration and repeated recovery',async t=>{
  const f=fixture(t),target=await f.native(),component='module:recovery';
  const session=path.join(f.root,'context','chat.json'),state=f.session('chat'),entry=state.responses.at(-1);
  const names=Object.keys(target.record.recovery.components).filter(k=>k!==component).slice(0,16);
  assert.equal(names.length,16);
  state.component_acquisitions=Object.fromEntries(names.map(name=>[name,{turn:state.sequence,complete:true,target:entry,offset:1}]));
  fs.writeFileSync(session,codec.encode(state));
  const result=await f.read(target,{component});assert.equal(result.status,'complete');
  const saved=f.session('chat'),refs=Object.values(saved.component_acquisitions).map(e=>e.target.ref);
  assert.equal(new Set(refs).size,1);assert.ok(fs.statSync(session).size<49152);
  await f.native('prompt');assert.deepEqual(f.session('chat').component_acquisitions,{});
});
observe(55,'T12 T14 T17 T18 source-bound contract, configuration and observed enforcement remain distinct',async t=>{
  const f=fixture(t),diagnose=()=>f.call('diagnose',{event:'diagnose'});
  const report=(await diagnose()).value;
  assert.equal(report.binding,'verified');assert.equal(report.certified,false);
  assert.equal(report.admission.action,'unsupported');assert.equal(report.effective_input,'unknown');
  assert.equal(fs.existsSync(path.join(f.root,'context','chat.json')),false);
  const target=await f.native(),text=target.resolved.context.instructions.common.oop.join(' ');
  for(let i=1;i<=18;i++)assert.ok(text.includes('T'+String(i).padStart(2,'0')+' ·'));
  const direct=(await f.call('snapshot',{event:'snapshot',chat:'chat'})).value.context;
  const request=direct.instructions.mandatory_acquisition.input;
  const got=await f.call('contract',request);
  assert.equal(codec.identity(got.stdout),request.identity);assert.equal(got.value.join(' '),text);
  assert.equal((await f.call('contract',{...request,identity:'stale'})).exitCode,1);
  const other=fixture(t);assert.equal((await other.call('diagnose',{event:'diagnose'})).value.configuration,report.configuration);
  assert.equal((await f.call('diagnose',{event:'diagnose',grant:true})).exitCode,1);
});
observe(56,'T13 disk exhaustion preserves the primary diagnostic and attempts one save',async t=>{
  const f=fixture(t),target=await f.native(),state=f.session('chat');let saves=0;
  const errors=['storage','storage','storage','transport'].map((cause,i)=>({cause,code:'failed',response_id:String(i)}));
  assert.deepEqual(distributed.groupDiagnostics(errors).map(g=>g.count),[3,1]);
  const result=codec.acquire(f.root,{event:'acquire',chat:'chat',transaction:'test',response_id:target.record.response_id,component:'index',offset:0,depth:0},
    {read:()=>structuredClone(state),save:()=>{saves++;throw Object.assign(Error(),{code:'ENOSPC'})},locked:(_,fn)=>fn(),sessionKey:()=> 'chat'});
  assert.equal(result.status,'storage_full');assert.equal(result.diagnostic.phase,'persistence');assert.equal(saves,1);
  assert.deepEqual(f.session('chat'),state);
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

// Contract 2.0. Inputs are supplied by an isolated policy owner, never a native payload.
function portablePlan(ancillary=false){
  const {plan,assess,path}=objective();
  plan.contract='2.0';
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
  const accepted=(await integration.call('record',{...target.resolved.context.procedure.submission.example,state:'planning'})).value.context;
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
  const inventory={source,contract:'2.0',discovery:'fixture',instances};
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
  const desired=prior.map(({id})=>({id,edition:'2.0',identity:codec.identity(bytes)}));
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
  const component='oop';
  assert.equal((await f.read(target,{component,segment_bytes:100})).status,'partial');
  const state=f.session('chat');
  state.component_acquisitions.oop.started_at-=codec.bounds.episode_ms;
  fs.writeFileSync(path.join(f.root,'context','chat.json'),codec.encode(state));
  await f.native('operation_entry');
  assert.equal((await f.read(target,{component,offset:100})).status,'recovery_budget_exhausted');
});
