import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const require=createRequire(import.meta.url),{contextRuntime}=require('./context-runtime.cjs');
const {makeController}=require('./context-controller.cjs'),{runtimeOperationalRules}=require('./runtime-instructions.cjs');
const distributed=require('../dist/oop-enforce.js');
const template=fs.readFileSync('dist/templates/oop-runtime-adapter.js','utf8');
const observe=(n,title,fn)=>test('REL-ROOT-'+String(n).padStart(3,'0')+': '+title,fn);
const inline={mode:'complete',basis:'Fixture delivers supported payloads in full.'};
const instruction=/^OOP — MANDATORY CONTEXT\n(?:Current|Before a substantive answer or dependent effect, read and apply the complete) context in: ("[^\n]+")\n[\s\S]+independently authorized work\.(?:\nhistory_index_busy: History indexing is busy\.[^\n]+)?$/;
const nativeLocator=text=>instruction.exec(text)??/^(?:OOP — MANDATORY CONTEXT\n(?:Current|Before a substantive answer or dependent effect, read and apply the complete)|OOP — CONTEXT REMINDER\nCurrent|OOP — CONTEXT DEFERRED\nDiagnostic|OOP — TURN ENDED\nStatus) context in: ("[^\n]+")\n/.exec(text);
const inventory={source:distributed.config.source_binding.source_identity,discovery:'fixture',
  instances:['A','B','C','C'].map((kind,i)=>({kind,id:'surface-'+i,scope:'project',precedence:i}))};
function fixture(t,options={}){
 const project=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'oop-root-')));t.after(()=>fs.rmSync(project,{recursive:true,force:true}));
 const root=path.join(project,'.priv','tools','runtime','install'),checkout=path.join(project,'.priv','common','oop');
 for(const dir of [root,checkout,path.join(project,'operations')])fs.mkdirSync(dir,{recursive:true});
 const registration={surface_inventory:inventory,format:1,interface:'oop-context-1',installation_uid:'install',owned_scope:root,project_root:project,lifecycle:'active',filesystem_local:true,instruction_sources:{organization:null,workspace:null}};
 fs.writeFileSync(path.join(root,'oop-context-registration.json'),JSON.stringify(registration));
 const response={stdout:'{"context":{{context}}}',stderr:'',exit_code:0,context_delivery:options.delivery??inline};
 const manifest={schema_version:1,host:'fixture',runtime_version:'1',documentation:[{source:'fixture://contract',section:'documented fixture'}],
  invocation_basis:'structured vector',continuation_basis:'zero continuation',nonblocking_exit_codes:[0],placeholders:{context:{source:'additionalContext',type:'string',required:true,encoding:'json'}},
  supported_commands:{session_open:{'Open|Resume':response},prompt:{Prompt:response}},...options.manifest};
 const decoder=options.decoder??"return {native_event:raw.native,event:{event:raw.event,chat:raw.chat}};";
 let source=template;for(const [name,body]of Object.entries({manifest:JSON.stringify(manifest),decodeEvent:decoder}))source=source.replace(new RegExp('(?<=// OOP-EDIT-BEGIN '+name+')[\\s\\S]*?(?=// OOP-EDIT-END '+name+')'),'\n'+body+'\n');
 fs.writeFileSync(path.join(root,'oop-runtime-adapter.js'),source);
 if(manifest.supported_commands.admission){
   const observed={configured:true,observed:true,evidence:'fixture'};
   const gap={reason:'unsupported',evidence:'fixture',risk:'gap',remedy:'withhold reliance',review:'capability change'};
   registration.admission_paths=['action','completion'].map(kind=>({kind,event:'Before',source:inventory.source,
     adapter:createHash('sha256').update(source).digest('hex'),host:manifest.host,version:manifest.runtime_version,installed:true,
     instructions:observed,delivery:observed,entry:gap,completion:manifest.supported_commands.operation_completion?observed:gap,
     denial:observed,exclusive:gap}));
   fs.writeFileSync(path.join(root,'oop-context-registration.json'),JSON.stringify(registration));
 }
 const controller=makeController({...distributed.config,adapter_template:template},()=>assert.fail('unexpected network synchronization'));
 const runtime=contextRuntime(controller,template),call=(command,input)=>runtime.execute([root,command],JSON.stringify(input));
 // Only a decoded session opening or prompt returns the instruction; other native events emit nothing.
 const native=async input=>{const r=await call('enforcement',input),parsed=JSON.parse(r.stdout);const text=typeof parsed.context==='string'?parsed.context:parsed.additionalContext;
  const found=nativeLocator(text);const match=found?[found[0],JSON.parse(found[1])]:null;
  return {r,text,locator:match?.[1],response:match&&fs.existsSync(match[1])?controller.resolveResponse(JSON.parse(fs.readFileSync(match[1],'utf8')),path.dirname(match[1])):null};};
 const session=chat=>JSON.parse(fs.readFileSync(path.join(root,'context',chat+'.json'),'utf8'));
 return {project,root,registration,runtime,controller,manifest,call,native,session};
}
observe(31,'R27 counts attributed prompts only, recognizes replays and persists the notice at each threshold',async t=>{
 const f=fixture(t,{decoder:"return {native_event:raw.native,event:{event:raw.event,chat:raw.chat,submission_ref:raw.submission_ref}};"});
 const registration={...f.registration,recap_threshold:2};
 fs.writeFileSync(path.join(f.root,'oop-context-registration.json'),JSON.stringify(registration));
 const prompt=ref=>f.native({native:'Prompt',event:'prompt',chat:'chat',submission_ref:ref});
 await f.call('prompt',{event:'prompt',chat:'chat'});
 const opening=await f.native({native:'Open',event:'session_open',chat:'chat'});
 assert.ok(opening.response.context.current.modules.some(module=>module.id==='entry'));
 assert.equal((await prompt('first')).response.context.recap,undefined);
 assert.equal((await prompt('first')).response.context.recap,undefined);
 const due=await prompt('second');
 assert.match(due.text,/R27:/);
 assert.equal(due.response.context.recap.exchange,2);
 assert.equal(due.response.context.current.turn,3);
 assert.ok(due.response.context.current.modules.some(module=>module.id==='continuity'));
 assert.equal((await prompt('third')).response.context.recap,undefined);
 assert.equal((await prompt('fourth')).response.context.recap,undefined);
});

observe(42,'dated turn views preserve steering, exact recovery and an attributed late end',async t=>{
 const terminal={stdout:'{}',stderr:'',exit_code:0,context_delivery:{mode:'none',basis:'Context-free end.'}};
 const visible={stdout:'{"context":{{context}}}',stderr:'',exit_code:0,context_delivery:inline};
 const f=fixture(t,{manifest:{session_lifecycle_basis:'Observed turn_ref and submission_ref in the fixture.',
   supported_commands:{session_open:{Open:visible},prompt:{Prompt:visible},turn_stop:{End:terminal}}},
   decoder:'const {native,...event}=raw; return {native_event:native,event};'});
 const opening=await f.call('enforcement',{native:'Open',event:'session_open',chat:'opening-only'});
 assert.match(JSON.parse(opening.stdout).context,/T0\.json/);
 const submit=(submission_ref,turn_ref)=>f.call('enforcement',{native:'Prompt',event:'prompt',chat:'chat',submission_ref,turn_ref});
 const first=await submit('input-1','turn-1');
 const sessions=path.join(f.root,'sessions');
 const folders=fs.readdirSync(sessions);
 const openingFolder=folders.find(name=>name.endsWith('_opening-only'));
 assert.ok(JSON.parse(fs.readFileSync(path.join(sessions,openingFolder,'T0.json'),'utf8')).opening_context.context.instructions);
 const folder=folders.find(name=>name.endsWith('_chat'));
 assert.match(folder,/^\d{4}_\d{2}_\d{2}_\d{2}-\d{2}-\d{2}_chat$/);
 const owned=path.join(sessions,folder);
 assert.deepEqual(fs.readdirSync(owned).sort(),['T0.json','T1.json'],first.stdout);
 const firstView=JSON.parse(fs.readFileSync(path.join(owned,'T1.json'),'utf8'));
 assert.match(JSON.parse(first.stdout).context,/T1\/R1/);
 assert.match(JSON.parse(first.stdout).context,/Review current kernel, index and knowledge before routing/);
 assert.equal(firstView.delivery.review,'complete_current_context');
 assert.ok(Buffer.byteLength(first.stdout)<=budgets.scenarios.native_instruction.max_bytes);
 assert.ok(Buffer.byteLength(fs.readFileSync(path.join(owned,'T1.json')))<=262144);
 await f.call('enforcement',{native:'Open',event:'session_open',chat:'chat'});
 const beforeUnknown=fs.readFileSync(path.join(owned,'T0.json'),'utf8');
 for(const raw of [{},{turn_ref:'turn-1'},{submission_ref:'uncorrelated'}]){
   const unknown=await f.call('enforcement',{native:'Prompt',event:'prompt',chat:'chat',...raw});
   assert.match(JSON.parse(unknown.stdout).context,/Verify the attributable turn and submission/);
 }
 assert.equal(fs.readFileSync(path.join(owned,'T0.json'),'utf8'),beforeUnknown);
 let fourth;
 for(let i=2;i<=4;i++)fourth=await submit('input-'+i,'turn-1');
 assert.match(JSON.parse(fourth.stdout).context,/Review current kernel, index and knowledge before routing/);
 const state=()=>JSON.parse(fs.readFileSync(path.join(owned,'T0.json'),'utf8'));
 assert.equal(state().exchanges,4);
 assert.equal(state().sequence,1);
 assert.equal(state().current_turn.revision,4);
 assert.deepEqual(fs.readdirSync(owned).sort(),['T0.json','T1.json']);
 const retained=fs.readFileSync(path.join(f.root,'context','chat',firstView.response_id+'.json'));
 const archived=await f.call('acquire',{event:'acquire',chat:'chat',response_id:firstView.response_id,transaction:'evidence-1',offset:0,depth:0,
   mode:'evidence',evidence_identity:'sha256:'+createHash('sha256').update(retained).digest('hex'),segment_bytes:262144});
 const evidence=JSON.parse(archived.stdout);
 assert.equal(evidence.status,'complete',archived.stdout);
 assert.equal(evidence.current_eligibility,'not_granted');
 assert.equal(JSON.parse(evidence.content).context.current.version,1);
 assert.equal(state().context_refresh.acquired??false,false);
 const beforeReplay=fs.readFileSync(path.join(owned,'T0.json'),'utf8');
 await submit('input-4','turn-1');
 assert.equal(fs.readFileSync(path.join(owned,'T0.json'),'utf8'),beforeReplay);
 await submit('input-5','turn-2');
 await f.call('enforcement',{native:'End',event:'turn_stop',chat:'chat',turn:1,origin:'user'});
 assert.equal(state().sequence,2);
 assert.equal(state().turn_state.state,'active');
 assert.equal(JSON.parse(fs.readFileSync(path.join(owned,'T1.json'),'utf8')).termination.origin,'user');
});

observe(43,'session migration compares exact legacy bytes and reconciles the established writer',async t=>{
 const visible={stdout:'{"context":{{context}}}',stderr:'',exit_code:0,context_delivery:inline};
 const f=fixture(t,{manifest:{session_lifecycle_basis:'Observed session ownership.',
   session_migration_basis:'The fixture observes the actual activated binding, authority and prior writer quiescence.',
   supported_commands:{session_open:{Open:visible},prompt:{Prompt:visible},session_migrate:{Migrate:visible}}},
   decoder:'const {native,...event}=raw; return {native_event:native,event};'});
 const legacy=path.join(f.root,'context',createHash('sha256').update('chat').digest('hex')+'.json');
 fs.mkdirSync(path.dirname(legacy),{recursive:true});
 const bytes=JSON.stringify({sequence:1,version:2,state:'intake',history:[],subjects:[],receipts:[],
   exchanges:1,turn_state:{turn:1,state:'closed',origin:'model',continuation_permitted:false}});
 fs.writeFileSync(legacy,bytes);
 const open=await f.call('enforcement',{native:'Open',event:'session_open',chat:'chat'});
 assert.match(JSON.parse(open.stdout).context,/Verify session layout activation/);
 assert.equal(fs.readFileSync(legacy,'utf8'),bytes);
 assert.equal(fs.existsSync(path.join(f.root,'sessions')),false);
 const migration={prior_identity:'sha256:'+createHash('sha256').update(bytes).digest('hex'),
   activation:'observed-binding',authority:'authorized-cutover',obsolete_writer:'inactive',in_progress:0};
 const perform=observation=>f.call('enforcement',{native:'Migrate',event:'session_migrate',chat:'chat',migration:observation});
 await perform({...migration,prior_identity:'sha256:'+'1'.repeat(64)});
 assert.equal(fs.readFileSync(legacy,'utf8'),bytes);
 await perform(migration);
 assert.equal(fs.existsSync(legacy),false);
 assert.equal(fs.readFileSync(path.join(f.root,'context','chat','retired-session.json'),'utf8'),bytes);
 const parent=path.join(f.root,'sessions');
 const [folder]=fs.readdirSync(parent);
 const state=JSON.parse(fs.readFileSync(path.join(parent,folder,'T0.json'),'utf8'));
 assert.equal(state.layout_activation,migration.activation);
 assert.equal(state.sequence,1);
 const rejected=f.controller.compose({...f.registration,session_profile:'compatible'},{event:'prompt',chat:'chat'},undefined,true);
 assert.equal(rejected.context.status,'session_migration_required');
 assert.equal(JSON.parse(fs.readFileSync(path.join(parent,folder,'T0.json'),'utf8')).sequence,1);
 await perform(migration);
 assert.deepEqual(fs.readdirSync(parent),[folder]);
 const checkpoint=path.join(parent,folder,'T0.json'),priorBytes=fs.readFileSync(checkpoint,'utf8');
 const transfer={...migration,activation:'next-observed-binding',
   prior_identity:'sha256:'+createHash('sha256').update(priorBytes).digest('hex')};
 const nextWriter={...f.registration,session_profile:'dated',session_migration_verified:true,session_writer:'next-adapter'};
 const change=()=>f.controller.compose(nextWriter,{event:'session_migrate',chat:'chat',migration:transfer},undefined,true);
 assert.equal(change().context.layout_migration,'verified');
 assert.equal(change().context.layout_migration,'verified');
 assert.equal(JSON.parse(fs.readFileSync(checkpoint,'utf8')).layout_writer,'next-adapter');
 const inactive=await f.call('enforcement',{native:'Prompt',event:'prompt',chat:'chat',turn_ref:'new-turn',submission_ref:'input'});
 assert.match(JSON.parse(inactive.stdout).context,/Verify session layout activation/);
 assert.equal(JSON.parse(fs.readFileSync(checkpoint,'utf8')).sequence,1);
});

function lifecycleFixture(t){
 const response={stdout:'{"context":{{context}}}',stderr:'',exit_code:0,context_delivery:inline};
 const terminal={stdout:'{}',stderr:'',exit_code:0,context_delivery:{mode:'none',basis:'Observed context-free end.'}};
 const f=fixture(t,{manifest:{session_lifecycle_basis:'Observed current input, turn and session boundaries.',
   context_continuity_basis:'Observed generation and recipient.',
   supported_commands:{session_open:{Open:response},prompt:{Prompt:response},turn_stop:{Stop:terminal},
     session_end:{End:terminal},operation_completion:{Finished:response},continuity_delivery:{Choice:response},notice_delivery:{Notice:response}}},
   decoder:'const {native,...event}=raw;return {native_event:native,event};'});
 const call=(native,event,fields={})=>f.call('enforcement',{native,event,chat:'chat',...fields});
 const opening=fields=>call('Open','session_open',{context_generation:'generation-a',...fields});
 const prompt=(n,fields)=>call('Prompt','prompt',{turn_ref:'turn-a',submission_ref:'input-'+n,context_generation:'generation-a',...fields});
 const folder=()=>{const sessions=path.join(f.root,'sessions');return path.join(sessions,fs.readdirSync(sessions)[0]);};
 const state=()=>JSON.parse(fs.readFileSync(path.join(folder(),'T0.json'),'utf8'));
 const responses=()=>fs.readdirSync(path.join(f.root,'context','chat')).filter(name=>/^r-.*\.json$/.test(name)).length;
 const direct=async(event,fields)=>JSON.parse((await f.call(event,{event,chat:'chat',...fields})).stdout).context;
 return {call,opening,prompt,folder,state,responses,direct};
}

observe(48,'ended turns and sessions dominate replay and require an independently attributed resumption',async t=>{
 const f=lifecycleFixture(t);
 await f.prompt(1);
 const before=f.responses();
 assert.deepEqual(JSON.parse((await f.call('Stop','turn_stop',{turn:1,origin:'user'})).stdout),{});
 assert.match(JSON.parse((await f.prompt(1)).stdout).context,/TURN ENDED/);
 assert.equal(f.responses(),before);
 assert.deepEqual(JSON.parse((await f.call('End','session_end',{end_ref:'end'})).stdout),{});
 assert.match(JSON.parse((await f.prompt(2,{turn_ref:'turn-b'})).stdout).context,/TURN ENDED/);
 assert.equal(f.state().sequence,1);
 assert.equal(f.state().session_ended,true);
 await f.opening({resumption:{end_ref:'unrelated',observation_ref:'resume'}});
 assert.equal(f.state().session_ended,true);
 await f.opening({resumption:{end_ref:'end',observation_ref:'resume'}});
 await f.call('End','session_end',{end_ref:'end'});
 assert.equal(f.state().session_ended,false);
 await f.prompt(2,{turn_ref:'turn-b'});
 assert.equal(f.state().sequence,2);
});

observe(49,'opening, checkpoint failures and pending response recovery do not multiply accepted transitions',async t=>{
 const f=lifecycleFixture(t);
 await f.opening();
 const first=f.responses(),opening=f.state().context_refresh.response_id;
 await f.opening();
 assert.equal(f.responses(),first);
 assert.equal(f.state().context_refresh.response_id,opening);
 const turn=path.join(f.folder(),'T1.json');
 fs.mkdirSync(turn);
 assert.match(JSON.parse((await f.prompt(1)).stdout).context,/Verify the owned turn checkpoint/);
 assert.equal(f.state().sequence,0);
 assert.equal(f.responses(),first);
 fs.rmdirSync(turn);
 const rename=fs.renameSync;
 fs.renameSync=(source,destination)=>{
   if(destination===turn&&JSON.parse(fs.readFileSync(source,'utf8')).type==='oop_controller_response')
     throw Object.assign(Error('fixture delivery write unavailable'),{code:'EACCES'});
   return rename(source,destination);
 };
 try {await f.prompt(1);} finally {fs.renameSync=rename;}
 assert.equal(f.responses(),first+1);
 assert.equal(f.state().sequence,1);
 assert.equal(f.state().current_turn.pending,true);
 const retried=await f.prompt(1);
 assert.match(JSON.parse(retried.stdout).context,/T1\/R1/);
 assert.equal(f.responses(),first+1);
 assert.equal(f.state().current_turn.pending,undefined);
 assert.equal(f.state().exchanges,1);
 const writes=[];
 const fullCount=f.responses(),started=performance.now();
 let deliveredBytes=0;
 fs.renameSync=(source,destination)=>{
   if(destination.startsWith(path.dirname(path.dirname(f.folder()))))writes.push(path.basename(destination));
   return rename(source,destination);
 };
 try{
   const replay=await f.prompt(1);
   const routine=await f.call('Finished','operation_completion',{context_generation:'generation-a'});
   assert.ok([replay,routine].every(result=>Buffer.byteLength(result.stdout)<=budgets.scenarios.native_instruction.max_bytes));
   deliveredBytes=Buffer.byteLength(replay.stdout)+Buffer.byteLength(routine.stdout);
 }finally{fs.renameSync=rename;}
 assert.deepEqual(writes,[]);
 assert.equal(f.responses(),fullCount);
 t.diagnostic('replay and routine fixture '+JSON.stringify({invocations:2,checkpoint_writes:writes.length,
   new_responses:f.responses()-fullCount,delivered_bytes:deliveredBytes,elapsed_ms:Math.round(performance.now()-started)}));
});

observe(50,'unacquired review survives steering and changed input payload under one identity conflicts',async t=>{
 const f=lifecycleFixture(t),identity='sha256:'+'1'.repeat(64);
 for(let i=1;i<=5;i++)await f.prompt(i,{input_identity:identity});
 const view=JSON.parse(fs.readFileSync(path.join(f.folder(),'T1.json'),'utf8'));
 assert.equal(view.delivery.reason,'required_refresh_pending');
 assert.equal(view.delivery.review,'complete_current_context');
 assert.equal(view.delivery.review_target,f.state().context_refresh.response_id);
 const before=f.responses();
 assert.match(JSON.parse((await f.prompt(5,{input_identity:'sha256:'+'2'.repeat(64)})).stdout).context,/Verify the attributable turn and submission/);
 assert.equal(f.responses(),before);
 assert.equal(f.state().exchanges,5);
});

observe(51,'cancellation and replacement affect only the linked request lifecycle',async t=>{
 const f=lifecycleFixture(t);
 await f.prompt(1);
 const record=(subject,relation,fields={})=>f.direct('record',{request_id:'record-'+f.state().version,subject,turn:1,
   expected_version:f.state().version,state:'inquiry',level:'G0',related_ticket:false,facets:['information'],relation,...fields});
 assert.equal((await record('first','independent',{act_ref:'act-one'})).status,'record_accepted');
 assert.equal((await record('other','independent',{act_ref:'act-two'})).status,'record_accepted');
 assert.equal((await record('first','cancellation',{act_ref:'act-three'})).receipt.disposition,'accepted');
 assert.equal(f.state().subjects.find(row=>row.subject==='first').disposition,'cancelled');
 assert.equal((await f.direct('assertions',{turn:1,expected_version:f.state().version,subject:'first',phase:'prepare',
   requirements:['required'],definitions:[{id:'one',requirement:'required',expected:'Show the result.',scope:'Current answer.',
     evidence:'Read the response.',failure:'Result is absent.'}]})).assertion_result.disposition,'stale');
 assert.equal((await record('new','replacement',{replaces:'other',act_ref:'act-four'})).status,'record_accepted');
 assert.equal(f.state().subjects.find(row=>row.subject==='other').replaced_by,'new');
 assert.equal((await record('other','continuation')).status,'stale_or_invalid_transition');
});

observe(52,'escalation absorbs only the covered prior warning and message observations stay separate',async t=>{
 const f=lifecycleFixture(t);
 await f.prompt(1);
 const budget=(scope_ref,observation_ref,materiality,remaining_percent)=>f.call('Finished','operation_completion',{budget:{
   basis:'active_session_budget',cause_ref:'capacity',scope_ref,observation_ref,materiality,remaining_percent}});
 await budget('context','warning','warning',14);
 await budget('credit','another','warning',13);
 await budget('context','escalation','escalated',4);
 const current=await f.direct('snapshot'),escalated=current.continuity_obligations.find(item=>item.scope_ref==='context');
 assert.equal(current.continuity_obligations.length,2);
 assert.ok(escalated.supersedes);
 const delivery=(phase,fields)=>f.call('Choice','continuity_delivery',{turn:1,delivery:{obligation:escalated.id,
   phase,at:Date.now(),receipt:phase+'-receipt',...fields}});
 await delivery('warning',{});
 await delivery('decision_requested',{question:'continue',channel:'in_turn',route_ref:'isuir',request_ref:'input-1'});
 await delivery('decision',{question:'continue',choice:'stay',input_ref:'answer'});
 assert.deepEqual((await f.direct('snapshot')).continuity_obligations.map(item=>item.scope_ref),['credit']);
 const record=await f.direct('record',{request_id:'record',subject:'subject',expected_version:1,turn:1,
   state:'inquiry',level:'G0',related_ticket:false,facets:['information'],relation:'independent'});
 const notice=record.notice_obligations.find(item=>item.kind==='classification');
 const observation=(phase,language)=>f.call('Notice','notice_delivery',{turn:1,notice:{id:notice.id,phase,
   receipt:phase+'-receipt',message_ref:'message',recipient:'user',channel:'visible',at:Date.now(),language}});
 await observation('generated','it');
 await observation('accepted','it');
 await observation('presented','en');
 let receipts=(await f.direct('snapshot')).notice_receipts;
 assert.equal(receipts.find(item=>item.id===notice.id).observations.presented,undefined);
 await observation('presented','it');
 receipts=(await f.direct('snapshot')).notice_receipts;
 assert.equal(receipts.find(item=>item.id===notice.id).observations.presented.language,'it');
});

observe(45,'dated sessions store one replay ledger and reuse exact pending context on equivalent callbacks',async t=>{
 const visible={stdout:'{"context":{{context}}}',stderr:'',exit_code:0,context_delivery:inline};
 const f=fixture(t,{manifest:{session_lifecycle_basis:'Observed turn and input references.',
   context_continuity_basis:'The fixture observes the same receiver generation.',
   supported_commands:{session_open:{Open:visible},prompt:{Prompt:visible},operation_entry:{Before:visible}}},
   decoder:'const {native,...event}=raw;return {native_event:native,event};'});
 fs.writeFileSync(path.join(f.root,'oop-context-registration.json'),JSON.stringify({...f.registration,recap_threshold:1000}));
 const submit=input=>f.call('enforcement',{event:'prompt',native:'Prompt',chat:'chat',turn_ref:'turn-a',
   submission_ref:'input-'+input,context_generation:'generation-a'});
 for(let i=1;i<=21;i++)await submit(i);
 const sessions=path.join(f.root,'sessions');
 const turnFolder=path.join(sessions,fs.readdirSync(sessions)[0]);
 const replayFolder=path.join(f.root,'context','chat');
 const files=()=>fs.readdirSync(replayFolder).filter(name=>name.startsWith('r-')&&name.endsWith('.json')).sort();
 const count=files().length;
 assert.equal(count,21);
 assert.deepEqual(fs.readdirSync(turnFolder).sort(),['T0.json','T1.json']);
 assert.deepEqual(fs.readdirSync(replayFolder).filter(name=>/^(?:s-|submission-replay)/.test(name)),['submission-replay.json']);
 const checkpoint=path.join(turnFolder,'T0.json');
 const before=fs.readFileSync(checkpoint,'utf8');
 const callback={native:'Before',event:'operation_entry',chat:'chat',context_generation:'generation-a'};
 for(let i=0;i<4;i++)await f.call('enforcement',callback);
 await submit(1);
 assert.equal(files().length,count);
 assert.equal(fs.readFileSync(checkpoint,'utf8'),before);
 assert.equal(JSON.parse(before).context_refresh.acquired??false,false);
});

observe(44,'assertions require attributable coverage and stale evaluations cannot close a revised turn',async t=>{
 const f=fixture(t);
 const opened=JSON.parse((await f.call('prompt',{event:'prompt',chat:'chat'})).stdout).context;
 const {example}=opened.procedure.submission;
 const classified=JSON.parse((await f.call('record',{...example,state:'inquiry'})).stdout).context;
 assert.equal(classified.status,'record_accepted');
 const base={event:'assertions',chat:'chat',turn:classified.turn,expected_version:classified.version,subject:example.subject};
 const definition={id:'check',requirement:'visible-outcome',expected:'Show the requested result.',scope:'Current answer.',
   evidence:'Read back the delivered result.',failure:'Required result absent.'};
 const submit=async input=>{
   const run=await f.call('assertions',{...base,...input});
   return {code:run.exitCode,context:JSON.parse(run.stdout).context};
 };
 assert.equal((await submit({phase:'prepare',requirements:['uncovered'],definitions:[definition]})).code,1);
 const prepared=(await submit({phase:'prepare',requirements:[definition.requirement],definitions:[definition]})).context.assertion_result;
 assert.equal(prepared.disposition,'prepared');
 const evaluation={phase:'evaluate',basis:prepared.identity,evaluations:[{id:'check',outcome:'violated',evidence:['result'],reason:'The result is missing.'}]};
 assert.equal((await submit(evaluation)).context.assertion_result.disposition,'correct_or_replan');
 evaluation.evaluations[0]={id:'check',outcome:'satisfied',evidence:['readback'],reason:'Observed the requested result.'};
 assert.equal((await submit(evaluation)).context.assertion_result.disposition,'eligible_to_propose_completion');
 await f.call('prompt',{event:'prompt',chat:'chat'});
 assert.equal((await submit(evaluation)).context.assertion_result.disposition,'stale');
});

observe(46,'steering retains revalidated assertion evidence and rejects changed resources',async t=>{
 const f=fixture(t,{manifest:{session_lifecycle_basis:'Observed turn and input references.'},
   decoder:'const {native,...event}=raw;return {native_event:native,event};'});
 const submit=input=>f.call('enforcement',{event:'prompt',native:'Prompt',chat:'chat',turn_ref:'turn-a',submission_ref:input});
 const direct=async(command,fields)=>JSON.parse((await f.call(command,{event:command,chat:'chat',...fields})).stdout).context;
 const classify=(request_id,expected_version,relation)=>direct('record',{request_id,subject:'subject',turn:1,expected_version,
   relation,state:'inquiry',level:'G0',related_ticket:false,facets:['information']});
 const assertion=(expected_version,fields)=>direct('assertions',{turn:1,expected_version,subject:'subject',...fields});
 const definition={id:'check',requirement:'visible-outcome',expected:'Show the requested result.',scope:'Current answer.',
   evidence:'Read back the delivered result.',failure:'Required result absent.'};
 const prepare={phase:'prepare',requirements:[definition.requirement],definitions:[definition]};
 const output=path.join(f.project,'operations','result.txt'),bytes='Observed result.';
 fs.writeFileSync(output,bytes);
 const evaluation={id:'check',outcome:'satisfied',evidence:['readback'],reason:'The observed result still satisfies the clarified requirement.',
   resources:[{ref:'result.txt',identity:'sha256:'+createHash('sha256').update(bytes).digest('hex')}]};
 await submit('first');
 const classified=await classify('classify-1',1,'independent');
 assert.equal(classified.status,'record_accepted');
 assert.equal(classified.notice_requirement.kind,'classification');
 assert.equal(classified.notice_requirement.facts.level,'G0');
 const first=(await assertion(2,prepare)).assertion_result.identity;
 assert.equal((await assertion(2,{phase:'evaluate',basis:first,evaluations:[evaluation]})).assertion_result.disposition,'eligible_to_propose_completion');
 await submit('steer');
 assert.equal((await assertion(3,prepare)).assertion_result.disposition,'stale');
 assert.equal((await classify('classify-2',3,'clarification')).status,'record_accepted');
 const revised=(await assertion(4,prepare)).assertion_result.identity;
 const reuse={phase:'evaluate',basis:revised,evaluations:[{...evaluation,reuse:true}]};
 assert.equal((await assertion(4,reuse)).assertion_result.disposition,'eligible_to_propose_completion');
 fs.writeFileSync(output,'Changed result.');
 assert.equal((await assertion(4,reuse)).assertion_result.disposition,'evidence_required');
});
observe(32,'an attributable continuity reserve carries the trigger and portable handoff route independently of R27',async t=>{
 const f=fixture(t,{decoder:"return {native_event:raw.native,event:{event:raw.event,chat:raw.chat,budget:raw.budget}};"});
 const prompt=budget=>f.native({native:'Prompt',event:'prompt',chat:'chat',budget});
 const measured={basis:'active_session_budget',observation_ref:'remaining-session'};
 assert.equal((await prompt({...measured,remaining_percent:16})).response.context.continuity.due,false);
 const due=await prompt({...measured,remaining_percent:15});
 assert.match(due.text,/warn the user now/);
 assert.equal(due.response.context.continuity.threshold,15);
 assert.equal(due.response.context.recap,undefined);
 assert.ok(due.response.context.current.modules.some(module=>module.id==='handoff'));
 const qualitative=await prompt({basis:'imminent_exhaustion',signal:'runtime_warning',observation_ref:'budget-warning'});
 assert.equal(qualitative.response.context.continuity.remaining_percent,null);
 assert.equal(qualitative.response.context.continuity.due,true);
 const invalid=await prompt({basis:'account_quota',remaining_percent:2,observation_ref:'unscoped'});
 assert.equal(invalid.response.status,'invalid_event');
 assert.equal(invalid.response.context.continuity,undefined);
});
observe(33,'current diagnostics and both exact mandatory components are in the immutable response',async t=>{
 const f=fixture(t);
 const bad=path.join(f.project,'.priv','common','workspace-instructions.json');
 fs.writeFileSync(bad,'{invalid');
 fs.writeFileSync(path.join(f.root,'oop-context-registration.json'),JSON.stringify({...f.registration,instruction_sources:{organization:null,workspace:bad}}));
 const {response,locator}=await f.native({native:'Prompt',event:'prompt',chat:'chat'});
 const raw=JSON.parse(fs.readFileSync(locator,'utf8'));
 assert.ok(response.context.session_errors.some(item=>item.response_id===response.response_id));
 assert.deepEqual(response.context.instructions.notices,[{code:'instructions_layer_unavailable',layer:'workspace',state:'inaccessible'}]);
 for(const binding of [response.context.delivery_policy.mandatory_oop,response.context.delivery_policy.mandatory_knowledge])
  assert.equal(raw.recovery.components[binding.component].identity,binding.content_identity);
});
observe(34,'attributed operation checkpoints return a publication disposition without effect permission',async t=>{
 const mapping={stdout:'{"context":{{context}}}',stderr:'',exit_code:0,context_delivery:inline};
 const f=fixture(t,{manifest:{supported_commands:{session_open:{Open:mapping},prompt:{Prompt:mapping},operation_completion:{Completed:mapping}}},
  decoder:"return {native_event:raw.native,event:{event:raw.event,chat:raw.chat,publication:raw.publication}};"});
 await f.native({native:'Prompt',event:'prompt',chat:'chat'});
 const decide=publication=>f.native({native:'Completed',event:'operation_completion',chat:'chat',publication});
 const progress={ticket_id:'TKT-0001',reference:'tickets/TKT-0001',kind:'progress',destination:'operations',expected_revision:'current',
  observation_verified:true,authority_verified:true,checkpoint:'verified-result',change_identity:'change',material_result:true};
 const due=await decide(progress);
 assert.equal(due.response.context.publication.disposition,'publish_now');
 assert.equal(due.response.context.publication.effect_permission,'not_granted');
 assert.equal((await decide({...progress,authority_verified:false})).response.context.publication.disposition,'blocked');
 assert.equal((await decide({...progress,kind:'draft',material_result:false,deferral_reason:'coherent-checkpoint'})).response.context.publication.disposition,'defer_to_defined_checkpoint');
 assert.equal((await decide({...progress,kind:'unchanged'})).response.context.publication.disposition,'no_change');
});
observe(1,'root-first command is mandatory and direct calls bind both root components',async t=>{
 const f=fixture(t);for(const args of [[],[f.root],[f.root,'snapshot','extra'],['context','--registration'],[f.root,'errors-read'],[f.root,'errors-ack']])assert.equal((await f.runtime.execute(args,'{}')).exitCode,1);
 assert.equal((await f.call('prompt',{event:'prompt',chat:'chat'})).exitCode,0);
});
observe(2,'missing registration or adapter fails even a direct snapshot without an error journal',async t=>{
 for(const file of ['oop-context-registration.json','oop-runtime-adapter.js']){const f=fixture(t);fs.unlinkSync(path.join(f.root,file));const r=await f.call('snapshot',{event:'snapshot',chat:'chat'});
  assert.equal(r.exitCode,1);assert.ok(['registration_missing','adapter_missing'].includes(JSON.parse(r.stdout).context.diagnostic.code));assert.equal(fs.existsSync(path.join(f.root,'oop-enforce-errors.jsonl')),false);}
});
observe(3,'native failures are stored in the response file without exception text or raw input',async t=>{
 const f=fixture(t,{decoder:"throw Error('credential-secret');"});const r=await f.call('enforcement',{native:'Prompt',event:'prompt',chat:'chat',secret:'raw-secret'});
 assert.deepEqual(r,{stdout:'',stderr:'',exitCode:0});const unbound=path.join(f.root,'context','unbound'),[name]=fs.readdirSync(unbound).filter(n=>n.startsWith('r-')),locator=path.join(unbound,name);
 const response=f.controller.resolveResponse(JSON.parse(fs.readFileSync(locator,'utf8')),path.dirname(locator));
 assert.equal(response.status,'context_unavailable');assert.equal(response.context.diagnostic.code,'adapter_execution_failed');{const stored=fs.readFileSync(locator,'utf8');assert.ok(!stored.includes('credential-secret')&&!stored.includes('raw-secret'));}
 const direct=await f.runtime.execute([f.root,'snapshot'],'not-json');assert.equal(direct.exitCode,1);assert.equal(JSON.parse(direct.stdout).context.diagnostic.code,'input_invalid');
 assert.equal(fs.existsSync(path.join(f.root,'oop-enforce-errors.jsonl')),false);
});
observe(4,'literal grouped selectors choose actual events and deliver only the reading instruction',async t=>{
 const f=fixture(t);for(const native of ['Open','Resume']){const n=await f.native({native,event:'session_open',chat:'chat'});assert.equal(n.r.exitCode,0);assert.match(n.text,instruction);
  assert.ok(n.response.context.instructions.common.oop.length);assert.equal(n.response.event,'session_open');}
 const bad=await f.call('enforcement',{native:'Open|Resume',event:'session_open',chat:'chat'});assert.deepEqual(bad,{stdout:'',stderr:'',exitCode:0});
 const unbound=path.join(f.root,'context','unbound'),stored=fs.readdirSync(unbound).filter(n=>n.startsWith('r-')).map(name=>f.controller.resolveResponse(JSON.parse(fs.readFileSync(path.join(unbound,name),'utf8')),unbound));
 assert.deepEqual(stored.map(r=>r.context.diagnostic.code),['native_event_invalid']);
});
observe(27,'native decoding loads and validates the adapter in one isolated worker',async t=>{
 const worker=process.getBuiltinModule('node:child_process');
 const spawnAdapter=worker.spawnSync;
 let launches=0;
 worker.spawnSync=(...args)=>{launches++;return spawnAdapter(...args);};
 let fixtureRuntime;
 try{fixtureRuntime=fixture(t);}finally{worker.spawnSync=spawnAdapter;}
 const output=await fixtureRuntime.native({native:'Prompt',event:'prompt',chat:'chat'});
 assert.equal(output.response?.status,'available');
 assert.equal(launches,1);
});
observe(5,'typed required and optional placeholders are single-pass and escaped',t=>{
 const f=fixture(t),m={placeholders:{context:{source:'additionalContext',type:'string',required:true,encoding:'json'},optional:{source:'response.missing',type:'string',required:false,encoding:'text',absent:'default'}}};
 const spec={stdout:'{{context}}',stderr:'',exit_code:0,context_delivery:inline};
 const output=f.runtime.render({...spec,stdout:'{{context}} {{optional}} {{{{literal}}}}'},m,{additionalContext:'{{optional}}\n"',response:{}});
 assert.equal(output.stdout,JSON.stringify('{{optional}}\n"')+' default {{literal}}');
 assert.throws(()=>f.runtime.render(spec,m,{response:{}}),/placeholder_invalid/);
 assert.throws(()=>f.runtime.render(spec,m,{additionalContext:4,response:{}}),/placeholder_invalid/);
});
observe(6,'rejected records name every failing field without echoing free text',async t=>{
 const f=fixture(t),prompt=JSON.parse((await f.call('prompt',{event:'prompt',chat:'chat'})).stdout).context;
 const example=prompt.procedure.submission.example;
 const r=await f.call('record',{...example,request_id:'bad id',related_ticket:'false',level:'g1'});assert.equal(r.exitCode,1);
 const items=JSON.parse(r.stdout).context.diagnostic.items;
 assert.deepEqual(items.map(i=>i.field).sort(),['level','related_ticket','request_id']);
 assert.deepEqual(items.find(i=>i.field==='related_ticket'),{field:'related_ticket',rule:'type',expected:'boolean',received:'string'});
 assert.equal(items.find(i=>i.field==='request_id').received,'string(length 6)');assert.equal(items.find(i=>i.field==='level').received,'string(length 2)');
 assert.ok(!r.stdout.includes('bad id'));
 const accepted=await f.call('record',example);assert.equal(accepted.exitCode,0);assert.equal(JSON.parse(accepted.stdout).context.status,'record_accepted');
});
observe(7,'stale or unreachable transitions return current turn, version and allowed states',async t=>{
 const f=fixture(t),prompt=JSON.parse((await f.call('prompt',{event:'prompt',chat:'chat'})).stdout).context,example=prompt.procedure.submission.example;
 const intake=JSON.parse((await f.call('record',{...example,state:'intake'})).stdout).context.diagnostic;
 assert.deepEqual(intake.items,[{field:'state',rule:'reachable_state',expected:['inquiry','planning','recovery'],received:'intake'}]);
 assert.deepEqual(intake.current,{turn:prompt.turn,version:prompt.version,subject_state:null,allowed_states:['inquiry','planning','recovery']});
 const first=JSON.parse((await f.call('record',{...example,request_id:'r-2',state:'planning'})).stdout).context.receipt;
 const stale=JSON.parse((await f.call('record',{...example,request_id:'r-3',state:'execution'})).stdout).context.diagnostic;
 assert.deepEqual(stale.items,[{field:'expected_version',rule:'current_version',expected:first.version,received:example.expected_version}]);
 assert.equal(stale.current.subject_state,'planning');assert.ok(stale.current.allowed_states.includes('execution'));
 assert.equal(JSON.parse((await f.call('record',{...example,request_id:'r-4',state:'execution',expected_version:first.version})).stdout).context.status,'record_accepted');
});
observe(8,'response files are immutable, line-bounded and indexed in the session file',async t=>{
 const f=fixture(t),one=await f.native({native:'Prompt',event:'prompt',chat:'chat'}),bytes=fs.readFileSync(one.locator);
 const two=await f.native({native:'Prompt',event:'prompt',chat:'chat'});
 assert.notEqual(one.locator,two.locator);assert.deepEqual(fs.readFileSync(one.locator),bytes);
 assert.equal(two.response.context.current.turn,one.response.context.current.turn+1);
 for(const file of [one.locator,two.locator])assert.ok(fs.readFileSync(file,'utf8').split('\n').every(line=>Buffer.byteLength(line)<=4096));
 const index=f.session('chat').responses;assert.deepEqual(index.map(i=>i.locator),[one.locator,two.locator]);assert.equal(index[1].turn,two.response.context.current.turn);
 assert.equal(path.dirname(one.locator),path.join(f.root,'context','chat'));
});
observe(9,'an observed error journal is retired once its lock is absent and disclosed once',async t=>{
 const f=fixture(t),journal=path.join(f.root,'oop-enforce-errors.jsonl'),lock=path.join(f.root,'oop-enforce-errors.lock');
 fs.writeFileSync(journal,'{"uid":"a","read":false}\n{"uid":"b","read":false}\n{"uid":"c","read":true}\n');fs.writeFileSync(lock,'unverified owner');
 await f.native({native:'Prompt',event:'prompt',chat:'chat'});assert.equal(fs.existsSync(journal),true);assert.equal(fs.readFileSync(lock,'utf8'),'unverified owner');
 fs.unlinkSync(lock);await f.native({native:'Prompt',event:'prompt',chat:'chat'});assert.equal(fs.existsSync(journal),false);
 const errors=JSON.parse((await f.call('snapshot',{event:'snapshot',chat:'chat'})).stdout).context.session_errors;
 assert.equal(errors.filter(e=>e.code==='legacy_journal_retired').length,1);assert.match(errors.at(-1).message,/2 unread entries were discarded/);
});
observe(10,'unknown event has no invented event-specific response and empty contexts cannot pass',async t=>{
 const f=fixture(t),n=await f.call('enforcement',{native:'Other',event:'prompt',chat:'chat'});assert.deepEqual(n,{stdout:'',stderr:'',exitCode:0});
 assert.equal(f.session('chat').errors.at(-1).code,'native_event_invalid');
 assert.throws(()=>f.runtime.validateManifest({...f.manifest,supported_commands:{...f.manifest.supported_commands,prompt:{Prompt:{stdout:'',stderr:'',exit_code:0}}}}),/manifest_invalid/);
});
observe(11,'peer installations keep separate session stores',async t=>{
 const one=fixture(t),two=fixture(t),a=await one.native({native:'Prompt',event:'prompt',chat:'chat'}),b=await two.native({native:'Prompt',event:'prompt',chat:'chat'});
 assert.ok(a.locator.startsWith(one.root));assert.ok(b.locator.startsWith(two.root));assert.equal(one.session('chat').responses.length,1);assert.equal(two.session('chat').responses.length,1);
});
observe(12,'independent processes each receive a distinct existing response file',async t=>{
 const f=fixture(t);const outputs=await Promise.all(Array.from({length:6},()=>new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,['dist/oop-enforce.js',f.root,'enforcement'],{stdio:['pipe','pipe','pipe'],windowsHide:true});let out='';child.on('error',reject);child.stdout.on('data',d=>out+=d);child.stderr.resume();
  child.on('close',code=>resolve({code,out}));child.stdin.end(JSON.stringify({native:'Prompt',event:'prompt',chat:'chat'}));
 })));assert.ok(outputs.every(o=>o.code===0));
 const locators=outputs.map(o=>JSON.parse(nativeLocator(JSON.parse(o.out).context)[1]));assert.equal(new Set(locators).size,6);
 assert.ok(locators.every(file=>fs.existsSync(file)),JSON.stringify(locators));
});
observe(28,'history lock access failure preserves the response and reconciles its diagnostic exactly once',async t=>{
 const f=fixture(t),input={event:'prompt',chat:'chat'};
 const result=f.controller.compose(f.registration,input);
 const open=fs.openSync,lock=path.join(f.root,'context','history.lock');
 let delivery;
 try {
  fs.openSync=(file,...args)=>{
   if(file===lock)throw Object.assign(Error('fixture access failure'),{code:'EPERM'});
   return open(file,...args);
  };
  delivery=f.controller.deliver(f.root,'chat',result,input.event);
 } finally { fs.openSync=open; }
 assert.equal(delivery.delivery.reason,'history_state_unverified');
 assert.equal(delivery.retention.pending,true);
 const bytes=fs.readFileSync(delivery.locator),record=JSON.parse(bytes);
 const marker=delivery.locator.replace(/\.json$/,'.deferred.pending-index');
 assert.equal(JSON.parse(fs.readFileSync(marker)).errors.at(-1).response_id,record.response_id);
 // The deferred marker is enough even if another operation already removed the ordinary marker.
 fs.unlinkSync(delivery.locator.replace(/\.json$/,'.pending-index'));
 const acquired=await f.call('acquire',{event:'acquire',chat:'chat',response_id:record.response_id,transaction:'history-retry',offset:0,depth:0});
 assert.equal(acquired.exitCode,0,acquired.stdout);
 assert.deepEqual(fs.readFileSync(delivery.locator),bytes);
 assert.equal(fs.existsSync(marker),false);
 const session=f.session('chat');
 assert.equal(session.responses.filter(r=>r.response_id===record.response_id).length,1);
 assert.equal(session.errors.filter(e=>e.response_id===record.response_id&&e.code==='local_coordination_unavailable').length,1);
});
observe(29,'a denied session replacement or late cleanup still delivers persisted native context',async t=>{
 const f=fixture(t),prior=await f.native({native:'Prompt',event:'prompt',chat:'chat'});
 const rename=fs.renameSync,unlink=fs.unlinkSync;
 const sessionFile=path.join(f.root,'context','chat.json'),prompt={native:'Prompt',event:'prompt',chat:'chat'};
 let count=0,target;
 try {
  fs.renameSync=(source,destination)=>{
   if(destination===sessionFile&&++count===2)throw Object.assign(Error('fixture sharing failure'),{code:'EPERM'});
   return rename(source,destination);
  };
  target=await f.native(prompt);
 } finally { fs.renameSync=rename; }
 assert.equal(count,2);
 assert.notEqual(target.locator,prior.locator);
 assert.match(target.text,/^OOP — CONTEXT DEFERRED/);
 assert.equal(target.response.context.current.turn,2);
 let cleanupFailed=false,after;
 try {
  fs.unlinkSync=file=>{
   if(!cleanupFailed&&/\.pending-index$/.test(file)){cleanupFailed=true;throw Object.assign(Error('fixture cleanup failure'),{code:'EACCES'});}
   return unlink(file);
  };
  after=await f.native(prompt);
 } finally { fs.unlinkSync=unlink; }
 assert.equal(cleanupFailed,true);
 assert.match(after.text,/history_state_unverified/);
 const current=await f.native(prompt);
 assert.ok(current.response);
 const session=f.session('chat');
 for(const {response} of [target,after]){
  assert.equal(session.errors.filter(e=>e.response_id===response.response_id&&e.code==='local_coordination_unavailable').length,1);
  assert.ok(session.responses.filter(r=>r.response_id===response.response_id).length<=1);
 }
});
observe(30,'a response write failure cannot create a deferred history diagnostic or a saved response',t=>{
 const f=fixture(t),input={event:'prompt',chat:'chat'},result=f.controller.compose(f.registration,input);
 const rename=fs.renameSync;
 try {
  fs.renameSync=(source,destination)=>{
   if(/r-[a-z0-9]+-[a-f0-9-]{8}\.json$/.test(destination))throw Object.assign(Error('fixture write failure'),{code:'EPERM'});
   return rename(source,destination);
  };
  assert.throws(()=>f.controller.deliver(f.root,'chat',result,input.event),error=>error.code==='EPERM'&&!fs.existsSync(error.locator));
 } finally { fs.renameSync=rename; }
 const markers=fs.readdirSync(path.join(f.root,'context','chat'));
 assert.equal(markers.some(name=>name.endsWith('.deferred.pending-index')),false);
 assert.equal(markers.some(name=>name.startsWith('r-')&&name.endsWith('.json')),false);
});
observe(13,'native context reconstructs complete mandatory procedures, tool guidance and module routing',async t=>{
 const f=fixture(t),guide={format:1,tool_type:'runtime',workspace_ref:f.project,source_ref:'fixture://documented-integration',applicability:'Owned integration',instructions:['Use the documented native consent route.'],authorizations:[]};
 fs.writeFileSync(path.join(path.dirname(f.root),'tool_dedicated_instructions.json'),JSON.stringify(guide));
 const delivered=await f.native({native:'Prompt',event:'prompt',chat:'chat'}),out=delivered.response.context;
 assert.equal(out.instructions.common.oop.join(' '),runtimeOperationalRules());assert.deepEqual(out.tool_instructions.instructions,guide.instructions);assert.ok(out.routing.index.entries.length);
 assert.ok(!delivered.text.includes('sha256:'));assert.equal(delivered.response.definitions,undefined);
 assert.equal(fs.existsSync(path.join(f.project,'.priv','common','runtime-instructions.rendered.md')),false);
});
observe(14,'snapshot exposes session errors without creating a turn or claiming correction',async t=>{
 const f=fixture(t),prompt=JSON.parse((await f.call('prompt',{event:'prompt',chat:'chat'})).stdout).context;await f.call('enforcement',{native:'Other',event:'prompt',chat:'chat'});
 const snapshot=JSON.parse((await f.call('snapshot',{event:'snapshot',chat:'chat'})).stdout).context;assert.equal(snapshot.turn,prompt.turn);assert.equal(snapshot.version,prompt.version);
 assert.equal(snapshot.session_errors.at(-1).code,'native_event_invalid');assert.match(snapshot.session_errors.at(-1).message,/Presentation is not resolution/);
});
observe(17,'contended history preserves the lock and still delivers a readable response',async t=>{
 const f=fixture(t);await f.native({native:'Prompt',event:'prompt',chat:'chat'});
 const lock=path.join(f.root,'context','history.lock');fs.writeFileSync(lock,'unverified owner',{flag:'wx'});
 const blocked=await f.native({native:'Prompt',event:'prompt',chat:'chat'});assert.equal(blocked.response.context.busy_phase,'history');
 assert.match(blocked.text,/history_state_busy \([a-f0-9]{16}\): Defer only work needing current state/);
 assert.doesNotMatch(blocked.text,/History indexing is busy|OOP — MANDATORY CONTEXT/);
 assert.match(blocked.response.context.busy_recovery,/correlated receipts before any bounded retry/);assert.equal(fs.readFileSync(lock,'utf8'),'unverified owner');
 fs.unlinkSync(lock);const recovered=await f.native({native:'Prompt',event:'prompt',chat:'chat'});assert.equal(recovered.response.context.busy_phase,undefined);
 assert.ok(f.session('chat').responses.some(entry=>entry.locator===recovered.locator));
});
observe(18,'unavailable response storage still delivers the instruction naming the limitation',async t=>{
 const f=fixture(t);fs.writeFileSync(path.join(f.root,'context'),'not a directory');const n=await f.native({native:'Prompt',event:'prompt',chat:'chat'});
 assert.equal(n.r.exitCode,0);assert.match(n.text,instruction);assert.match(n.locator,/response storage unavailable/);assert.equal(n.response,null);
});
observe(15,'pruning removes idle, oversize and unindexed old files but never the current or an active session',async t=>{
 const f=fixture(t),context=path.join(f.root,'context');fs.mkdirSync(context,{recursive:true});
 const old=Date.now()/1000-40*86400,recent=Date.now()/1000-3600;
 const write=(name,body,time)=>{const file=path.join(context,name);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,body);fs.utimesSync(file,time,time);return file;};
 const idle=write('idle.json','{}',old),active=write('active.json','{}',recent),oversize=write('big.json','x'.repeat(400*1024),Date.now()/1000-2*86400);
 const orphan=write('chat.json.123.tmp','x',old);
 await f.native({native:'Prompt',event:'prompt',chat:'chat'});const keep=await f.native({native:'Prompt',event:'prompt',chat:'chat'});
 const stray=write(path.join('chat','r-stray.json'),'{}',old);await f.native({native:'Prompt',event:'prompt',chat:'chat'});
 for(const file of [idle,oversize,orphan,stray])assert.equal(fs.existsSync(file),false,file);
 for(const file of [active,keep.locator])assert.equal(fs.existsSync(file),true,file);
 const retention=f.session('chat');assert.ok(retention.responses.length<=16);
});
observe(16,'manifest rejects overlapping events, duplicate keys, context omission and blocking exits',async t=>{
 const f=fixture(t),response={stdout:'{{context}}',stderr:'',exit_code:0,context_delivery:inline};
 for(const m of [{...f.manifest,supported_commands:{...f.manifest.supported_commands,prompt:{'A|B':response,B:response}}},{...f.manifest,placeholders:{context:{source:'response.__proto__.value',type:'string',required:true,encoding:'text'}}},{...f.manifest,supported_commands:{...f.manifest.supported_commands,prompt:{Prompt:{...response,exit_code:11}}}}])assert.throws(()=>f.runtime.validateManifest(m));
 const doubled=structuredClone(f.manifest);doubled.supported_commands.prompt.Prompt.stdout='{{context}}{{context}}';assert.throws(()=>f.runtime.validateManifest(doubled));
 const escaped=structuredClone(f.manifest);escaped.supported_commands.prompt.Prompt.stdout='{{{{context}}}}';assert.throws(()=>f.runtime.validateManifest(escaped));
 const file=path.join(f.root,'oop-runtime-adapter.js');fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace('"schema_version":1','"schema_version":1,"schema_version":1'));
 const bad=await f.call('prompt',{event:'prompt',chat:'chat'});assert.equal(bad.exitCode,1);assert.equal(JSON.parse(bad.stdout).context.diagnostic.code,'manifest_invalid');
});
observe(19,'preview variants emit a bounded preamble before the full unchanged context',async t=>{
 const preamble='If a preview has a reference, read the entire current context. If unavailable, report it and continue only independent work.';
 const visible_prefix_bytes=Buffer.byteLength(preamble+'\n');
 const delivery={mode:'preview',basis:'Fixture preview begins at the context boundary.',preamble,visible_prefix_bytes};
 const f=fixture(t,{delivery}),spec=f.manifest.supported_commands.prompt.Prompt;
 for(const payload of ['short "text"', 'é'.repeat(300)+' {{context}} END']){
  const result=f.runtime.render(spec,f.manifest,{additionalContext:payload,response:{additionalContext:payload}});
  assert.equal(result.exitCode,0);
  assert.equal(result.stderr,'');
  const decoded=JSON.parse(result.stdout).context;
  assert.equal(decoded,preamble+'\n'+payload);
  assert.equal(Buffer.from(decoded).subarray(0,visible_prefix_bytes).toString(),preamble+'\n');
 }
 for(const [native,event] of [['Open','session_open'],['Resume','session_open'],['Prompt','prompt']]){
  const result=await f.call('enforcement',{native,event,chat:'chat'});
  assert.equal(result.exitCode,0);
  const decoded=JSON.parse(result.stdout).context;
  assert.ok(decoded.startsWith(preamble+'\n'));assert.match(decoded.slice(preamble.length+1),instruction);
 }
 for(const context_delivery of [undefined,{...delivery,visible_prefix_bytes:visible_prefix_bytes-1},{...delivery,preamble:' '}]) {
  const manifest=structuredClone(f.manifest);
  manifest.supported_commands.prompt.Prompt.context_delivery=context_delivery;
  assert.throws(()=>f.runtime.validateManifest(manifest),/manifest_invalid/);
 }
 const unavailable={...spec,context_delivery:{mode:'unavailable',basis:'Fixture lacks authorized retrieval.'}};
 const manifest=structuredClone(f.manifest);
 manifest.supported_commands.prompt.Prompt=unavailable;
 assert.doesNotThrow(()=>f.runtime.validateManifest(manifest));
 assert.equal(JSON.parse(f.runtime.render(unavailable,manifest,{additionalContext:'complete handoff',response:{}}).stdout).context,'complete handoff');
});
// PROP-09: declared byte budgets for actual executions of the distributed controller.
const budgets=JSON.parse(fs.readFileSync('tools/fixtures/controller-budgets.json','utf8'));
function measure(t){
 const f=fixture(t),run=(command,input)=>new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,['dist/oop-enforce.js',f.root,command],{stdio:['pipe','pipe','pipe'],windowsHide:true});let out='';
  child.on('error',reject);child.stdout.on('data',d=>out+=d);child.stderr.resume();child.on('close',code=>resolve({code,out}));child.stdin.end(JSON.stringify(input));});
 return {f,run};
}
observe(20,'controller executions stay within the declared byte budgets',async t=>{
 const {f,run}=measure(t),bytes=value=>Buffer.byteLength(value);
 const native=await run('enforcement',{native:'Prompt',event:'prompt',chat:'chat'});assert.equal(native.code,0);
 const locator=JSON.parse(instruction.exec(JSON.parse(native.out).context)[1]),response=fs.readFileSync(locator,'utf8'),example=distributed.resolveResponse(JSON.parse(response),path.dirname(locator)).context.procedure.submission.example;
 const accepted=await run('record',{...example,state:'planning'}),rejected=await run('record',{...example,request_id:'r-2',state:'intake'}),snapshot=await run('snapshot',{event:'snapshot',chat:'chat'});
 assert.equal(JSON.parse(response).context.procedure,null);assert.ok(JSON.parse(response).definitions.submission.identity);
 const measured={native_instruction:bytes(native.out),native_response_file:bytes(response),record_accepted:bytes(accepted.out),record_rejected:bytes(rejected.out),snapshot:bytes(snapshot.out)};
 t.diagnostic('measured bytes '+JSON.stringify(measured));assert.equal(accepted.code,0);assert.equal(rejected.code,1);assert.equal(snapshot.code,0);
 for(const [scenario,value] of Object.entries(measured))assert.ok(value<=budgets.scenarios[scenario].max_bytes,`${scenario}: ${value} bytes exceeds the declared budget ${budgets.scenarios[scenario].max_bytes}`);
 assert.deepEqual(Object.keys(budgets.scenarios).sort(),Object.keys(measured).sort());
});
observe(21,'direct responses never duplicate context and carry the procedure by identity',async t=>{
 const {run}=measure(t);const native=await run('enforcement',{native:'Prompt',event:'prompt',chat:'chat'});
 const file=JSON.parse(instruction.exec(JSON.parse(native.out).context)[1]);
 const nativeContext=distributed.resolveResponse(JSON.parse(fs.readFileSync(file,'utf8')),path.dirname(file)).context;
 const full=nativeContext.procedure;
 const accepted=JSON.parse((await run('record',full.submission.example)).out);
 assert.equal(accepted.context.procedure.identity,full.identity);assert.equal(accepted.context.procedure.timing,full.timing);
 assert.ok(!accepted.additionalContext.includes('{'));assert.ok(Buffer.byteLength(accepted.additionalContext)<300);
 assert.equal(full.submission.state_routes,undefined);assert.ok(accepted.context.routing.routes.intake.reachable.length);
 const compact=await run('record',{...full.submission.example,receipt_basis:nativeContext.receipt_basis});
 const receiptContext=JSON.parse(compact.out).context;
 assert.deepEqual(accepted.context.assessment,{classification:'accepted',receiver:'pending',action:'unverified',
   completion:'unverified',decision:'not_evaluated',effect:'not_attested'});
 assert.deepEqual(receiptContext.assessment,accepted.context.assessment);
 assert.equal(receiptContext.projection,'receipt');assert.equal(receiptContext.receipt.replayed,true);
 assert.equal(receiptContext.receipt.version,accepted.context.receipt.version);assert.ok(Buffer.byteLength(compact.out)<3000);
 const stale=await run('record',{...full.submission.example,receipt_basis:'sha256:'+'0'.repeat(64)});
 assert.ok(JSON.parse(stale.out).context.routing.index.entries.length);
});
// UX-09: turn state machine, context-free turn ends and silent undecoded events.
const stopDecoder="return {native_event:raw.native,event:{event:raw.event,chat:raw.chat,...(raw.origin===undefined?{}:{origin:raw.origin})}};";
function stopOptions(){
 const response={stdout:'{"context":{{context}}}',stderr:'',exit_code:0,context_delivery:inline};
 return {decoder:stopDecoder,manifest:{supported_commands:{session_open:{'Open|Resume':response},prompt:{Prompt:response},
  turn_stop:{'Stop|Interrupt':{stdout:'{}',stderr:'',exit_code:0,context_delivery:{mode:'none',basis:'Fixture turn end accepts no context.'}}}}}};
}
observe(22,'a turn end is recorded and emits only its context-free template',async t=>{
 const f=fixture(t,stopOptions());
 const started=await f.native({native:'Prompt',event:'prompt',chat:'chat'});
 const base=started.response.context.procedure.submission.example;
 const pending={...base,interaction:{question:'q1',question_turn:base.turn,status:'pending',channel:'next_turn',expires_at:Date.now()+60000}};
 assert.equal((await f.call('record',pending)).exitCode,0);
 const r=await f.call('enforcement',{native:'Interrupt',event:'turn_stop',chat:'chat',origin:'user'});
 assert.deepEqual(r,{stdout:'{}',stderr:'',exitCode:0});
 assert.deepEqual(f.session('chat').turn_state,{turn:1,state:'interrupted',origin:'user',response_delivery:'unknown',continuation_permitted:false});assert.equal(f.session('chat').responses.at(-1).event,'turn_stop');
 assert.equal((await f.call('record',pending)).exitCode,1);
 await f.call('enforcement',{native:'Stop',event:'turn_stop',chat:'chat',origin:'model'});assert.equal(f.session('chat').turn_state.state,'interrupted');
 const next=await f.native({native:'Prompt',event:'prompt',chat:'chat'});
 assert.equal(next.response.context.interactions,undefined);
 for(const [origin,state] of [['model','closed'],['unknown','interrupted']]){
  const g=fixture(t,stopOptions());await g.native({native:'Prompt',event:'prompt',chat:'chat'});
  assert.equal((await g.call('enforcement',{native:'Stop',event:'turn_stop',chat:'chat',origin})).stdout,'{}');assert.equal(g.session('chat').turn_state.state,state);
 }
 const bad=await f.call('enforcement',{native:'Stop',event:'turn_stop',chat:'chat',origin:'other'});
 assert.equal(bad.stdout,'{}');assert.equal(f.session('chat').errors.at(-1).code,'invalid_event');
 const early=fixture(t,stopOptions());assert.equal((await early.call('enforcement',{native:'Stop',event:'turn_stop',chat:'fresh',origin:'user'})).stdout,'{}');
});
observe(23,'records for an interrupted turn are refused and the next prompt reports the stop once',async t=>{
 const f=fixture(t,stopOptions()),first=await f.native({native:'Prompt',event:'prompt',chat:'chat'});
 await f.call('enforcement',{native:'Interrupt',event:'turn_stop',chat:'chat',origin:'user'});
 const refused=await f.call('record',first.response.context.procedure.submission.example),out=JSON.parse(refused.stdout).context;
 assert.equal(refused.exitCode,1);assert.equal(out.status,'turn_interrupted');assert.equal(out.receipt.disposition,'rejected');
 assert.equal(out.diagnostic.items[0].rule,'active_turn');assert.match(out.diagnostic.remedy,/Do not resume.*Await valid new user input/);
 assert.equal(JSON.parse((await f.call('snapshot',{event:'snapshot',chat:'chat'})).stdout).context.turn_state.state,'interrupted');
 const next=await f.native({native:'Prompt',event:'prompt',chat:'chat'});
 assert.deepEqual(next.response.context.prior_turn,{turn:1,state:'interrupted',origin:'user',response_delivery:'unknown',continuation_permitted:false});assert.equal(next.response.context.turn_state,undefined);
 assert.match(next.response.context.procedure.user_stop,/UX-09/);
 const again=await f.native({native:'Prompt',event:'prompt',chat:'chat'});assert.equal(again.response.context.prior_turn,undefined);
 assert.equal((await f.call('record',again.response.context.procedure.submission.example)).exitCode,0);
});
observe(24,'manifest confines mode none to context-free nonblocking turn_stop templates',async t=>{
 const f=fixture(t,stopOptions()),m=f.manifest,key='Stop|Interrupt';assert.doesNotThrow(()=>f.runtime.validateManifest(m));
 const variants=[x=>{x.supported_commands.turn_stop[key].stdout='{{context}}';},x=>{x.supported_commands.turn_stop[key].context_delivery=inline;},
  x=>{x.supported_commands.prompt.Prompt.context_delivery={mode:'none',basis:'No context.'};},x=>{x.supported_commands.turn_stop[key].exit_code=2;}];
 for(const change of variants){const x=structuredClone(m);change(x);assert.throws(()=>f.runtime.validateManifest(x),/manifest_invalid/);}
 const escaped=structuredClone(m);escaped.supported_commands.turn_stop[key].stdout='{{{{literal}}}}';assert.doesNotThrow(()=>f.runtime.validateManifest(escaped));
 const plain=fixture(t,{decoder:stopDecoder});await plain.native({native:'Prompt',event:'prompt',chat:'chat'});
 assert.deepEqual(await plain.call('enforcement',{native:'Stop',event:'turn_stop',chat:'chat',origin:'user'}),{stdout:'',stderr:'',exitCode:0});
 assert.equal(plain.session('chat').turn_state.state,'active');
});
observe(25,'undecoded native events emit nothing and are disclosed once at the next delivery',async t=>{
 const f=fixture(t,{decoder:"if(raw.native==='Notice')throw Error('unsupported');return {native_event:raw.native,event:{event:raw.event,chat:raw.chat}};"});
 const first=await f.native({native:'Prompt',event:'prompt',chat:'chat'});assert.match(first.text,/independently authorized work\.$/);
 assert.equal(first.response.context.unbound_diagnostics,undefined);
 assert.deepEqual(await f.call('enforcement',{native:'Notice',event:'prompt',chat:'chat'}),{stdout:'',stderr:'',exitCode:0});
 const next=await f.native({native:'Prompt',event:'prompt',chat:'chat'});
 assert.equal(next.response.context.unbound_diagnostics.count,1);assert.ok(next.response.context.unbound_diagnostics.location.endsWith(path.join('context','unbound')));
 const later=await f.native({native:'Prompt',event:'prompt',chat:'chat'});assert.equal(later.response.context.unbound_diagnostics,undefined);
 const missing=await f.runtime.execute([path.join(f.project,'missing'),'enforcement'],'{}');assert.equal(missing.stdout,'');assert.equal(missing.exitCode,0);
});
observe(26,'context-free stops retain real failures without instruction-absence diagnostics',async t=>{
 for(const origin of ['model','user','unknown']){
  const f=fixture(t,stopOptions());
  const stop=chat=>f.call('enforcement',{native:'Stop',event:'turn_stop',chat,origin});
  assert.deepEqual(await stop('early'),{stdout:'{}',stderr:'',exitCode:0});
  assert.deepEqual(f.session('early').errors,[]);
  await f.native({native:'Prompt',event:'prompt',chat:'chat'});
  for(let repeat=0;repeat<2;repeat++){
   assert.deepEqual(await stop('chat'),{stdout:'{}',stderr:'',exitCode:0});
   assert.equal(f.session('chat').responses.at(-1).status,'available');
   assert.deepEqual(f.session('chat').errors,[]);
   assert.equal(f.session('chat').turn_state.state,origin==='model'?'closed':'interrupted');
  }
  const next=await f.native({native:'Prompt',event:'prompt',chat:'chat'});
  assert.equal(next.response.status,'available');assert.equal(next.response.context.instructions.status,'available');
  assert.equal(next.response.context.session_errors,undefined);
  assert.equal((await f.call('record',next.response.context.procedure.submission.example)).exitCode,0);
  const native=spawnSync(process.execPath,['dist/oop-enforce.js',f.root,'enforcement'],{
   input:JSON.stringify({native:'Stop',event:'turn_stop',chat:'distributed',origin}),encoding:'utf8',windowsHide:true});
  assert.equal(native.status,0);assert.equal(native.stdout,'{}');assert.equal(native.stderr,'');
  assert.deepEqual(f.session('distributed').errors,[]);
 }
 const missing=fixture(t,stopOptions());
 missing.registration.instruction_sources.organization=path.join(missing.project,'operations','missing.json');
 fs.writeFileSync(missing.registration.instruction_sources.organization,'{');
 fs.writeFileSync(path.join(missing.root,'oop-context-registration.json'),JSON.stringify(missing.registration));
 const prompt=await missing.native({native:'Prompt',event:'prompt',chat:'chat'});
 assert.notEqual(prompt.response.context.instructions.status,'available');
 assert.equal(missing.session('chat').errors.at(-1).code,'context_unavailable');
 const errors=missing.session('chat').errors;
 await missing.call('enforcement',{native:'Stop',event:'turn_stop',chat:'chat',origin:'user'});
 assert.deepEqual(missing.session('chat').errors,errors);
 const broken=fixture(t,stopOptions());await broken.native({native:'Prompt',event:'prompt',chat:'chat'});
 const session=broken.session('chat');session.sequence=-1;
 fs.writeFileSync(path.join(broken.root,'context','chat.json'),JSON.stringify(session));
 assert.deepEqual(await broken.call('enforcement',{native:'Stop',event:'turn_stop',chat:'chat',origin:'user'}),{stdout:'{}',stderr:'',exitCode:0});
 assert.equal(broken.session('chat').responses.at(-1).status,'context_unavailable');
 assert.equal(broken.session('chat').errors.at(-1).code,'context_unavailable');
});

observe(35,'continuity obligations survive replay and stop until paired delivery is observed',async t=>{
  const response={stdout:'{"context":{{context}}}',stderr:'',exit_code:0,context_delivery:inline};
  const f=fixture(t,{manifest:{supported_commands:{session_open:{Open:response},prompt:{Prompt:response},
    continuity_delivery:{Visible:response},turn_stop:{End:{stdout:'{}',stderr:'',exit_code:0,
      context_delivery:{mode:'none',basis:'Fixture models a user stop.'}}}}},
    decoder:'const {native,...event}=raw;return {native_event:native,event};'});
  const prompt=n=>f.native({native:'Prompt',event:'prompt',chat:'chat',submission_ref:'input-'+n});
  let responseAtTrigger;
  for(let n=1;n<=18;n++) responseAtTrigger=await prompt(n);
  const [first]=responseAtTrigger.response.context.continuity_obligations;
  assert.equal(first.exchange,18);
  assert.match(responseAtTrigger.text,/warn the user now.*new session is recommended/);
  assert.match(responseAtTrigger.text,/heading and notice in the user language/);
  assert.deepEqual((await prompt(18)).response.context.continuity_obligations.map(item=>item.id),[first.id]);
  assert.equal((await f.call('enforcement',{native:'End',event:'turn_stop',chat:'chat',origin:'user',turn:18})).stdout,'{}');
  assert.equal((await prompt(19)).response.context.continuity_obligations[0].id,first.id);
  const observe=(phase,extra={})=>f.native({native:'Visible',event:'continuity_delivery',chat:'chat',turn:19,
    delivery:{obligation:first.id,phase,receipt:phase+'-receipt',at:Date.now(),...extra}});
  const message={message_ref:'warning-message',recipient:'user',channel:'user-notices'};
  for (const phase of ['generated','accepted'])
    assert.equal((await observe(phase,{...message,message:'warning'})).response.context.delivery_status,'recorded');
  assert.equal((await observe('prepared',{artifact:'recap'})).response.context.delivery_status,'unverified');
  assert.equal((await observe('delivered',{artifact:'recap',restart:'next-chat'})).response.context.delivery_status,'unverified');
  assert.equal((await observe('warning',{...message,recipient:'other'})).response.context.delivery_status,'unverified');
  await observe('warning',message);
  const prepared={artifact:'recap',request_ref:'input-18',prompt_ref:'embedded-prompt',review_ref:'content-review'};
  assert.equal((await observe('prepared',prepared)).response.context.delivery_status,'unverified');
  assert.equal((await observe('decision_requested',{question:'choice',channel:'in_turn',route_ref:'isuir',request_ref:'input-18'})).response.context.delivery_status,'recorded');
  assert.equal((await observe('decision',{question:'other',choice:'handoff',input_ref:'answer'})).response.context.delivery_status,'unverified');
  assert.equal((await observe('decision',{question:'choice',choice:'handoff',input_ref:'answer'})).response.context.delivery_status,'recorded');
  assert.equal((await observe('prepared',{artifact:'recap'})).response.context.delivery_status,'unverified');
  assert.equal((await observe('prepared',prepared)).response.context.continuity_obligations.length,1);
  assert.equal((await observe('accessible',{artifact:'other'})).response.context.delivery_status,'unverified');
  assert.equal((await observe('accessible',{artifact:'recap'})).response.context.continuity_obligations.length,1);
  assert.equal((await observe('delivered',{artifact:'recap',restart:'next-chat'})).response.context.continuity_obligations,undefined);
  assert.equal((await observe('read',{...message,message:'warning',presentation_receipt:'wrong'})).response.context.delivery_status,'unverified');
  await prompt(20);
  const at=Date.now();
  const confirmation=await f.native({native:'Visible',event:'continuity_delivery',chat:'chat',turn:20,
    delivery:{obligation:first.id,phase:'read',receipt:'late-confirmation',at,...message,message:'warning',presentation_receipt:'warning-receipt'}});
  assert.equal(confirmation.response.context.delivery_status,'recorded');
  const snapshot=JSON.parse((await f.call('snapshot',{event:'snapshot',chat:'chat'})).stdout);
  const [closed]=snapshot.context.continuity_receipts;
  assert.equal(closed.delivered.restart,'next-chat');
  assert.equal(closed.accessible.artifact,'recap');
  assert.equal(closed.message_observations.warning.read.at,at);
  assert.equal(closed.message_observations.warning.read.presentation_receipt,closed.warning.receipt);
  let result;
  for(let n=21;n<=54;n++) result=await prompt(n);
  const pending=result.response.context.continuity_obligations;
  assert.deepEqual(pending.map(item=>item.exchange),[36]);
  assert.equal(new Set([first.id,...pending.map(item=>item.id)]).size,2);
  const next=await f.native({native:'Prompt',event:'prompt',chat:'chat',submission_ref:'input-55',budget:{basis:'continuity_notice',signal:'capability_gap',observation_ref:'capability-notice'}});
  const advisory=next.response.context.continuity_obligations.find(item=>item.reason==='advisory');
  assert.ok(advisory);
  const fallback=(turn,phase,extra={})=>f.native({native:'Visible',event:'continuity_delivery',chat:'chat',turn,delivery:{obligation:advisory.id,phase,receipt:phase+'-'+turn,at:Date.now(),...extra}});
  assert.equal((await fallback(55,'warning')).response.context.delivery_status,'recorded');
  const question={question:'fallback-choice',channel:'next_turn',route_ref:'isuir-unavailable',request_ref:'input-55'};
  assert.equal((await fallback(55,'decision_requested',question)).response.context.delivery_status,'recorded');
  assert.equal((await fallback(55,'decision',{question:question.question,choice:'stay',input_ref:'premature'})).response.context.delivery_status,'unverified');
  const unanswered=await prompt(56);
  assert.match(unanswered.text,/Recover the same pending question/);
  assert.equal((await fallback(56,'decision_requested',question)).response.context.delivery_status,'recorded');
  await prompt(57);
  assert.equal((await fallback(57,'decision',{question:question.question,choice:'stay',input_ref:'input-56'})).response.context.delivery_status,'unverified');
  const stay=await fallback(57,'decision',{question:question.question,choice:'stay',input_ref:'input-57'});
  assert.equal(stay.response.context.delivery_status,'recorded');
  assert.ok(!stay.response.context.continuity_obligations.some(item=>item.id===advisory.id));
});

function scopedGate(gate) {
  return {...gate,effect_scope:{lane:gate.lane,target:'fixture-target',arguments_identity:'sha256:'+createHash('sha256').update(gate.action??'completion').digest('hex'),
    scope_ref:'fixture-scope',observation:'fixture-dispatch',purpose:gate.notice?.purpose??'completion',facets:['information']}};
}
function observedReceipt(opening,gate,components) {
  const record=JSON.parse(fs.readFileSync(opening.locator,'utf8'));
  const selected=components??record.recovery.receipt.components;
  const effect=gate.effect_scope;
  const effect_identity='sha256:'+createHash('sha256').update(JSON.stringify([gate.kind,gate.action??null,gate.attempt,gate.authority,effect.lane,effect.target,effect.arguments_identity,effect.scope_ref,effect.observation,effect.purpose,effect.facets])).digest('hex');
  return {response_id:record.response_id,version:record.context.current.version,attempt:gate.attempt,effect_identity,
    surfaces:inventory.instances.map(item=>({...item,source:inventory.source,discovery:inventory.discovery,
      policy:distributed.config.delivery_policy.content_identity,observation:'observed-'+item.id,availability:'verified_current'})),
    action:gate.action??null,authority:gate.authority,observation:'receiver-'+gate.attempt,facets:['information'],
    receiver:{installation_uid:'install',chat:'chat',turn:record.context.current.turn,availability:'verified_current'},
    components:selected,coverage:Object.fromEntries(Object.keys(selected).map(key=>[key,record.recovery.components[key].total_bytes]))};
}

async function classifiedContext(f) {
  const before=f.session('chat');
  const registered=JSON.parse((await f.call('record',{event:'record',chat:'chat',request_id:'classification',subject:'subject',
    turn:before.sequence,expected_version:before.version,state:'inquiry',level:'G0',related_ticket:false,facets:['information'],relation:'independent'})).stdout);
  assert.equal(registered.context.receipt.disposition,'accepted');
  const current=JSON.parse((await f.call('snapshot',{event:'snapshot',chat:'chat',admission_context:true})).stdout);
  assert.ok(current.acquisition_locator);
  return {locator:current.acquisition_locator,classification:{subject:'subject',request_id:'classification',version:registered.context.receipt.version}};
}

observe(36,'native admission holds mismatched announcements, replay and inactive turns',async t=>{
  const response={stdout:'{"context":{{context}}}',stderr:'',exit_code:0,context_delivery:inline};
  const outcome=decision=>({stdout:'{"decision":"'+decision+'"}',stderr:'',exit_code:0,context_delivery:inline});
  const f=fixture(t,{manifest:{supported_commands:{session_open:{Open:response},prompt:{Prompt:response},
    operation_completion:{Finished:response},
    admission:{Before:{basis:'Fixture with distinct preventive decisions.',receipt_basis:'Fixture observes the receiving context.',scope_basis:'Fixture observes final scoped dispatch.',proceed:outcome('proceed'),hold:outcome('hold')}},
    turn_stop:{End:{stdout:'{}',stderr:'',exit_code:0,context_delivery:{mode:'none',basis:'Fixture user stop.'}}}}},
    decoder:'const {native,...event}=raw;return {native_event:native,event};'});
  const unclassified=await f.native({native:'Prompt',event:'prompt',chat:'chat'});
  const missingAt=Date.now();
  const missing=scopedGate({kind:'action',attempt:'missing-classification',lane:'dependent',context_verified:true,operations_verified:true,
    authority:'scoped-grant',action:'read-selected',at:missingAt,notice:{attempt:'missing-classification',action:'read-selected',
      authority:'scoped-grant',at:missingAt-1,receipt:'visible',purpose:'verify-prerequisite'}});
  const premature=await f.call('enforcement',{native:'Before',event:'admission',chat:'chat',turn:1,
    gate:{...missing,context_receipt:observedReceipt(unclassified,missing)}});
  assert.equal(JSON.parse(premature.stdout).decision,'hold');
  const prematureCompletion=scopedGate({kind:'completion',attempt:'missing-completion',lane:'dependent',context_verified:true,operations_verified:true,authority:'scoped-grant'});
  assert.equal(JSON.parse((await f.call('enforcement',{native:'Before',event:'admission',chat:'chat',turn:1,
    gate:{...prematureCompletion,context_receipt:observedReceipt(unclassified,prematureCompletion)}})).stdout).decision,'hold');
  const opening=await classifiedContext(f);
  const at=Date.now();
  const gate=scopedGate({kind:'action',attempt:'attempt-1',lane:'dependent',context_verified:true,operations_verified:true,
    authority:'scoped-grant',action:'read-selected',at,notice:{attempt:'attempt-1',action:'read-selected',
      authority:'scoped-grant',at:at-1,receipt:'visible',purpose:'verify-prerequisite'}});
  const admit=async candidate=>{
    const scoped=scopedGate(candidate);
    return JSON.parse((await f.call('enforcement',{native:'Before',event:'admission',chat:'chat',turn:1,
      gate:{...scoped,context_receipt:observedReceipt(opening,scoped),classification:opening.classification}})).stdout).decision;
  };
  const regFile=path.join(f.root,'oop-context-registration.json');
  fs.writeFileSync(regFile,JSON.stringify({...f.registration,admission_paths:[]}));
  assert.equal(await admit(gate),'hold');
  fs.writeFileSync(regFile,JSON.stringify(f.registration));
  assert.equal(await admit({...gate,notice:null}),'hold');
  assert.equal(await admit({...gate,action:'different-target'}),'hold');
  assert.equal(await admit({...gate,operations_verified:false}),'hold');
  for(const classification of [{...opening.classification,subject:'unrelated'}, {...opening.classification,request_id:'unknown'}, {...opening.classification,version:0}]){
    const invalid=await f.call('enforcement',{native:'Before',event:'admission',chat:'chat',turn:1,
      gate:{...gate,classification,context_receipt:observedReceipt(opening,gate)}});
    assert.equal(JSON.parse(invalid.stdout).decision,'hold');
  }
  const underdeclared=observedReceipt(opening,gate);
  underdeclared.facets=[];
  assert.equal(JSON.parse((await f.call('enforcement',{native:'Before',event:'admission',chat:'chat',turn:1,
    gate:{...gate,classification:opening.classification,context_receipt:underdeclared}})).stdout).decision,'hold');
  const incomplete=observedReceipt(opening,gate);
  incomplete.coverage[Object.keys(incomplete.coverage)[0]]--;
  assert.equal(JSON.parse((await f.call('enforcement',{native:'Before',event:'admission',chat:'chat',turn:1,
    gate:{...gate,classification:opening.classification,context_receipt:incomplete}})).stdout).decision,'hold');
  for(const mutate of [rows=>rows.pop(),rows=>rows[3].source='stale',rows=>rows[2].precedence++,rows=>rows[0].policy='altered']){
    const receipt=observedReceipt(opening,gate);mutate(receipt.surfaces);
    const denied=await f.call('enforcement',{native:'Before',event:'admission',chat:'chat',turn:1,
      gate:{...gate,classification:opening.classification,context_receipt:receipt}});
    assert.equal(JSON.parse(denied.stdout).decision,'hold');
  }
  const original=observedReceipt(opening,gate);
  const rewritten={...gate,effect_scope:{...gate.effect_scope,arguments_identity:'sha256:'+'1'.repeat(64)}};
  assert.equal(JSON.parse((await f.call('enforcement',{native:'Before',event:'admission',chat:'chat',turn:1,
    gate:{...rewritten,classification:opening.classification,context_receipt:original}})).stdout).decision,'hold');
  const expanded={...gate,effect_scope:{...gate.effect_scope,facets:['information','material_effect']}};
  assert.equal(JSON.parse((await f.call('enforcement',{native:'Before',event:'admission',chat:'chat',turn:1,
    gate:{...expanded,classification:opening.classification,context_receipt:observedReceipt(opening,expanded)}})).stdout).decision,'hold');
  const {effect_scope,...unscoped}=gate;
  assert.equal(JSON.parse((await f.call('enforcement',{native:'Before',event:'admission',chat:'chat',turn:1,
    gate:{...unscoped,classification:opening.classification,context_receipt:original}})).stdout).decision,'hold');
  assert.equal(await admit({...gate,lane:'operations',operations_verified:false}),'proceed');
  gate.attempt='attempt-2';
  gate.notice.attempt=gate.attempt;
  const reconcile=async(attempt,status)=>{
    const {effect_identity}=f.session('chat').effect_bindings.find(item=>item.attempt===attempt);
    const result=await f.native({native:'Finished',event:'operation_completion',chat:'chat',
      outcome:{attempt,status,receipt:'readback-'+status,effect_identity}});
    assert.equal(result.response.context.outcome_status,'recorded');
    const snapshot=await f.call('snapshot',{event:'snapshot',chat:'chat',admission_context:true});
    opening.locator=JSON.parse(snapshot.stdout).acquisition_locator;
  };
  assert.equal(await admit(gate),'hold');
  await reconcile('attempt-1','uncertain');
  assert.equal(await admit(gate),'hold');
  await reconcile('attempt-1','failed');
  assert.equal(await admit(gate),'proceed');
  assert.equal(await admit(gate),'hold');
  const completion=scopedGate({kind:'completion',attempt:'final-answer',lane:'dependent',context_verified:true,operations_verified:true,authority:'scoped-grant'});
  assert.equal(await admit(completion),'hold');
  await reconcile('attempt-2','partial');
  assert.equal(await admit(completion),'hold');
  await reconcile('attempt-2','verified');
  await reconcile('attempt-2','verified');
  assert.equal(await admit(completion),'proceed');
  await f.call('enforcement',{native:'End',event:'turn_stop',chat:'chat',origin:'user'});
  assert.equal(await admit({...gate,attempt:'attempt-3',notice:{...gate.notice,attempt:'attempt-3'}}),'hold');
});

function reserveFixture(t,scopeBasis=true,lifecycle) {
 const response={stdout:'{"context":{{context}}}',stderr:'',exit_code:0,context_delivery:inline};
 const decision=value=>({stdout:JSON.stringify({decision:value}),stderr:'',exit_code:0,context_delivery:inline});
 const supported_commands={session_open:{Open:response},prompt:{Prompt:response},
   continuity_delivery:{Visible:response},operation_completion:{Finished:response},
   admission:{Before:{basis:'Fixture checks preventive decisions.',receipt_basis:'Fixture observes the receiving context.',...(scopeBasis?{scope_basis:'Fixture observes final scoped dispatch.'}:{}),
     proceed:decision('proceed'),hold:decision('hold')}},
   turn_stop:{End:{stdout:'{}',stderr:'',exit_code:0,context_delivery:{mode:'none',basis:'Fixture user stop.'}}}};
 const f=fixture(t,{manifest:{supported_commands,...(lifecycle&&{session_lifecycle_basis:lifecycle})},
   decoder:'const {native,...event}=raw;return {native_event:native,event};'});
 const dispatch=(native,event,fields={})=>f.native({native,event,chat:'chat',...fields});
 return {...f,dispatch};
}

observe(41,'a configured decision channel without independent scope observations holds declared recovery',async t=>{
 const f=reserveFixture(t,false);
 await f.dispatch('Prompt','prompt');
 const at=Date.now();
 const gate=scopedGate({kind:'action',attempt:'uncovered-recovery',lane:'safety',context_verified:true,operations_verified:true,
   authority:'scoped-grant',action:'check',at,notice:{attempt:'uncovered-recovery',action:'check',authority:'scoped-grant',at:at-1,receipt:'visible',purpose:'safety'}});
 const result=await f.call('enforcement',{native:'Before',event:'admission',chat:'chat',turn:1,gate});
 assert.equal(JSON.parse(result.stdout).decision,'hold');
 assert.ok(!f.session('chat').admitted_attempts.includes(gate.attempt));
});

observe(47,'an observed stay is scoped to its cause and plain operation callbacks still carry other warnings',async t=>{
 const f=reserveFixture(t,true,'Observed turn and submission references.');
 await f.call('enforcement',{native:'Prompt',event:'prompt',chat:'chat',turn_ref:'turn-a',submission_ref:'input'});
 const operation=async budget=>{
   const run=await f.call('enforcement',{native:'Finished',event:'operation_completion',chat:'chat',...(budget&&{budget})});
   return JSON.parse(run.stdout).context;
 };
 const budget=(scope_ref,observation_ref,materiality='warning',remaining_percent=14)=>({
   basis:'active_session_budget',cause_ref:'capacity',scope_ref,observation_ref,materiality,remaining_percent});
 await operation(budget('context','first'));
 await operation(budget('credit','second'));
 const snapshot=async()=>JSON.parse((await f.call('snapshot',{event:'snapshot',chat:'chat'})).stdout).context;
 const pending=(await snapshot()).continuity_obligations;
 assert.equal(pending.length,2);
 const [{id:obligation}]=pending;
 const phase=(phase,fields)=>f.call('enforcement',{native:'Visible',event:'continuity_delivery',chat:'chat',turn:1,
   delivery:{obligation,phase,receipt:phase+'-receipt',at:Date.now(),...fields}});
 await phase('warning',{});
 await phase('decision_requested',{question:'continue',channel:'in_turn',route_ref:'isuir',request_ref:'input'});
 await phase('decision',{question:'continue',choice:'stay',input_ref:'answer'});
 await operation(budget('context','another-same-scope'));
 assert.deepEqual((await snapshot()).continuity_obligations.map(entry=>entry.scope_ref),['credit']);
 assert.match(await operation(),/warn the user now/);
 await operation(budget('context','actual-limit','exhausted',0));
 assert.equal((await snapshot()).continuity.hold,true);
 assert.deepEqual((await snapshot()).continuity_obligations.map(entry=>entry.scope_ref),['credit','context']);
});

observe(40,'a truncated terminal module segment prevents admission until receiver verification',async t=>{
 const f=reserveFixture(t);
 await f.dispatch('Prompt','prompt');
 const opening=await classifiedContext(f);
 const record=JSON.parse(fs.readFileSync(opening.locator,'utf8'));
 const component='module:intake';
 const descriptor={...record.recovery.components[component],component,response_id:record.response_id};
 const segments=[];
 let offset=0;
 const acquire=async segment_bytes=>{
   const out=await f.call('acquire',{event:'acquire',chat:'chat',response_id:record.response_id,
     transaction:'intake-delivery',offset,depth:0,component,segment_bytes});
   assert.equal(out.exitCode,0,out.stdout);
   return out.stdout;
 };
 let terminal;
 while(!terminal){
   const output=await acquire(2048),segment=JSON.parse(output);
   if(segment.status==='complete'){
     terminal=segment;
     assert.throws(()=>JSON.parse(output.slice(0,Math.floor(output.length/2))));
   }else{
     segments.push(segment);offset=segment.next_offset;
   }
 }
 assert.equal(f.controller.verifyReceived(descriptor,segments),null);
 const observed={...record.recovery.receipt.components};
 delete observed[component];
 const at=Date.now();
 const admit=async(attempt,components)=>{
   const gate=scopedGate({kind:'action',attempt,lane:'dependent',context_verified:true,operations_verified:true,
     action:'read-selected',authority:'grant',at,notice:{attempt,action:'read-selected',authority:'grant',
       at:at-1,receipt:'visible',purpose:'check-prerequisite'}});
   gate.classification=opening.classification;
   if(components)gate.context_receipt=observedReceipt(opening,gate,components);
   const out=await f.call('enforcement',{native:'Before',event:'admission',chat:'chat',turn:1,gate});
   return JSON.parse(out.stdout).decision;
 };
 assert.equal(await admit('without-receipt'),'hold');
 assert.equal(await admit('incomplete-receipt',observed),'hold');
 while(offset<descriptor.total_bytes){
   const segment=JSON.parse(await acquire(256));
   segments.push(segment);offset=segment.next_offset;
 }
 const bytes=f.controller.verifyReceived(descriptor,segments);
 assert.deepEqual(bytes,fs.readFileSync('dist/modules/intake.json'));
 assert.deepEqual(f.controller.verifyReceived(descriptor,[segments[0],...segments]),bytes);
 assert.equal(f.controller.verifyReceived(descriptor,[segments[1],segments[0],...segments.slice(2)]),null);
 assert.equal(f.controller.verifyReceived(descriptor,[{...segments[0],content:'altered'},...segments.slice(1)]),null);
 observed[component]=terminal.content_identity;
 assert.equal(await admit('verified-retry',observed),'proceed');
});

const sessionBudget=(remaining_percent,observation_ref)=>({basis:'active_session_budget',remaining_percent,observation_ref});

observe(37,'a combined completion records the admitted outcome and opens the budget reserve before the next admission',async t=>{
 const f=reserveFixture(t);
 await f.dispatch('Prompt','prompt',{submission_ref:'input',budget:sessionBudget(16,'initial')});
 const opening=await classifiedContext(f);
 const at=Date.now();
 const makeGate=(attempt,lane='dependent')=>scopedGate({kind:'action',attempt,lane,context_verified:true,
   operations_verified:true,authority:'grant',action:'read',at,notice:{attempt,action:'read',authority:'grant',
     at:at-1,receipt:'visible',purpose:'check-prerequisite'}});
 const admit=async(attempt,lane)=>{
   const gate=makeGate(attempt,lane);
   return JSON.parse((await f.call('enforcement',{native:'Before',event:'admission',chat:'chat',turn:1,
     gate:{...gate,context_receipt:observedReceipt(opening,gate),classification:opening.classification}})).stdout).decision;
 };
 assert.equal(await admit('first'),'proceed');
 const firstEffect=f.session('chat').effect_bindings.find(binding=>binding.attempt==='first').effect_identity;
 const mismatched=await f.dispatch('Finished','operation_completion',{outcome:{attempt:'first',status:'verified',receipt:'wrong-effect',effect_identity:'sha256:'+'0'.repeat(64)}});
 assert.equal(mismatched.response.context.outcome_status,'unverified');
 const result=await f.dispatch('Finished','operation_completion',{outcome:{attempt:'first',status:'verified',receipt:'done',effect_identity:firstEffect},
   budget:sessionBudget(15,'crossing')});
 assert.equal(result.response.context.outcome_status,'recorded');
 const [obligation]=result.response.context.continuity_obligations;
 assert.equal(obligation.remaining_percent,15);
 assert.equal(obligation.trigger_event,'operation_completion');
 assert.match(result.text,/warn the user now/);
 assert.doesNotMatch(result.text,/R27:/);
 assert.equal(await admit('ordinary'),'hold');
 assert.equal(await admit('discretionary','independent'),'hold');
 const stabilization={...makeGate('stabilize','independent'),stabilization:{attempt:'first',observation_ref:'interruption-risk'}};
 const denied=await f.call('enforcement',{native:'Before',event:'admission',chat:'chat',turn:1,gate:stabilization});
 assert.equal(JSON.parse(denied.stdout).decision,'hold');
 assert.equal(await admit('recovery','continuity'),'proceed');
});

observe(38,'budget observations on prompt replay reconcile without counting a new exchange or clearing the reserve with a duplicate',async t=>{
 const f=reserveFixture(t);
 const prompt=(submission_ref,budget)=>f.dispatch('Prompt','prompt',{submission_ref,budget});
 const above=sessionBudget(16,'initial'), crossing=sessionBudget(15,'crossing');
 assert.equal((await prompt('input',above)).response.context.continuity.due,false);
 const first=await prompt('input',crossing);
 const [obligation]=first.response.context.continuity_obligations;
 assert.equal(first.response.context.current.turn,1);
 assert.equal(f.session('chat').exchanges,1);
 const replay=await prompt('input',above);
 assert.equal(replay.response.context.continuity_obligations[0].id,obligation.id);
 assert.equal(replay.response.context.continuity.remaining_percent,15);
 assert.equal((await prompt('input',crossing)).response.context.continuity_obligations.length,1);
 await f.call('enforcement',{native:'End',event:'turn_stop',chat:'chat',origin:'user',turn:1});
 const recovered=await prompt('new-input');
 assert.equal(recovered.response.context.continuity_obligations[0].id,obligation.id);
 assert.equal(recovered.response.context.current.turn,2);
});

observe(39,'a verified stay resolves the opening reserve while independent controls still apply',async t=>{
 const f=reserveFixture(t);
 const opening=await f.dispatch('Open','session_open',{budget:sessionBudget(15,'opening')});
 const [entry]=opening.response.context.continuity_obligations;
 assert.equal(entry.turn,0);
 assert.match(opening.text,/warn the user now/);
 const warning={obligation:entry.id,phase:'warning',receipt:'opening-notice',at:Date.now()};
 const visible=(turn,delivery)=>f.dispatch('Visible','continuity_delivery',{turn,delivery});
 const pending=await visible(0,warning);
 assert.equal(pending.response.context.delivery_status,'recorded');
 assert.equal(f.session('chat').sequence,0);
 assert.doesNotMatch(pending.text,/warn the user now|R27:/);
 assert.match(pending.text,/resume the first phase/);
 assert.equal((await visible(0,{...warning,obligation:'wrong'})).response.context.delivery_status,'unverified');
 assert.equal((await visible(0,{...warning,phase:'prepared',artifact:'handoff'})).response.context.status,'invalid_event');
 const prompt=await f.dispatch('Prompt','prompt',{submission_ref:'input'});
 assert.equal(prompt.response.context.continuity_obligations[0].warning.receipt,'opening-notice');
 assert.doesNotMatch(prompt.text,/warn the user now/);
 const phase=(name,extra)=>visible(1,{obligation:entry.id,phase:name,receipt:name+'-receipt',at:Date.now(),...extra});
 await phase('decision_requested',{question:'reserve-choice',channel:'in_turn',route_ref:'isuir',request_ref:'input'});
 const stayed=await phase('decision',{question:'reserve-choice',choice:'stay',input_ref:'answer'});
 assert.equal(stayed.response.context.continuity_obligations,undefined);
 assert.doesNotMatch(stayed.text,/warn the user now|R27:|reserve remains active/);
 assert.equal((await phase('prepared',{artifact:'handoff',request_ref:'input',prompt_ref:'prompt',review_ref:'review'})).response.context.delivery_status,'unverified');
 const at=Date.now();
 for (const [lane,decision] of [['independent','proceed'],['dependent','hold'],['safety','proceed']]) {
   const gate=scopedGate({kind:'action',attempt:lane,lane,context_verified:true,operations_verified:true,authority:'grant',action:'check',at,
     notice:{attempt:lane,action:'check',authority:'grant',at:at-1,receipt:'visible',purpose:'check-prerequisite'}});
   const native=await f.call('enforcement',{native:'Before',event:'admission',chat:'chat',turn:1,gate});
   assert.equal(JSON.parse(native.stdout).decision,decision);
 }
});
