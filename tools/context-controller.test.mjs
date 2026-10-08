import {readEnforcementInstallation} from './release-engine.mjs';
import {requestAdapter} from './fixtures/request-runtime.mjs';
import runtimeFixtures from './fixtures/context-session.cjs';
const {runtimeDocument}=runtimeFixtures;
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const require = createRequire(import.meta.url);
const {bindRecord}=require('./fixtures/knowledge.cjs');
const {makeController:controllerFactory,gitSynchronize,reminder} = require('./context-controller.cjs');
const {sessionFile:ownedState,sessionFolder,fixtureInput}=require('./fixtures/context-session.cjs');
function makeController(...args){
  const c=controllerFactory(...args),attest=fixtureInput();
  return {...c,compose:(registration,event,now,native)=>c.compose(registration,attest(event),now,
    native??['prompt','session_open','turn_stop'].includes(event.event))};
}
const distributed = require('../dist/oop-controller.js');
const adapter = require('./fixtures/native-context-adapter.cjs');
const manifest = readEnforcementInstallation();
const api = require('./evidence/reference/request-interface.json').enforcement;
const enginePath = fileURLToPath(new URL('../dist/oop-controller.js',import.meta.url));
const target = 'a'.repeat(40);
const fixedTime = new Date('2026-02-03T09:00:00Z');
const {runtimePaths}=require('./runtime-paths.cjs');
const gitName = process.platform==='win32'?'git.exe':'git';
const fixtureGit = ()=>{
  const executable=process.env.PATH.split(path.delimiter).map(directory=>path.resolve(directory,gitName)).find(file=>fs.existsSync(file));
  const version_output=spawnSync(executable,['--version'],{encoding:'utf8'}).stdout.trim();
  return {executable,version_output};
};
const event = (type,chat='test-chat') => ({event:type,chat});
const record = (current,overrides={})=>({...event('record'),request_id:'request-1',subject:'subject-1',turn:current.turn,
  expected_version:current.version,state:'inquiry',level:'G0',related_ticket:false,facets:['information'],relation:'independent',...overrides});

function installTemplate(w) {
  const entry=path.join(w.owned,'oop-runtime-adapter.js');
  const distribution=path.join(w.checkout,'dist');
  fs.cpSync(path.dirname(enginePath),distribution,{recursive:true});
  const controller=path.join(distribution,'oop-controller.js');
  fs.writeFileSync(entry,requestAdapter().source);
  fs.writeFileSync(w.locator,JSON.stringify(runtimeDocument(w.registration)));
  let sequence=0;
  const call=(mode,input)=>{
    let data=input;
    if(mode==='native'&&typeof input==='object'){
      const id='fixture-input-'+(++sequence);
      data={notification:input.event==='new_session'?'Opening':input.event==='prompt'?'Input':input.event,
        chat:input.chat,workspace:input.cwd??w.root,correlation:id,submission:id,text:input.prompt??'Inspect the current result.'};
    }
    if(mode==='record'){
      const {turn,...fields}=bindRecord(w,input);
      data={...fields,request:turn};
    }
    return spawnSync(process.execPath,[controller,w.owned,mode==='native'?'enforcement':mode],
      {input:typeof data==='string'?data:JSON.stringify(data),encoding:'utf8',timeout:12000});
  };
  return {entry,controller,call};
}

function workspace(t) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'oop context-')));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const owned = path.join(root,'.priv','runtime-runtime');
  const checkout = path.join(root,'.priv','common','oop');
  const operations = path.join(root,'operations');
  for (const directory of [owned,checkout,operations]) fs.mkdirSync(directory,{recursive:true});
  const configurationFile=path.join(path.dirname(checkout),'configuration.json');
  const source={url:'test-source',remote:'origin',ref:'refs/heads/main'};
  const configuration={format:1,workspace:{id:'fixture'},source:{repository:source.url,ref:source.ref},operations:{repository:'test-operations'},instructions:[]};
  fs.writeFileSync(configurationFile,JSON.stringify(configuration));
  const registration = {format:1,interface:'oop-context-1',runtime_name:'runtime',installation_uid:'install',project_root:root,owned_scope:owned,
    lifecycle:'active',filesystem_local:true};
  const locator = path.join(owned,'configuration.json');
  return {root,owned,checkout,operations,registration,locator,source,configuration,configurationFile};
}

function stageTool(w, name, resolution={}) {
  const profile=distributed.config.workspace_tools;
  const host=`${process.platform}-${process.arch}`;
  const target_version=profile.tools[name];
  const resolved={format:profile.receipt_format,tool:name,host,target_version,resolved_version:target_version,
    executable:'package/runner',version_output:`v${target_version}`,origin:'official',source_ref:'fixture:source',
    release_evidence:'fixture:release',artifact_digest:'sha256:'+'a'.repeat(64),...resolution};
  const directory=path.join(w.root,'.priv','common','tools',name,host,target_version);
  const executable=path.join(directory,resolved.executable);
  const receipt=path.join(directory,profile.receipt);
  fs.mkdirSync(path.dirname(executable),{recursive:true});
  fs.writeFileSync(executable,'synthetic availability fixture',{mode:0o700});
  fs.writeFileSync(receipt,JSON.stringify(resolved));
  return {executable,receipt,resolved};
}

test('REL-CTX-047: workspace tool availability binds the managed executable and requires the current owned root',t=>{
  const w=workspace(t);
  const engine=makeController(distributed.config);
  const snapshot=(registration=w.registration)=>engine.compose(registration,event('snapshot'),fixedTime).context;
  assert.equal(snapshot().workspace_tools.nodejs.status,'repair_required');
  const {executable,receipt,resolved}=stageTool(w,'nodejs',{resolved_version:'distribution-build-7',version_output:'runtime release distribution-build-7'});
  for (const invalid of [{format:2},{host:'foreign-host'},{target_version:'0.0.0'},{executable:'../outside'},
    {origin:'de_facto',official_unavailable_evidence:'fixture:availability-review'}]) {
    fs.writeFileSync(receipt,JSON.stringify({...resolved,...invalid}));
    assert.equal(snapshot().binding.interpreter,null,JSON.stringify(invalid));
  }
  fs.writeFileSync(receipt,JSON.stringify(resolved));
  assert.deepEqual(snapshot().workspace_tools.nodejs,{status:'available',target_version:resolved.target_version,version:resolved.resolved_version,executable,version_output:resolved.version_output});
  assert.equal(snapshot().procedure.snapshot.invocation.executable,executable);
  fs.writeFileSync(receipt,JSON.stringify({...resolved,origin:'de_facto',official_unavailable_evidence:'fixture:availability-review',de_facto_evidence:'fixture:distribution-standing'}));
  assert.equal(snapshot().binding.interpreter,executable);
  const legacy=path.join(w.root,'.priv','tools','runtime','install');
  fs.mkdirSync(legacy,{recursive:true});
  assert.equal(snapshot({...w.registration,owned_scope:legacy}).status,'context_unavailable');
  const formerRoot=path.join(w.root,'.priv','runtimes',w.registration.runtime_name);
  fs.mkdirSync(formerRoot,{recursive:true});
  assert.equal(snapshot({...w.registration,owned_scope:formerRoot}).status,'context_unavailable');
  const nested=path.join(w.owned,w.registration.installation_uid);
  fs.mkdirSync(nested);
  for(const registration of [{...w.registration,owned_scope:nested},{...w.registration,runtime_name:'peer'},{...w.registration,runtime_name:undefined}])
    assert.equal(snapshot(registration).status,'context_unavailable');
  fs.unlinkSync(executable);
  assert.equal(snapshot().procedure.snapshot.invocation,null);
});

test('REL-CTX-043: structured controls and their answer stay on the original turn',t=>{
  const {call}=installTemplate(workspace(t));
  const invoke=(command,payload)=>{
    if(command==='prompt'){call('native',payload);return JSON.parse(call('snapshot',event('snapshot',payload.chat)).stdout).context;}
    return JSON.parse(call(command,payload).stdout).context;
  };
  const start=invoke('prompt',event('prompt'));
  const pending=record(start,{interaction:{question:'q1',question_turn:start.turn,status:'pending',
    channel:'in_turn',controls:['single_choice','multiple_choice','free_text'],expires_at:Date.now()+60000}});
  const opened=invoke('record',pending);
  assert.equal(opened.receipt.interaction.status,'pending');
  assert.deepEqual(opened.receipt.interaction.controls,pending.interaction.controls);
  const answer=record(opened,{request_id:'answer-1',interaction:{question:'q1',question_turn:start.turn,status:'answered',input_ref:'input-1'}});
  assert.equal(invoke('record',{...answer,request_id:'prompt-ref',
    interaction:{...answer.interaction,input_ref:start.knowledge_input.reference}}).status,'invalid_record');
  const resolved=invoke('record',answer);
  assert.equal(resolved.receipt.interaction.resolved_turn,start.turn);
  assert.equal(resolved.receipt.interaction.input_ref,'input-1');
  assert.equal(invoke('record',answer).receipt.replayed,true);
  assert.equal(invoke('record',{...answer,expected_version:resolved.version,request_id:'answer-2'}).status,'stale_or_invalid_transition');
  assert.equal(invoke('record',{...answer,expected_version:resolved.version,request_id:'answer-3',
    interaction:{...answer.interaction,raw_text:'private input'}}).status,'invalid_record');
});

test('REL-CTX-044: later-turn fallback survives unrelated prompts and resolves only on its actual answer turn',t=>{
  const {call}=installTemplate(workspace(t));
  const invoke=(command,payload)=>{
    if(command==='prompt'){call('native',payload);return JSON.parse(call('snapshot',event('snapshot',payload.chat)).stdout).context;}
    return JSON.parse(call(command,payload).stdout).context;
  };
  const start=invoke('prompt',event('prompt'));
  const question={question:'q1',question_turn:start.turn,status:'pending',channel:'next_turn',expires_at:Date.now()+60000};
  const opened=invoke('record',record(start,{interaction:question}));
  const answer={question:'q1',question_turn:start.turn,status:'answered',input_ref:'input-1'};
  assert.equal(invoke('record',record(opened,{request_id:'too-early',interaction:answer})).status,'stale_or_invalid_transition');
  call('finalize',{...event('finalize'),request:start.turn,expected_version:JSON.parse(call('snapshot',event('snapshot')).stdout).context.version});
  const unrelated=invoke('prompt',event('prompt'));
  assert.equal(unrelated.interactions[0].status,'pending');
  assert.equal(invoke('record',record(unrelated,{request_id:'wrong-subject',subject:'subject-2',interaction:answer})).status,'stale_or_invalid_transition');
  call('finalize',{...event('finalize'),request:unrelated.turn,expected_version:JSON.parse(call('snapshot',event('snapshot')).stdout).context.version});
  const next=invoke('prompt',event('prompt'));
  const resolved=invoke('record',record(next,{request_id:'answer-1',relation:'clarification',interaction:answer}));
  assert.equal(resolved.receipt.interaction.question_turn,start.turn);
  assert.equal(resolved.receipt.interaction.resolved_turn,next.turn);
  assert.equal(resolved.receipt.interaction.channel,'next_turn');
  assert.equal(invoke('snapshot',event('snapshot')).interactions[0].status,'answered');
});

test('REL-CTX-045: capabilities, expiry, refusal, cancellation and closed turns retain separate meanings',t=>{
  const {call}=installTemplate(workspace(t));
  const invoke=(command,payload)=>{
    if(command==='prompt'){call('native',payload);return JSON.parse(call('snapshot',event('snapshot',payload.chat)).stdout).context;}
    return JSON.parse(call(command,payload).stdout).context;
  };
  const start=invoke('prompt',event('prompt'));
  const pending={question:'q1',question_turn:start.turn,status:'pending',channel:'in_turn',expires_at:Date.now()+60000};
  assert.equal(invoke('record',record(start,{interaction:pending})).status,'invalid_record');
  assert.equal(invoke('record',record(start,{interaction:{...pending,controls:['free_text'],expires_at:1}})).status,'stale_or_invalid_transition');
  const opened=invoke('record',record(start,{interaction:{...pending,controls:['free_text']}}));
  const declined=invoke('record',record(opened,{request_id:'decline',interaction:{question:'q1',question_turn:start.turn,status:'declined',input_ref:'refusal-1'}}));
  assert.equal(declined.receipt.interaction.status,'declined');
  const second=invoke('record',record(declined,{request_id:'question-2',interaction:{...pending,question:'q2',controls:['single_choice']}}));
  const cancelled=invoke('record',record(second,{request_id:'cancel',interaction:{question:'q2',question_turn:start.turn,status:'cancelled'}}));
  assert.equal(cancelled.receipt.interaction.status,'cancelled');
  call('finalize',{...event('finalize'),request:start.turn,expected_version:JSON.parse(call('snapshot',event('snapshot')).stdout).context.version});
  const next=invoke('prompt',event('prompt'));
  assert.equal(next.interactions,undefined);
  assert.equal(invoke('record',record(next,{request_id:'late-reply',interaction:{question:'q2',question_turn:start.turn,status:'answered',input_ref:'late-1'}})).status,'stale_or_invalid_transition');
});

test('REL-CTX-001: distributed contact points deliver a request brief only for eligible native input',t=>{
  const installed=installTemplate(workspace(t));
  assert.equal(manifest.controller_interface,api.interface);
  assert.deepEqual(api.contact_points,['enforcement','record','snapshot','assertions','acquire','diagnose','contract','finalize','replace_request','continuity','handoff','inspect_handoff']);
  assert.equal(Object.hasOwn(manifest.runtime_adapter,'host_examples'),false);
  const malformed=installed.call('native','malformed');
  assert.equal(malformed.status,1);
  assert.equal(malformed.stdout,'');
  assert.equal(JSON.parse(malformed.stderr).code,'session_id_unavailable');
  for(const type of ['new_session','prompt']){
    const run=installed.call('native',{event:type,chat:type,prompt:'fixture private text'});
    assert.equal(run.status,0,run.stderr);
    assert.match(JSON.parse(run.stdout).additionalContext,/Read context[.]brief[.]text/);
    assert.doesNotMatch(run.stdout,/fixture private text/);
  }
  for(const invalid of ['prompt','pre-effect','context'])assert.equal(installed.call(invalid,{}).status,1);
});

test('REL-CTX-002: bootstrap skips daily operations and history',t=>{
  const w = workspace(t);
  const configuration=JSON.parse(fs.readFileSync(w.configurationFile,'utf8'));
  configuration.response_language={tag:'it-IT',basis:'workspace_selection',evidence:'fixture-user-choice'};
  fs.writeFileSync(w.configurationFile,JSON.stringify(configuration));
  const engine = makeController(distributed.config,()=>assert.fail('bootstrap synchronized'));
  const result = engine.compose({...w.registration,lifecycle:'bootstrapping'},event('prompt'),fixedTime);
  assert.equal(result.context.status,'bootstrap_or_inactive');
  assert.equal(result.context.presentation.language,'it-IT');
  assert.equal(result.context.procedure.availability,'unavailable');
  assert.ok(result.context.procedure.installation.bootstrap.endsWith(path.sep+'bootstrap.md'));
  assert.ok(!fs.existsSync(path.join(w.owned,'context')));
  assert.equal(JSON.parse(fs.readFileSync(w.configurationFile,'utf8')).source.daily,undefined);
});

test('REL-CTX-003: first eligible event synchronizes once and hands off owned adoption',t=>{
  const w = workspace(t);
  for (const artifact of ['bootstrap.md']) {
    const destination = path.join(w.checkout,'dist',artifact);
    fs.mkdirSync(path.dirname(destination),{recursive:true});
    fs.copyFileSync(new URL('../dist/'+artifact,import.meta.url),destination);
  }
  let attempts = 0;
  const engine = makeController(distributed.config,(location,source)=>{
    assert.equal(location,w.checkout);
    if(attempts===0){
      const lock=path.join(path.dirname(w.configurationFile),'configuration.lock');
      const writer=fs.openSync(lock,'wx');
      try {
        const config=JSON.parse(fs.readFileSync(w.configurationFile,'utf8'));
        config.workspace.timezone='UTC';
        const pending=w.configurationFile+'.fixture';
        fs.writeFileSync(pending,JSON.stringify(config));
        fs.renameSync(pending,w.configurationFile);
      } finally { fs.closeSync(writer);fs.unlinkSync(lock); }
    }
    assert.deepEqual(source,w.source);
    attempts++;
    return target;
  });
  const adapter='a'.repeat(64),binding={...w.registration,session_writer:adapter};
  const first = engine.compose(binding,event('session_open'),fixedTime).context;
  assert.equal(first.freshness.status,'synchronized');
  assert.equal(first.presentation.status,'unresolved');
  assert.equal(first.presentation.language,undefined);
  assert.equal(JSON.parse(fs.readFileSync(w.configurationFile,'utf8')).workspace.timezone,'UTC');
  assert.equal(first.adoption.status,'runtime_reconciliation_required');
  assert.equal(first.adoption.target,target);
  assert.equal(first.adoption.procedure,path.join(w.checkout,'dist','bootstrap.md')+'#runtime-adoption');
  assert.ok(!fs.existsSync(path.join(w.checkout,'dist','procedures','lifecycle.json')));
  assert.ok(!Object.hasOwn(first,'module_basis'));
  assert.match(first.adoption.instruction,/Verify the current runtime binding/);
  const checkpoint = w.locator;
  fs.writeFileSync(checkpoint,JSON.stringify(runtimeDocument(binding,{adoption:{verified:{revision:target,current_authority:true,evidence_ref:'local-observation'}}})));
  const registration=binding;
  const active=()=>engine.compose(registration,event('prompt'),fixedTime).context;
  const old=JSON.parse(fs.readFileSync(checkpoint,'utf8'));
  const pending=engine.compose(registration,event('prompt'),fixedTime);
  assert.equal(pending.context.adoption.status,'runtime_reconciliation_required');
  const delivered=engine.deliver(w.owned,'test-chat',pending,'prompt',[],undefined,registration);
  const stored=JSON.parse(fs.readFileSync(delivered.locator,'utf8'));
  const view=stored.revisions?.find(item=>item.response_id===delivered.response_id)??stored;
  const brief=view.context?.brief;
  assert.ok(brief,JSON.stringify({turn:pending.context.turn,delivery:delivered.delivery,stored:Object.keys(stored)}));
  assert.equal(brief.adoption.procedure,first.adoption.procedure);
  assert.match(brief.text,/Verify runtime adoption/);
  const guide=path.join(w.checkout,'dist','bootstrap.md');
  const originalGuide=fs.readFileSync(guide,'utf8');
  fs.writeFileSync(guide,originalGuide.replace('<a id="runtime-adoption"></a>',''));
  assert.equal(active().adoption.status,'adoption_procedure_unavailable');
  fs.writeFileSync(guide,originalGuide);
  const bindingLine='"source_identity": "'+distributed.config.source_binding.source_identity+'"';
  assert.ok(originalGuide.includes(bindingLine));
  fs.writeFileSync(guide,originalGuide.replace(bindingLine,'"source_identity": "sha256:'+'1'.repeat(64)+'"'));
  assert.equal(active().adoption.status,'controller_reload_required');
  fs.writeFileSync(guide,originalGuide);
  fs.writeFileSync(checkpoint,JSON.stringify({...old,adoption:{verified:{...old.adoption.verified,execution:{interface:'oop-context-1',source_identity:distributed.config.source_binding.source_identity,adapter_identity:adapter,route_observation:'actual-native-route'}}}}));
  assert.equal(active().adoption.status,'owned_checkpoint_reports_target');
  assert.equal(attempts,1);
  assert.equal(engine.compose(binding,event('prompt'),new Date('2026-02-04T12:00Z')).context.freshness.status,'synchronized');
  assert.equal(attempts,2);
});

test('REL-CTX-004: daily contention and failure preserve successful evidence',t=>{
  const w = workspace(t);
  const lock = path.join(w.root,'.priv','common','oop-checkout.lock');
  fs.writeFileSync(lock,'observed-writer');
  let attempts = 0;
  const engine = makeController(distributed.config,()=>{
    if (++attempts > 1) throw Error('network');
    return target;
  });
  const open = event('session_open');
  assert.equal(engine.compose(w.registration,open,fixedTime).context.freshness.status,'busy');
  assert.equal(fs.readFileSync(lock,'utf8'),'observed-writer');
  fs.unlinkSync(lock);
  engine.compose(w.registration,open,fixedTime);
  const tomorrow = new Date('2026-02-04T12:00Z');
  const result = engine.compose(w.registration,open,tomorrow).context;
  assert.equal(result.freshness.status,'failed');
  assert.equal(result.freshness.last_success.target,target);
  assert.equal(result.adoption,undefined);
  engine.compose(w.registration,open,tomorrow);
  assert.equal(attempts,2);
});

test('REL-CTX-005: reachable transitions, stale writers and isolated bounded turns',t=>{
  const w = workspace(t);
  const engine = makeController(distributed.config,()=>target);
  const current = engine.compose(w.registration,event('prompt'),fixedTime).context;
  assert.equal(current.state,'intake');
  const plan = record(current,{state:'planning',level:'G2',relation:'continuation',facets:['physical_effect'],work_item:'WI-1',domains:['domain-a'],knowledge:{profiles:[],missing_domains:[{domain:'domain-a',gap_ref:'GAP-1'}]}});
  const updated = engine.compose(w.registration,bindRecord(w,plan),fixedTime).context;
  assert.equal(updated.state,'planning');
  assert.equal(updated.history.at(-1).level,'G2');
  assert.equal(updated.history.at(-1).relation,'continuation');
  assert.ok(!updated.history.at(-1).facets.includes('full_install'));
  assert.equal(engine.compose(w.registration,bindRecord(w,{...plan,request_id:'different'}),fixedTime).context.status,'stale_or_invalid_transition');
  assert.equal(engine.compose(w.registration,bindRecord(w,plan),fixedTime).context.receipt.replayed,true);
  assert.equal(engine.compose(w.registration,event('prompt','different-chat'),fixedTime).context.history.length,1);
  const queued=[];
  for(let index=0;index<20;index++)queued.push(engine.compose(w.registration,event('prompt'),fixedTime).context);
  assert.equal(queued.at(-1).diagnostic.reason,'request_queue_capacity');
  const reopened=engine.compose(w.registration,event('snapshot'),fixedTime).context;
  const stored=JSON.parse(fs.readFileSync(ownedState(w.owned,'test-chat'),'utf8'));
  assert.equal(stored.session_state.request_queue.length,16);
  assert.equal(stored.request,1);
  assert.ok(!Object.hasOwn(reopened,'modules')&&!Object.hasOwn(reopened,'reachable'));
  assert.ok(reminder.includes('above G1') && reminder.includes('create, commit and push') && reminder.includes('status-only'));
});

test('REL-CTX-006: mandatory locations and registration scope confine state and synchronization',t=>{
  const w = workspace(t);
  fs.renameSync(w.operations,path.join(w.root,'alternate-operations'));
  const engine = makeController(distributed.config,()=>assert.fail('invalid workspace synchronized'));
  assert.equal(engine.compose(w.registration,event('prompt'),fixedTime).context.status,'context_unavailable');
  fs.renameSync(path.join(w.root,'alternate-operations'),w.operations);
  assert.equal(engine.compose({...w.registration,owned_scope:w.operations},event('prompt'),fixedTime).context.status,'context_unavailable');
  assert.equal(engine.compose(w.registration,{...event('prompt'),cwd:path.dirname(w.root)},fixedTime).context.status,'context_unavailable');
});

test('REL-CTX-007: Git driver refuses a dirty checkout and preserves project data',t=>{
  const w = workspace(t);
  const remote = path.join(w.root,'local-source');
  fs.mkdirSync(remote);
  function git(cwd,...args) {
    const run = spawnSync('git',['-C',cwd,...args],{encoding:'utf8',timeout:10000});
    assert.equal(run.status,0,run.stderr);
    return run.stdout.trim();
  }
  function commit(cwd, message) {
    git(cwd,'add','tracked.txt');
    git(cwd,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','-c','commit.gpgsign=false','commit','-m',message);
    return git(cwd,'rev-parse','HEAD');
  }
  for(const directory of [remote,w.checkout])git(directory,'init','--initial-branch=main');
  fs.writeFileSync(path.join(remote,'tracked.txt'),'official');
  const selected = commit(remote,'official fixture');
  fs.writeFileSync(path.join(w.checkout,'tracked.txt'),'persisted');
  const persisted = commit(w.checkout,'persisted fixture');
  git(w.checkout,'switch','--detach',persisted);
  fs.writeFileSync(path.join(w.checkout,'tracked.txt'),'detached');
  const detached = commit(w.checkout,'detached fixture');
  const bundle=path.join(w.root,'source.bundle');
  git(remote,'bundle','create',bundle,'refs/heads/main');
  git(w.checkout,'remote','add','origin',bundle);
  fs.writeFileSync(path.join(w.checkout,'tracked.txt'),'unpersisted');
  fs.writeFileSync(path.join(w.checkout,'untracked.txt'),'unpersisted');
  fs.writeFileSync(path.join(w.operations,'keep.txt'),'independent');
  const url = git(w.checkout,'remote','get-url','origin');
  assert.throws(()=>gitSynchronize(w.checkout,{remote:'origin',ref:'refs/heads/main',url}),/workspace_git_unavailable/);
  assert.throws(()=>gitSynchronize(w.checkout,{remote:'origin',ref:'refs/heads/main',url},undefined,fixtureGit()),/checkout_local_changes/);
  assert.equal(fs.readFileSync(path.join(w.checkout,'tracked.txt'),'utf8'),'unpersisted');
  assert.equal(fs.readFileSync(path.join(w.checkout,'untracked.txt'),'utf8'),'unpersisted');
  fs.unlinkSync(path.join(w.checkout,'untracked.txt'));
  fs.writeFileSync(path.join(w.checkout,'tracked.txt'),'detached');
  assert.equal(gitSynchronize(w.checkout,{remote:'origin',ref:'refs/heads/main',url},undefined,fixtureGit()),selected);
  assert.equal(git(w.checkout,'rev-parse','refs/heads/main'),persisted);
  assert.equal(git(w.checkout,'rev-parse','refs/oop/preserved/'+detached),detached);
  assert.equal(fs.readFileSync(path.join(w.checkout,'tracked.txt'),'utf8'),'official');
  assert.ok(!fs.existsSync(path.join(w.checkout,'untracked.txt')));
  assert.equal(fs.readFileSync(path.join(w.operations,'keep.txt'),'utf8'),'independent');
});

test('REL-CTX-008: shared instructions keep their ownership, ordering and rendered identity',t=>{
  const w = workspace(t);
  const common = path.dirname(w.checkout);
  const workspaceSource = w.configurationFile;
  const saveWorkspace=records=>fs.writeFileSync(workspaceSource,JSON.stringify({...w.configuration,instructions:records}));
  const organizationSource = path.join(w.operations,'runtime-instructions.json');
  fs.writeFileSync(path.join(w.operations,'policy.md'),'A canonical policy.');
  const record = {format:1,record_type:'oop_runtime_instruction',status:'active',title:'Guidance',applies_to:'Current project',
    effect:'adds',authority:{granted_by:'owner',evidence_ref:'record-1',granted_at:'2026-01-01'},author_runtime:'fixture',
    created_at:'2026-01-01',supersedes:[]};
  fs.writeFileSync(organizationSource,JSON.stringify([{...record,id:'policy',layer:'organization',canonical_ref:'policy.md',text:'Organizational instruction.'}]));
  const recovery = 'When the default access path fails, use the documented alternate host capability after verifying the same authorized destination.';
  const {format,record_type,...workspaceRecord}=record;
  saveWorkspace([{...workspaceRecord,id:'workspace',text:recovery}]);
  const engine = makeController(distributed.config,()=>target);
  const registration = {...w.registration,instruction_sources:{organization:organizationSource}};
  const result = engine.compose(registration,event('prompt'),fixedTime);
  const {instructions} = result.context;
  assert.equal(instructions.status,'available');
  assert.ok(instructions.organization[0].text==='Organizational instruction.' && instructions.workspace[0].text===recovery);
  assert.ok(instructions.common.oop.join(' ').includes('before repeating a failed operation, read current applicable shared recovery instructions'));
  assert.equal(instructions.locator,undefined);
  const peerRoot=path.join(w.root,'.priv','runtime-peer');fs.mkdirSync(peerRoot);
  const peer=engine.compose({...registration,runtime_name:'peer',installation_uid:'peer-install',owned_scope:peerRoot},event('session_open','another-chat'),fixedTime).context.instructions;
  assert.equal(peer.identity,instructions.identity);assert.deepEqual(peer.workspace,instructions.workspace);
  const revised=JSON.parse(fs.readFileSync(workspaceSource,'utf8')).instructions;revised[0].authority.evidence_ref='record-2';saveWorkspace(revised);
  const refreshed=engine.compose(registration,event('operation_completion'),fixedTime).context.instructions;assert.notEqual(refreshed.workspace_identity,instructions.workspace_identity);assert.equal(refreshed.organization_identity,instructions.organization_identity);
  const foreign = engine.compose({...registration,instruction_sources:{organization:workspaceSource}},event('prompt'),fixedTime);
  assert.equal(foreign.context.instructions.status,'incomplete');
  assert.equal(foreign.context.instructions.layers.organization,'unknown');
  const instructionsFor=()=>engine.compose(registration,event('prompt'),fixedTime).context.instructions;
  saveWorkspace([revised[0],revised[0]]);
  assert.deepEqual(instructionsFor().conflicts,['workspace']);
  fs.unlinkSync(workspaceSource);
  assert.equal(instructionsFor().layers.workspace,'unknown');
  fs.mkdirSync(workspaceSource);
  fs.writeFileSync(path.join(workspaceSource,'ignored.json'),JSON.stringify(revised[0]));
  assert.equal(instructionsFor().status,'incomplete');
});

test('REL-CTX-009: delivered procedures resolve invocation, timing, inputs and acceptance without inference',t=>{
  const w=workspace(t),engine=makeController(distributed.config,()=>target);
  stageTool(w,'nodejs');
  const result=engine.compose({...w.registration},event('prompt'),fixedTime);
  const delivered=result.delivery.message,p=delivered.procedure;
  assert.deepEqual(delivered.source_binding,distributed.config.source_binding);assert.equal(p.interface,'oop-context-1');
  assert.deepEqual(p.submission.invocation.args,[path.join(w.checkout,'dist','oop-controller.js'),w.owned,'record']);
  assert.equal(p.submission.example.chat,'test-chat');assert.equal(p.submission.example.turn,1);assert.equal(p.submission.example.expected_version,1);
  assert.equal(engine.compose({...w.registration},p.submission.example,fixedTime).context.status,'record_accepted');
  for(const fragment of ['Never submit state intake','receipt.version','never send null','diagnostic.items'])assert.ok(p.submission.rules.some(rule=>rule.includes(fragment)),fragment);
  assert.equal(p.errors_ack,undefined);assert.equal(delivered.reachable,undefined);assert.equal(p.context.reachable,undefined);
  for(const fragment of ['before its substantive answer','G0','acknowledgment'])assert.ok(p.timing.includes(fragment));
  for(const key of api.input.events.record)assert.ok(p.submission.required.includes(key));
  assert.ok(p.submission.acceptance.includes('request_id'));assert.ok(p.submission.failure.includes('snapshot'));
  assert.ok(p.submission.schema.request_id.pattern.startsWith('^'));assert.equal(p.submission.schema.related_ticket.type,'boolean');
  assert.match(p.submission.schema.state.rule,/current brief/);
  assert.ok(p.context.action.includes('complete'));assert.ok(p.installation.bootstrap.endsWith(path.sep+'bootstrap.md'));
  assert.deepEqual(api.adapter.modes,['enforcement','record','snapshot','assertions','acquire','diagnose','contract','finalize','replace_request','continuity','handoff','inspect_handoff']);
});

test('REL-CTX-010: event-specific required fields and exact types reject invalid records without mutation',t=>{
  const w=workspace(t),engine=makeController(distributed.config,()=>target),current=engine.compose(w.registration,event('prompt'),fixedTime).context;
  for(const key of api.input.events.record){const value=record(current);delete value[key];const result=engine.compose(w.registration,value,fixedTime);assert.notEqual(result.context.status,'record_accepted',key);}
  for(const patch of [{related_ticket:'false'},{level:['G0']},{state:['inquiry']},{facets:'information'},{turn:1.5},{expected_version:0},{relation:'guessed'},{unexpected:true},{request_id:'bad id'}])assert.notEqual(engine.compose(w.registration,record(current,patch),fixedTime).context.status,'record_accepted');
  assert.equal(engine.compose(w.registration,event('snapshot'),fixedTime).context.version,current.version);
  assert.equal(api.schemas.request.additionalProperties,false);assert.ok(api.schemas.request.allOf[0].then.required.includes('related_ticket'));
});

test('REL-CTX-011: unknown material facets remain explicitly unresolved and cannot silently reduce routing',t=>{
  const w=workspace(t),engine=makeController(distributed.config,()=>target),current=engine.compose(w.registration,event('prompt'),fixedTime).context;
  for(const facets of [['unrecognized'],['information','full_install'],['oop_maintenance']]) {
    const result=engine.compose(w.registration,record(current,{facets}),fixedTime);
    assert.equal(result.context.status,'unresolved_facets');assert.equal(result.context.receipt,undefined);
    assert.ok(result.context.diagnostic.items.length>0&&result.context.diagnostic.items.every(item=>item.rule==='known_facet'&&/^facets\[\d\]$/.test(item.field)));
  }
  assert.equal(engine.compose(w.registration,event('snapshot'),fixedTime).context.version,current.version);
});

test('REL-CTX-012: accepted receipts correlate exact payloads and replay cannot advance or cross turns',t=>{
  const w=workspace(t),engine=makeController(distributed.config,()=>target),current=engine.compose(w.registration,event('prompt'),fixedTime).context;
  const input=record(current),accepted=engine.compose(w.registration,input,fixedTime).context;
  assert.equal(accepted.status,'record_accepted');assert.equal(accepted.receipt.version,current.version+1);
  for(const key of ['installation_uid','chat','request_id','subject','turn','state','level'])assert.equal(accepted.receipt[key],key==='installation_uid'?w.registration.installation_uid:input[key]);
  assert.deepEqual(accepted.receipt.facets,input.facets);assert.equal(accepted.receipt.related_ticket,input.related_ticket);assert.equal(accepted.receipt.relation,input.relation);
  const replay=engine.compose(w.registration,input,fixedTime).context;assert.equal(replay.receipt.replayed,true);assert.equal(replay.version,accepted.version);
  assert.equal(engine.compose(w.registration,{...input,level:'G1'},fixedTime).context.status,'correlation_conflict');
  const snapshot=engine.compose(w.registration,event('snapshot'),fixedTime).context;assert.equal(snapshot.receipts[0].request_id,input.request_id);
  engine.compose(w.registration,event('prompt'),fixedTime);
  const stale=engine.compose(w.registration,input,fixedTime).context;assert.equal(stale.status,'stale_or_invalid_transition');assert.equal(stale.receipt.disposition,'stale');
});

test('REL-CTX-013: multiple G0 subjects retain distinct states and accepted history across a prompt',t=>{
  const w=workspace(t),engine=makeController(distributed.config,()=>target);let state=engine.compose(w.registration,event('prompt'),fixedTime).context;
  state=engine.compose(w.registration,record(state),fixedTime).context;
  assert.equal(state.state,'inquiry');
  assert.ok(!Object.hasOwn(state,'routing'));
  state=engine.compose(w.registration,record(state,{subject:'subject-2',request_id:'request-2'}),fixedTime).context;
  assert.equal(state.subjects.length,2);assert.ok(state.subjects.every(item=>item.level==='G0'&&!item.related_ticket));
  const prompt=engine.compose(w.registration,event('prompt'),fixedTime).context;
  assert.equal(prompt.state,'intake');assert.ok(prompt.history.some(item=>item.subject==='subject-1'));assert.ok(prompt.history.some(item=>item.subject==='subject-2'));
  const continuation=engine.compose(w.registration,record(prompt,{request_id:'request-3',relation:'continuation'}),fixedTime).context;
  assert.equal(continuation.receipt.disposition,'accepted');assert.equal(continuation.subjects.find(item=>item.subject==='subject-1').relation,'continuation');
  assert.deepEqual(fs.readdirSync(w.operations),[]);
});

test('REL-CTX-014: snapshot of absent chat neither manufactures a turn nor creates conversation storage',t=>{
  const w=workspace(t),engine=makeController(distributed.config,()=>assert.fail('snapshot synchronized'));
  const snapshot=engine.compose(w.registration,event('snapshot'),fixedTime).context;
  assert.equal(snapshot.status,'chat_unavailable');assert.equal(snapshot.turn,undefined);assert.equal(fs.existsSync(path.join(w.owned,'context')),false);
});

test('REL-CTX-015: snapshot preserves stored bytes, revision, daily state and rendered instructions',t=>{
  const w=workspace(t);let calls=0;const engine=makeController(distributed.config,()=>{calls++;return target;});
  const state=engine.compose(w.registration,event('prompt'),fixedTime).context;
  const folder=sessionFolder(w.owned,'test-chat'),files=fs.readdirSync(folder).filter(name=>/^T[0-9]+\.json$/.test(name)),before=files.map(name=>fs.readFileSync(path.join(folder,name),'utf8'));
  const view=path.join(w.root,'.priv','common','runtime-instructions.rendered.md');assert.equal(fs.existsSync(view),false);
  const snapshot=engine.compose(w.registration,event('snapshot'),new Date('2026-02-04T12:00Z')).context;
  assert.equal(calls,1);assert.equal(snapshot.turn,state.turn);assert.equal(snapshot.version,state.version);
  assert.deepEqual(files.map(name=>fs.readFileSync(path.join(folder,name),'utf8')),before);assert.equal(fs.existsSync(view),false);
});

test('REL-CTX-016: root-first controller supports enforcement, record and snapshot through one entry with spaces',t=>{
  const w=workspace(t),installed=installTemplate(w);
  const opened=installed.call('native',{...event('prompt'),prompt:'raw-secret'});assert.equal(opened.status,0,opened.stderr);
  const snapshot=installed.call('snapshot',event('snapshot'));assert.equal(snapshot.status,0,snapshot.stderr);
  const current=JSON.parse(snapshot.stdout).context,input=record(current);
  const accepted=installed.call('record',input);assert.equal(accepted.status,0,accepted.stderr);assert.equal(JSON.parse(accepted.stdout).context.receipt.disposition,'accepted');
  const invalid=installed.call('record',{...input,request_id:'other',expected_version:0});assert.equal(invalid.status,1);assert.notEqual(JSON.parse(invalid.stdout).context.receipt?.disposition,'accepted');
  const mismatch=installed.call('record',event('snapshot'));assert.equal(mismatch.status,1);assert.ok(!accepted.stdout.includes('raw-secret'));
});

test('REL-CTX-017: undecodable native input reports a safe error without session storage',t=>{
 const w=workspace(t),installed=installTemplate(w);
 for(const input of ['not-json',{event:'unknown',chat:'chat',prompt:'credential-secret'}]){
   const result=installed.call('native',input);
   assert.equal(result.status,1);
   assert.equal(result.stdout,'');
   const diagnostic=JSON.parse(result.stderr);
   assert.equal(diagnostic.code,'session_id_unavailable');
   assert.ok(['input_invalid','adapter_execution_failed'].includes(diagnostic.cause));
   assert.ok(!result.stderr.includes('credential-secret'));
   assert.equal(fs.existsSync(path.join(w.owned,'sessions')),false);
 }
});

test('REL-CTX-018: missing root components and traversal cannot satisfy canonical loading',t=>{
 const w=workspace(t),installed=installTemplate(w);fs.unlinkSync(installed.entry);
 const missing=installed.call('snapshot',event('snapshot'));assert.equal(missing.status,1);assert.equal(JSON.parse(missing.stdout).context.diagnostic.code,'adapter_missing');
 fs.copyFileSync(new URL('../dist/templates/oop-runtime-adapter.js',import.meta.url),installed.entry);
 assert.equal(installed.call('snapshot',event('snapshot')).status,1);
 const traversal=w.owned+path.sep+'unused'+path.sep+'..';
 const result=spawnSync(process.execPath,[installed.controller,traversal,'snapshot'],{input:JSON.stringify(event('snapshot')),encoding:'utf8'});assert.equal(result.status,1);
});

test('REL-CTX-019: capacity is bounded and independently accepted receipts cannot be erased by overflow',t=>{
  const w=workspace(t),engine=makeController(distributed.config,()=>target);let current=engine.compose(w.registration,event('prompt'),fixedTime).context;
  for(let i=0;i<16;i++)current=engine.compose(w.registration,record(current,{subject:'subject-'+i,request_id:'req-'+i}),fixedTime).context;
  assert.equal(current.subjects.length,16);
  const overflow=engine.compose(w.registration,record(current,{subject:'subject-overflow',request_id:'overflow'}),fixedTime).context;
  assert.equal(overflow.status,'subject_capacity_reached');assert.equal(overflow.version,current.version);
  for(let i=0;i<40;i++)current=engine.compose(w.registration,record(current,{subject:'subject-0',request_id:'update-'+i,relation:'correction'}),fixedTime).context;
  assert.equal(current.receipts.length,32);assert.equal(current.history.length,16);assert.equal(current.subjects.length,16);
  const file=ownedState(w.owned,'test-chat'),stored=JSON.parse(fs.readFileSync(file,'utf8'));
  stored.revision=Number.MAX_SAFE_INTEGER;
  stored.revisions.at(-1).revision=Number.MAX_SAFE_INTEGER;
  stored.revisions.at(-1).context.current.version=Number.MAX_SAFE_INTEGER;
  stored.session_state.version=Number.MAX_SAFE_INTEGER;
  stored.session_state.current_turn.revision=Number.MAX_SAFE_INTEGER;
  fs.writeFileSync(file,JSON.stringify(stored));
  const exhausted=engine.compose(w.registration,event('prompt'),fixedTime).context;assert.equal(exhausted.status,'revision_capacity_reached');assert.equal(exhausted.version,Number.MAX_SAFE_INTEGER);
});

test('REL-CTX-020: template preparation, fixed scaffold and conditional invocation fixtures agree with manifest',t=>{
  const source=fs.readFileSync(new URL('../dist/templates/oop-runtime-adapter.js',import.meta.url),'utf8');
  for(const name of ['manifest','host']) {
    assert.equal(source.split('// OOP-EDIT-BEGIN '+name).length,2);assert.equal(source.split('// OOP-EDIT-END '+name).length,2);
  }
  assert.ok(source.includes('function decodeEvent'));assert.ok(source.includes('module.exports = Object.freeze({manifest, decodeEvent})'));
  assert.equal(manifest.runtime_adapter.location,'immediate child of owned_scope');assert.ok(manifest.runtime_adapter.preparation);
  // Two synthetic documented parsing contracts: a vector and a double-quoted
  // expression with quote/backslash escaping. Neither is a universal host command.
  const executable='/fixture space/interpreter',entry='/fixture space/install/oop-runtime-adapter.js',registration='/fixture space/install/configuration.json';
  const vector=[executable,enginePath,path.dirname(registration),'enforcement'];
  const expression=vector.map(value=>'"'+value.replace(/[\\"]/g,'\\$&')+'"').join(' ');
  const parsed=[...expression.matchAll(/"((?:\\.|[^"\\])*)"/g)].map(match=>match[1].replace(/\\([\\"])/g,'$1'));
  assert.deepEqual(parsed,vector);assert.equal(adapter(executable,enginePath,registration)["hooks"]['fixtureOpening'][0]["hooks"][0].args[0],enginePath);
  assert.throws(()=>adapter(executable,enginePath,registration,entry.replace('oop-runtime-adapter.js','launcher.cjs')),/Noncanonical/);
  const {validateSpecialization}=require('./context-reconciliation.cjs'),installed=installTemplate(workspace(t)),candidate=fs.readFileSync(installed.entry,'utf8');
  assert.equal(validateSpecialization(source,candidate).valid,true);
  for(const invalid of [source,candidate+'\n// extra',candidate.replace('module.exports = Object.freeze','module.exports = identity'),"module.exports={events:[]};"])
    assert.equal(validateSpecialization(source,invalid).valid,false);
});

test('REL-CTX-021: current-layout reconciliation preserves lifecycle, ownership, peers and resumable phases',async()=>{
  const {reconcileContextAdapter,steps}=require('./context-reconciliation.cjs');
  for(const layout of ['unbound','canonical']) {
    let state={owned_root:'/private/install',revision:'r1',layout,paths_resolved_without_aliases:true,ownership_verified:true,authority_verified:true,
      installation_chat:false,logic_change_eligible:true};const calls=[];
    const proposal={expected_revision:'r1',entry:'/private/install/oop-runtime-adapter.js',preparation:steps.map(step=>({step,reference:'fixture:'+step}))};
    const backend={read:async()=>state,validateCandidate:async()=>({valid:true,interface:'oop-context-1',declarative_scaffold:true,controller_dispatch:true,modes:['enforcement','record','snapshot','assertions','acquire','diagnose','contract']}),
      stage:async()=>{calls.push('stage');return {revision:'r2'};},configure:async()=>({revision:'r3',completed:true,consent_resolved:true,restart_resolved:true,real_error:false}),
      activate:async()=>{state={...state,revision:'r4',active_entry:proposal.entry,owned_routes:[{entry:proposal.entry}],peer_state_preserved:true,references_preserved:true,in_progress_users:0};return {revision:'r4'};},
      checkpoint:async()=>({revision:'r5'}),retire:async(revision,options)=>{assert.equal(revision,'r5');assert.equal(options.preserve_referenced_history,true);calls.push('retire');}};
    const result=await reconcileContextAdapter(proposal,backend);assert.equal(result.verified,true);assert.deepEqual(calls,['stage','retire']);
    for(const patch of [{ownership_verified:false},{authority_verified:false},{revision:'stale'},{installation_chat:true,supplied_compatible_template:false},{logic_change_eligible:false}]) {
      state={...state,revision:'r1',installation_chat:false,logic_change_eligible:true,...patch};assert.equal((await reconcileContextAdapter(proposal,backend)).verified,false);
    }
    state={...state,revision:'r1',installation_chat:false,logic_change_eligible:true,ownership_verified:true,authority_verified:true};
    for(const preparation of [proposal.preparation.slice(1),[...proposal.preparation].reverse(),proposal.preparation.map(item=>({...item,reference:''}))])assert.equal((await reconcileContextAdapter({...proposal,preparation},backend)).verified,false);
  }
});

test('REL-CTX-022: uncertain activation and in-progress invocation defer cleanup without fabricated completion',async()=>{
  const {reconcileContextAdapter,steps}=require('./context-reconciliation.cjs');let activated=false,retired=false;
  const proposal={expected_revision:'r1',entry:'/private/install/oop-runtime-adapter.js',preparation:steps.map(step=>({step,reference:step}))};
  const state={owned_root:'/private/install',revision:'r1',layout:'unbound',paths_resolved_without_aliases:true,ownership_verified:true,authority_verified:true,installation_chat:false,logic_change_eligible:true};
  const backend={read:async()=>activated?{...state,revision:'r4',active_entry:proposal.entry,owned_routes:[{entry:proposal.entry}],peer_state_preserved:true,references_preserved:true,in_progress_users:1}:state,
    validateCandidate:async()=>({valid:true,interface:'oop-context-1',declarative_scaffold:true,controller_dispatch:true,modes:['enforcement','record','snapshot','assertions','acquire','diagnose','contract']}),stage:async()=>({revision:'r2'}),
    configure:async()=>({revision:'r3',completed:true,consent_resolved:true,restart_resolved:true,real_error:false}),activate:async()=>{activated=true;return {revision:'r4'};},checkpoint:async()=>({revision:'r5'}),retire:async()=>{retired=true;}};
  const deferred=await reconcileContextAdapter(proposal,backend);assert.equal(deferred.phase,'cleanup_pending');assert.equal(deferred.retire_deferred,true);assert.equal(retired,false);
  activated=false;backend.activate=async()=>{throw Error('uncertain');};const uncertain=await reconcileContextAdapter(proposal,backend);
  assert.equal(uncertain.verified,false);assert.equal(uncertain.phase,'activation_pending_reconciliation');assert.equal(uncertain.reconcile_actual_state,true);assert.equal(retired,false);
});

test('REL-CTX-023: a checkpoint from an earlier contract cannot establish current state',t=>{
  const w=workspace(t),engine=makeController(distributed.config,()=>target);
  engine.compose(w.registration,event('prompt'),fixedTime);
  const file=ownedState(w.owned,'test-chat'),prior=JSON.parse(fs.readFileSync(file,'utf8'));
  delete prior.session_state.session_contract;
  const bytes=JSON.stringify(prior);fs.writeFileSync(file,bytes);
  for(const name of ['snapshot','prompt']){
    const result=engine.compose(w.registration,event(name),fixedTime).context;
    assert.notEqual(result.status,'available');assert.deepEqual(result.receipts,[]);
    assert.equal(fs.readFileSync(file,'utf8'),bytes);
  }
});

// KP-11/KP-14 governed record declarations on abstract fixtures (K-03, K-04, K-06, K-07, K-11 to K-15).
const {runKnowledgeCLI}=require('../dist/operations/oop-knowledge.js');
const fence='`'.repeat(3);
function knowledgeStore(w,profiles={'a.md':['KP-A','domain-a',['a1','a2']],'b.md':['KP-B','domain-b',['b1']]}){
  fs.mkdirSync(path.join(w.operations,'knowledge'),{recursive:true});
  for(const [name,[id,domain,steps]] of Object.entries(profiles))fs.writeFileSync(path.join(w.operations,'knowledge',name),'# Method\n\n'+fence+'oop-profile\n'+JSON.stringify({id,revision:1,domains:[domain],
    applies_when:[{levels:['G2','G3','G4']}],steps:steps.map(step_id=>({step_id,kind:'check',criticality:'mandatory',evidence_kind:'observation',text:'Check '+step_id+'.'})),
    sources:[],staleness_triggers:[],format:1,provenance:{kind:'retained_source',plans:[],research:[],source_refs:['fixture://method']}})+'\n'+fence+'\n');
  assert.equal(runKnowledgeCLI(['index',w.operations,'--write']).exitCode,0);
  return JSON.parse(fs.readFileSync(path.join(w.operations,'oop-knowledge-index.json'),'utf8'));
}
const declare=(index,ids,steps={})=>ids.map(id=>{const e=index.profiles.find(p=>p.id===id);
  return {id,revision:1,content_identity:e.content_identity,disposition:'applied',steps:steps[id]??[]};});
function governed(engine,w,overrides){
  const current=engine.compose(w.registration,event('prompt'),fixedTime).context;
  return {current,submit:(fields,request_id='request-1',base=current)=>engine.compose(w.registration,bindRecord(w,record(base,{request_id,state:'planning',level:'G2',facets:['managed_change'],relation:'independent',...overrides,...fields})),fixedTime).context};
}
test('REL-CTX-024: governed records require a knowledge declaration and the controller sets knowledge evidence',t=>{
  const w=workspace(t),index=knowledgeStore(w),engine=makeController(distributed.config,()=>target);
  const {submit}=governed(engine,w);
  const facetOnly=submit({facets:['knowledge_profiles']});
  assert.equal(facetOnly.status,'knowledge_declaration_missing');assert.notEqual(facetOnly.receipt?.disposition,'accepted');assert.ok(facetOnly.diagnostic.remedy.includes('facet alone'));
  const current=engine.compose(w.registration,event('snapshot'),fixedTime).context;
  assert.equal(engine.compose(w.registration,record(current,{work_item:'WI-1',domains:['domain-a'],knowledge:{profiles:[]}}),fixedTime).context.status,'invalid_record');
  const accepted=submit({work_item:'WI-1',domains:['domain-a','domain-b'],knowledge:{profiles:declare(index,['KP-A','KP-B'])}},'request-2');
  assert.equal(accepted.status,'record_accepted');assert.equal(accepted.receipt.knowledge.status,'verified');assert.equal(accepted.receipt.work_item,'WI-1');
  assert.deepEqual(accepted.receipt.knowledge.profiles.map(p=>p.locator),['knowledge/a.md','knowledge/b.md']);
});
test('REL-CTX-046: governed work classifies correlated human input before using it',t=>{
  const w=workspace(t),index=knowledgeStore(w),engine=makeController(distributed.config,()=>target);
  const {current,submit}=governed(engine,w,{work_item:'WI-1',domains:['domain-a'],knowledge:{profiles:declare(index,['KP-A'])}});
  const opened=submit({interaction:{question:'q1',question_turn:current.turn,status:'pending',channel:'in_turn',
    controls:['free_text'],expires_at:Date.now()+60000}});
  assert.equal(opened.receipt.interaction.status,'pending');
  const answer=bindRecord(w,record(opened,{request_id:'reply',state:'planning',level:'G2',facets:['managed_change'],
    relation:'clarification',work_item:'WI-1',domains:['domain-a'],knowledge:{profiles:declare(index,['KP-A'])},
    interaction:{question:'q1',question_turn:current.turn,status:'answered',input_ref:'reply-1'}}));
  const missing=engine.compose(w.registration,answer,fixedTime).context;
  assert.equal(missing.status,'knowledge_input_missing');
  assert.deepEqual(missing.diagnostic.items,['reply-1']);
  answer.knowledge.record_identity=rebind(w,answer.knowledge.record_ref,record=>{
    record.input_coverage.push({id:'reply-1',source_ref:'fixture://reply',observed_at:fixedTime.toISOString(),
      basis:'runtime_declared',status:'classified',event_refs:['reply-information']});
    record.events.push({id:'reply-information',input_ref:'reply-1',kind:'information',statement:'Use the demonstration scope.',
      source_ref:'fixture://reply',observed_at:fixedTime.toISOString(),affected_profiles:[]});
  });
  const resolved=engine.compose(w.registration,answer,fixedTime).context;
  assert.equal(resolved.receipt.interaction.input_ref,'reply-1');
  assert.equal(resolved.receipt.knowledge.status,'verified');
});
test('REL-CTX-025: applicable profiles and unknown domains are computed from the derived index',t=>{
  const w=workspace(t),index=knowledgeStore(w),engine=makeController(distributed.config,()=>target);
  const {submit}=governed(engine,w,{work_item:'WI-1'});
  const missing=submit({domains:['domain-a','domain-b'],knowledge:{profiles:declare(index,['KP-A'])}});
  assert.equal(missing.status,'knowledge_profile_missing_declaration');assert.deepEqual(missing.diagnostic.items,['knowledge_profile_missing_declaration:KP-B@1']);
  const unknown=submit({domains:['domain-a','domain-c'],knowledge:{profiles:declare(index,['KP-A'])}},'request-2');
  assert.equal(unknown.status,'knowledge_domain_unknown');
  const declared=submit({domains:['domain-a','domain-c'],knowledge:{profiles:declare(index,['KP-A']),missing_domains:[{domain:'domain-c',gap_ref:'GAP-1'}]}},'request-3');
  assert.equal(declared.status,'record_accepted');
  const excluded=governed(engine,w,{work_item:'WI-2'}).submit({subject:'subject-2',relation:'continuation',domains:['domain-a','domain-b'],knowledge:{profiles:[...declare(index,['KP-A']),{...declare(index,['KP-B'])[0],disposition:'not_applicable',reason:'Outside actual scope.'}]}},'request-4');
  assert.equal(excluded.status,'record_accepted');
});
test('REL-CTX-026: content identity mismatches, stale indexes and unreadable stores are explicit',t=>{
  const w=workspace(t),index=knowledgeStore(w),engine=makeController(distributed.config,()=>target);
  const {submit}=governed(engine,w,{work_item:'WI-1',domains:['domain-a']});
  const wrong=submit({knowledge:{profiles:[{...declare(index,['KP-A'])[0],content_identity:'sha256:'+'0'.repeat(64)}]}});
  assert.equal(wrong.status,'knowledge_identity_mismatch');
  fs.appendFileSync(path.join(w.operations,'knowledge','a.md'),'Changed after indexing.\n');
  const stale=submit({knowledge:{profiles:declare(index,['KP-A'])}},'request-2');
  assert.equal(stale.status,'knowledge_identity_mismatch');assert.ok(stale.diagnostic.items[0].endsWith('index_stale'));
  fs.writeFileSync(path.join(w.operations,'oop-knowledge-index.json'),'{not json');
  const unverified=submit({knowledge:{profiles:declare(index,['KP-A'])}},'request-3');
  assert.equal(unverified.status,'knowledge_index_incompatible');
});
test('REL-CTX-027: execution and verification records gate required step dispositions',t=>{
  const w=workspace(t),index=knowledgeStore(w,{'a.md':['KP-A','domain-a',['a1','a2']]}),engine=makeController(distributed.config,()=>target);
  const {submit}=governed(engine,w,{work_item:'WI-1',domains:['domain-a']});
  assert.equal(submit({knowledge:{profiles:declare(index,['KP-A'])}}).status,'record_accepted');
  let current=engine.compose(w.registration,event('snapshot'),fixedTime).context;
  const go=(state,steps,request_id)=>engine.compose(w.registration,bindRecord(w,record(current,{request_id,state,level:'G2',facets:['managed_change'],relation:'continuation',work_item:'WI-1',domains:['domain-a'],knowledge:{profiles:declare(index,['KP-A'],{'KP-A':steps})}})),fixedTime).context;
  const absent=go('execution',[{step_id:'a1',disposition:'planned'}],'request-2');
  assert.equal(absent.status,'knowledge_step_incomplete');assert.deepEqual(absent.diagnostic.items,['knowledge_step_incomplete:KP-A#a2:absent']);
  const executing=go('execution',[{step_id:'a1',disposition:'planned'},{step_id:'a2',disposition:'applied'}],'request-3');
  assert.equal(executing.status,'knowledge_plan_invalid');
  assert.equal(engine.compose(w.registration,event('snapshot'),fixedTime).context.version,current.version);
});
test('REL-CTX-028: snapshot, obligations by reference, procedure by identity and rejection diagnostics in command output',t=>{
  const w=workspace(t),index=knowledgeStore(w),installed=installTemplate(w);
  stageTool(w,'nodejs');
  assert.equal(installed.call('native',event('prompt')).status,0);
  const current=JSON.parse(installed.call('snapshot',event('snapshot')).stdout).context;
  const base=record(current,{state:'planning',level:'G2',facets:['managed_change'],work_item:'WI-1',domains:['domain-a','domain-b']});
  const rejected=installed.call('record',{...base,knowledge:{profiles:declare(index,['KP-A'])}});
  assert.equal(rejected.status,1);assert.equal(JSON.parse(rejected.stdout).context.status,'knowledge_profile_missing_declaration');
  assert.equal(JSON.parse(rejected.stdout).context.diagnostic.code,'knowledge_profile_missing_declaration');
  assert.equal(fs.existsSync(path.join(w.owned,'oop-enforce-errors.jsonl')),false);
  const accepted=installed.call('record',{...base,request_id:'request-2',knowledge:{profiles:declare(index,['KP-A','KP-B'])}});
  assert.equal(accepted.status,0,accepted.stdout);
  const snapshot=JSON.parse(installed.call('snapshot',event('snapshot')).stdout).context;
  assert.equal(snapshot.subjects[0].knowledge.status,'verified');assert.equal(snapshot.subjects[0].work_item,'WI-1');
  const output=JSON.parse(accepted.stdout),message=output.context;
  assert.equal(message.knowledge_obligations.subjects[0].work_item,'WI-1');
  assert.ok(message.knowledge_obligations.validator.args[0].endsWith(path.join('operations','oop-knowledge.js')));
  assert.ok(message.knowledge_obligations.obligations.some(item=>item.includes('attributable owner decision')));
  assert.ok(!accepted.stdout.includes('Check a1.'),'profile text is never delivered in context');
  assert.equal(message.procedure.errors_ack,undefined);assert.equal(message.procedure.interface,'oop-context-1');assert.equal(message.procedure.submission.example.turn,message.turn);
  assert.ok(Buffer.byteLength(output.additionalContext)<8192,'direct additionalContext is a bounded brief reference');
  assert.match(output.additionalContext,/Read context[.]brief[.]text/);
});

test('REL-CTX-029: session opening reports the repository-scoped operations binding without blocking or repairing',t=>{
  const w=workspace(t);
  const selected=fixtureGit();
  const managed=stageTool(w,'git',{resolved_version:'fixture-build',version_output:selected.version_output});
  const engine=makeController(distributed.config,()=>target,(executable,args,options)=>{
    assert.equal(executable,managed.executable);
    return spawnSync(selected.executable,args,options);
  });
  const git=(...args)=>{const run=spawnSync('git',['-C',w.operations,...args],{encoding:'utf8'});assert.equal(run.status,0,run.stderr);return run.stdout.trim();};
  assert.equal(engine.compose(w.registration,event('session_open'),fixedTime).context.operations_binding.status,'not_recorded');
  git('init','-q');git('config','--local','remote.origin.url',w.configuration.operations.repository);git('config','--local','user.name','machine-owner');git('config','--local','user.email','owner@example.invalid');
  const entries=[{entry:'canonical_remote',key:'remote.origin.url'},{entry:'author_name',key:'user.name',value:'machine-owner'},{entry:'author_email',key:'user.email',value:'owner@example.invalid'},
    {entry:'transport_authentication',key:'core.sshCommand',value:'ssh -i "/private/common/credential" -o IdentitiesOnly=yes -o IdentityAgent=none'}];
  const registration={...w.registration,operations_binding:{profile:'git',entries}};
  let binding=engine.compose(registration,event('session_open'),fixedTime).context.operations_binding;
  assert.equal(binding.status,'drift');assert.deepEqual(binding.items,[{entry:'transport_authentication',expected:'recorded value',observed:'absent'}]);
  git('config','--local','core.sshCommand',entries[3].value);
  assert.equal(engine.compose(registration,event('session_open'),fixedTime).context.operations_binding.status,'verified');
  git('config','--local','user.email','other@example.invalid');
  binding=engine.compose(registration,event('session_open'),fixedTime).context.operations_binding;
  assert.equal(binding.status,'drift');assert.equal(binding.items[0].observed,'different');assert.ok(!JSON.stringify(binding).includes('other@example.invalid'));
  assert.equal(git('config','--local','--get','user.email'),'other@example.invalid','the controller never repairs');
  assert.equal(engine.compose({...w.registration,operations_binding:{profile:'unknown',entries}},event('session_open'),fixedTime).context.operations_binding.status,'unavailable');
  assert.equal(engine.compose(registration,event('snapshot'),fixedTime).context.operations_binding,undefined);
});

test('REL-CTX-030: dated session keys are filename-safe and old state is never loaded',t=>{
  const w=workspace(t),engine=makeController(distributed.config,()=>target);
  const old=path.join(w.owned,'context');fs.mkdirSync(old);
  const earlier=path.join(old,'observed-chat.json'),oldBytes='{"sequence":12}';
  fs.writeFileSync(earlier,oldBytes);
  for(const chat of ['abc-123','CON','question:one','observed-chat']){
    const result=engine.compose(w.registration,event('prompt',chat),fixedTime).context;
    assert.equal(result.status,'available',JSON.stringify(result.diagnostic));
    assert.equal(result.turn,1);
    const file=ownedState(w.owned,chat);
    assert.ok(fs.existsSync(file));
    assert.ok(fs.readFileSync(file,'utf8').split('\n').every(line=>Buffer.byteLength(line)<=4096));
  }
  assert.equal(fs.readFileSync(earlier,'utf8'),oldBytes);
  assert.deepEqual(fs.readdirSync(old),['observed-chat.json']);
});
test('REL-CTX-031: native path vocabularies reject ambiguous and malformed spellings',()=>{
  const win=runtimePaths('drive'),posix=runtimePaths('rooted');
  assert.equal(win.native('C:/W/proj'),'C:\\W\\proj');
  assert.equal(win.native('C:/W/proj/'),'C:\\W\\proj');
  assert.equal(win.native('\\\\server\\share\\proj'),'\\\\server\\share\\proj');
  assert.equal(win.native('\\\\?\\C:\\W\\proj'),'C:\\W\\proj');
  assert.equal(posix.native('/work/proj'),'/work/proj');
  assert.equal(posix.native('/work/proj/'),'/work/proj');
  assert.equal(posix.native('/work/name\\..\\part'),'/work/name\\..\\part');
  assert.equal(win.inside('C:/work','D:/work/proj'),false);
  assert.equal(posix.inside('/work','/workspace'),false);
  assert.equal(posix.inside('/work','/work',true),false);
  for(const [raw,rule] of [['C:Wproj','drive_relative'],['/c/W/proj','root_relative'],['\\W\\proj','root_relative'],['W/proj','not_absolute'],['C:/W/../other','dot_segment'],['C:/W/'+String.fromCharCode(0),'malformed']])
    assert.throws(()=>win.native(raw,'cwd'),e=>e.pathDiagnostic.items[0].rule===rule,raw);
  assert.throws(()=>posix.native('C:/W/proj'),e=>e.pathDiagnostic.items[0].rule==='foreign_platform');
});

test('REL-CTX-032: only explicit owned mappings translate foreign paths without native redirection',()=>{
  const win=runtimePaths('drive'),posix=runtimePaths('rooted');
  const mappings=win.mappings([{from:'/c/',to:'C:/'},{from:'/cygdrive/d/',to:'D:/'}]);
  assert.equal(win.resolve('/c/W/proj','cwd',mappings),'C:\\W\\proj');
  assert.equal(win.resolve('/c','cwd',mappings),'C:\\');
  assert.equal(win.resolve('/cygdrive/d/W/proj','cwd',mappings),'D:\\W\\proj');
  assert.throws(()=>win.resolve('/mnt/c/W/proj','cwd',mappings),e=>e.pathDiagnostic.items[0].rule==='mapping_required');
  const custom=posix.mappings([{from:'C:/',to:'/custom/drives/c'}]);
  assert.equal(posix.resolve('C:/W/proj','cwd',custom),'/custom/drives/c/W/proj');
  assert.equal(posix.resolve('c:\\W\\proj','cwd',custom),'/custom/drives/c/W/proj');
  assert.equal(posix.resolve('\\\\?\\C:\\W\\proj','cwd',custom),'/custom/drives/c/W/proj');
  assert.throws(()=>posix.resolve('C:\\W\\..\\other','cwd',custom),e=>e.pathDiagnostic.items[0].rule==='dot_segment');
  assert.throws(()=>win.resolve('/c/name\\part','cwd',mappings),e=>e.pathDiagnostic.items[0].rule==='unrepresentable_path');
  assert.throws(()=>posix.mappings([{from:'C:/',to:'/first'},{from:'c:/nested',to:'/second'}]),
    e=>e.pathDiagnostic.items[0].rule==='overlapping_prefixes');
  assert.equal(posix.resolve('/c/W/proj','cwd',posix.mappings([{from:'/c/',to:'/other'}])),'/c/W/proj');
  for(const entries of [[{from:'/c/',to:'C:relative'}],[{from:'/c/',to:'C:/'},{from:'/c/nested/',to:'D:/'}],Array(17).fill({from:'/c/',to:'C:/'})])assert.throws(()=>win.mappings(entries));
  assert.throws(()=>win.resolve('/c/W/../other','cwd',mappings));
  assert.throws(()=>win.resolve('\\c\\W','cwd',mappings),e=>e.pathDiagnostic.items[0].rule==='root_relative');
  assert.throws(()=>win.resolve('C:W','cwd',mappings),e=>e.pathDiagnostic.items[0].rule==='drive_relative');
});

test('REL-CTX-033: stdin path rejection keeps safe field diagnostics and current state',t=>{
  const w=workspace(t),installed=installTemplate(w);
  const opened=(installed.call('native',event('prompt')),JSON.parse(installed.call('snapshot',event('snapshot')).stdout).context);
  assert.equal(opened.status,'available');
  const cases=[{cwd:'relative',code:'invalid_path',rule:'not_absolute'},{cwd:path.dirname(w.root),code:'wrong_workspace',rule:'workspace_containment'}];
  for(const {cwd,code,rule} of cases){
    const run=installed.call('snapshot',{...event('snapshot'),cwd}),result=JSON.parse(run.stdout).context;
    assert.equal(run.status,1);assert.equal(result.status,'context_unavailable');assert.equal(result.diagnostic.code,code);
    assert.equal(result.diagnostic.items[0].field,'cwd');assert.equal(result.diagnostic.items[0].rule,rule);
    for(const key of ['field','rule','expected','received'])assert.ok(Object.hasOwn(result.diagnostic.items[0],key));
    assert.ok(!JSON.stringify(result.diagnostic).includes(w.root));
  }
  const next=JSON.parse(installed.call('snapshot',event('snapshot')).stdout).context;
  assert.equal(next.turn,opened.turn);assert.equal(next.version,opened.version);
  if(process.platform==='win32'){
    const run=installed.call('snapshot',{...event('snapshot'),cwd:w.root.slice(2)});
    assert.equal(JSON.parse(run.stdout).context.diagnostic.items[0].rule,'root_relative');
  }
});

test('REL-CTX-034: mapped cwd remains bounded by the owned workspace and event cannot configure mappings',t=>{
  const w=workspace(t),installed=installTemplate(w),win=process.platform==='win32';
  const from=win?'/fixture/':'Z:/';
  const registration={...w.registration,path_mappings:[{from,to:w.root}]};
  fs.writeFileSync(w.locator,JSON.stringify(runtimeDocument(registration)));
  installed.call('native',event('prompt'));
  const result=JSON.parse(installed.call('snapshot',{...event('snapshot'),cwd:from}).stdout).context;
  assert.equal(result.status,'available');assert.equal(result.workspace.cwd,w.root);
  fs.writeFileSync(w.locator,JSON.stringify(runtimeDocument({...registration,project_root:from,owned_scope:from+'.priv/runtime-runtime'})));
  assert.equal(JSON.parse(installed.call('snapshot',{...event('snapshot'),cwd:from}).stdout).context.status,'available');
  fs.writeFileSync(w.locator,JSON.stringify(runtimeDocument({...registration,instruction_sources:{organization:'relative-instructions'}})));
  assert.equal(JSON.parse(installed.call('snapshot',event('snapshot')).stdout).context.diagnostic.items[0].field,'registration.instruction_sources.organization');
  fs.writeFileSync(w.locator,JSON.stringify(runtimeDocument(registration)));
  assert.equal(JSON.parse(installed.call('snapshot',{...event('snapshot'),cwd:from+'../other'}).stdout).context.diagnostic.items[0].rule,'dot_segment');
  const invalid=JSON.parse(installed.call('snapshot',{...event('snapshot'),path_mappings:[{from,to:path.dirname(w.root)}]}).stdout).context;
  assert.equal(invalid.status,'invalid_event');
  fs.writeFileSync(w.locator,JSON.stringify(runtimeDocument({...registration,path_mappings:[{from,to:path.dirname(w.root)}]})));
  assert.equal(JSON.parse(installed.call('snapshot',{...event('snapshot'),cwd:from}).stdout).context.diagnostic.code,'wrong_workspace');
});

test('REL-CTX-035: root and registration path failures preserve alias rejection and safe diagnostics',t=>{
  const w=workspace(t),installed=installTemplate(w);
  const run=spawnSync(process.execPath,[enginePath,'relative-root','snapshot'],{input:JSON.stringify(event('snapshot')),encoding:'utf8'});
  assert.equal(JSON.parse(run.stdout).context.diagnostic.items[0].field,'runtime_root');
  fs.writeFileSync(w.locator,JSON.stringify({format:1,runtime:{...runtimeDocument(w.registration).runtime,project_root:'relative-project'}}));
  const invalid=JSON.parse(installed.call('snapshot',event('snapshot')).stdout).context;
  assert.equal(invalid.diagnostic.code,'registration_invalid');
  const link=path.join(w.root,'alias');
  try {fs.symlinkSync(w.owned,link,process.platform==='win32'?'junction':'dir');}
  catch(error) {if(!['EPERM','EACCES','ENOTSUP'].includes(error.code))throw error;t.diagnostic('Native directory aliases are unavailable in this test environment.');return;}
  assert.throws(()=>require('./context-runtime.cjs').contextRuntime().absolute(link,'directory'),e=>e.pathDiagnostic.code==='unsafe_path');
  assert.equal(fs.realpathSync.native(link),fs.realpathSync.native(w.owned));
});

test('REL-CTX-036: checkout identity uses relative backend output and rejects a nested checkout',t=>{
  const w=workspace(t);
  const git=(...args)=>{const r=spawnSync('git',args,{encoding:'utf8'});assert.equal(r.status,0,r.stderr);return r.stdout.trimEnd();};
  git('init','--initial-branch=main',w.checkout);
  assert.equal(git('-C',w.checkout,'rev-parse','--show-cdup'),'');
  assert.equal(git('-C',w.checkout,'rev-parse','--path-format=relative','--git-dir'),'.git');
  const nested=path.join(w.checkout,'nested');fs.mkdirSync(nested);
  assert.equal(git('-C',nested,'rev-parse','--show-cdup'),'../');
  assert.throws(()=>gitSynchronize(nested,{remote:'origin',ref:'refs/heads/main',url:'unused'},undefined,fixtureGit()),/invalid_path/);
  const source=fs.readFileSync(new URL('./context-controller.cjs',import.meta.url),'utf8');
  assert.ok(!source.includes('--show-toplevel')&&!source.includes('--absolute-git-dir'));
});


test('REL-CTX-037: device namespace diagnostics precede dot segments without blocking supported extended paths',t=>{
  const win=runtimePaths('drive'),posix=runtimePaths('rooted');
  const mappings=win.mappings([{from:'/device/',to:'C:/'}]);
  for(const raw of ['\\\\.\\C:\\W\\proj','//./C:/W/proj','\\\\?\\GLOBALROOT\\Device\\Volume','//?/unsupported/../value']){
    for(const field of ['cwd','runtime_root'])for(const entries of [[],mappings])
      assert.throws(()=>win.resolve(raw,field,entries),error=>{
        assert.equal(error.pathDiagnostic.code,'invalid_path');
        assert.equal(error.pathDiagnostic.items[0].field,field);
        assert.equal(error.pathDiagnostic.items[0].rule,'device_namespace');
        assert.equal(error.pathDiagnostic.items[0].received,'string');
        assert.ok(!JSON.stringify(error.pathDiagnostic).includes(raw));return true;
      });
  }
  assert.equal(win.native('\\\\?\\C:\\W\\proj'),'C:\\W\\proj');
  assert.equal(win.native('\\\\?\\UNC\\server\\share\\proj'),'\\\\server\\share\\proj');
  assert.throws(()=>win.native('\\\\?\\C:\\W\\..\\other'),e=>e.pathDiagnostic.items[0].rule==='dot_segment');
  assert.throws(()=>posix.native('/./W/proj'),e=>e.pathDiagnostic.items[0].rule==='dot_segment');
  if(process.platform==='win32'){
    const w=workspace(t),installed=installTemplate(w);
    const result=JSON.parse(installed.call('snapshot',{...event('snapshot'),cwd:'\\\\.\\C:\\W\\proj'}).stdout).context;
    assert.equal(result.status,'context_unavailable');assert.equal(result.diagnostic.items[0].rule,'device_namespace');
    const run=spawnSync(process.execPath,[enginePath,'\\\\.\\C:\\W\\proj','snapshot'],{input:JSON.stringify(event('snapshot')),encoding:'utf8'});
    assert.equal(JSON.parse(run.stdout).context.diagnostic.items[0].rule,'device_namespace');
  }
});

// Session state stays readable under any number of governed records; repair, quarantine and diagnostics are specific.
const knowledgeChecks=require('./knowledge-records.cjs').knowledgeRecords();
const sessionFile=w=>ownedState(w.owned,'test-chat');
function rebind(w,record_ref,change){
  const file=path.join(w.operations,record_ref),document=JSON.parse(fs.readFileSync(file,'utf8'));change(document.knowledge,document);
  fs.writeFileSync(file,JSON.stringify(document));return knowledgeChecks.identity(knowledgeChecks.canonical(document.knowledge));
}
test('REL-CTX-038: 200 governed G2 records keep every invocation accepted and the session state below the compaction threshold',t=>{
  const w=workspace(t),steps=Array.from({length:24},(_,i)=>'step-'+i);
  const index=knowledgeStore(w,{'a.md':['KP-A','domain-a',steps],'b.md':['KP-B','domain-b',steps],'c.md':['KP-C','domain-c',steps]}),engine=makeController(distributed.config,()=>target);
  let accepted=0,largest=0;
  for(let turn=0;turn<20;turn++){
    const chat='bounded-'+turn;
    const current=engine.compose(w.registration,event('prompt',chat),fixedTime).context;
    for(let n=0;n<10;n++){
      const result=engine.compose(w.registration,bindRecord(w,record(current,{chat,request_id:'r-'+turn+'-'+n,subject:'subject-'+n,state:'planning',level:'G2',facets:['managed_change'],
        work_item:'WI-'+n,domains:['domain-a','domain-b','domain-c'],knowledge:{profiles:declare(index,['KP-A','KP-B','KP-C'])},expected_version:current.version+n})),fixedTime).context;
      assert.equal(result.status,'record_accepted');accepted++;
      const document=JSON.parse(fs.readFileSync(ownedState(w.owned,chat),'utf8'));
      largest=Math.max(largest,Buffer.byteLength(JSON.stringify(document.session_state)));
    }
  }
  assert.equal(accepted,200);assert.ok(largest<=49152,'state '+largest+' bytes');
  const snapshot=engine.compose(w.registration,event('snapshot','bounded-19'),fixedTime).context;
  assert.equal(snapshot.status,'available');assert.ok(snapshot.receipts.length>0);
  for(const receipt of snapshot.receipts){assert.equal(receipt.knowledge.profiles,undefined);assert.match(receipt.knowledge.record_identity,/^sha256:/);}
  assert.equal((snapshot.session_errors??[]).some(entry=>entry.code.startsWith('session_state')),false);
});
test('REL-CTX-039: an oversized session state is compacted under the lock, verified and reported once',t=>{
  const w=workspace(t),engine=makeController(distributed.config,()=>target);let current=engine.compose(w.registration,event('prompt'),fixedTime).context;
  current=engine.compose(w.registration,record(current),fixedTime).context;
  const file=sessionFile(w),stored=JSON.parse(fs.readFileSync(file,'utf8'));
  stored.session_state.errors=Array.from({length:80},(_,i)=>({response_id:'r-'+i,code:'busy',created_at:fixedTime.toISOString(),message:'x'.repeat(1000)}));
  const before=Buffer.byteLength(JSON.stringify(stored.session_state,null,2)+'\n');
  fs.writeFileSync(file,JSON.stringify(stored));assert.ok(before>65536);
  const snapshot=engine.compose(w.registration,event('snapshot'),fixedTime).context;
  assert.equal(snapshot.status,'available');assert.equal(snapshot.turn,current.turn);assert.equal(snapshot.version,current.version);
  const notice=snapshot.session_errors.find(entry=>entry.code==='session_state_compacted');
  assert.equal(notice.before_bytes,before);assert.ok(notice.after_bytes>0&&notice.after_bytes<=65536);assert.equal(notice.limit_bytes,65536);assert.equal(notice.locator,file);
  const verified=JSON.parse(fs.readFileSync(file,'utf8'));
  assert.deepEqual(verified.revisions,stored.revisions);
  assert.equal(Buffer.byteLength(JSON.stringify(verified.session_state,null,2)+'\n'),notice.after_bytes);
  const reread=engine.compose(w.registration,event('snapshot'),fixedTime).context;
  assert.equal(reread.session_errors.filter(entry=>entry.code==='session_state_compacted').length,1);
  assert.equal(engine.compose(w.registration,record(snapshot,{request_id:'request-2',subject:'subject-2'}),fixedTime).context.status,'record_accepted');
});
test('REL-CTX-040: unidentifiable checkpoint bytes are preserved and cannot start a turn',t=>{
  const w=workspace(t),engine=makeController(distributed.config,()=>target);engine.compose(w.registration,event('prompt'),fixedTime);
  const file=sessionFile(w),bytes='{'+'"x":1,'.repeat(12000);fs.writeFileSync(file,bytes);
  const blocked=engine.compose(w.registration,event('prompt'),fixedTime).context;
  assert.equal(blocked.status,'context_unavailable');assert.equal(fs.readFileSync(file,'utf8'),bytes);
  assert.equal(engine.compose(w.registration,event('prompt','new-chat'),fixedTime).context.status,'available');
});
test('REL-CTX-041: knowledge mismatches name each field and direct continuation names its failed condition',t=>{
  const w=workspace(t),index=knowledgeStore(w,{'a.md':['KP-A','domain-a',['a1']]}),engine=makeController(distributed.config,()=>target);
  const {submit}=governed(engine,w,{work_item:'WI-1',domains:['domain-a']});
  assert.equal(submit({knowledge:{profiles:declare(index,['KP-A'])}}).status,'record_accepted');
  const current=engine.compose(w.registration,event('prompt','continuation-chat'),fixedTime).context;
  const peer=bindRecord(w,record(current,{chat:'continuation-chat',request_id:'request-2',state:'execution',level:'G2',facets:['managed_change'],relation:'continuation',work_item:'WI-1',domains:['domain-a'],knowledge:{profiles:declare(index,['KP-A'],{'KP-A':[{step_id:'a1',disposition:'applied'}]})}}));
  peer.knowledge.record_identity=rebind(w,peer.knowledge.record_ref,record=>{record.installation_uid='other-install';});
  const direct=engine.compose(w.registration,peer,fixedTime).context;
  assert.equal(direct.status,'stale_or_invalid_transition');assert.equal(direct.diagnostic.current.continuation.condition,'record_installation_mismatch');
  assert.match(direct.diagnostic.current.continuation.remedy,/installation_uid/);
  const planning=engine.compose(w.registration,{...peer,state:'planning',request_id:'request-3'},fixedTime).context;
  assert.equal(planning.status,'knowledge_record_mismatch');assert.deepEqual(planning.diagnostic.items,['installation_uid']);
  assert.deepEqual(planning.diagnostic.details[0],{field:'installation_uid',rule:'R04: record.installation_uid is the installation submitting this record',expected:'install',received:'other-install'});
  peer.knowledge.record_identity=rebind(w,peer.knowledge.record_ref,record=>{record.installation_uid='install';});
  assert.equal(engine.compose(w.registration,{...peer,request_id:'request-4'},fixedTime).context.status,'request_input_pending');
});
test('REL-CTX-042: automated notices cover the current input and earlier schemas cannot authorize it',t=>{
  const w=workspace(t),index=knowledgeStore(w,{'a.md':['KP-A','domain-a',['a1']]}),engine=makeController(distributed.config,()=>target);
  const current=engine.compose(w.registration,event('prompt'),fixedTime).context;
  const notice=bindRecord(w,record(current,{state:'planning',level:'G2',facets:['managed_change'],work_item:'WI-1',domains:['domain-a'],knowledge:{profiles:declare(index,['KP-A'])}}));
  const input=current.knowledge_input.reference;
  notice.knowledge.record_identity=rebind(w,notice.knowledge.record_ref,record=>{
    record.input_coverage=[{id:input,source_ref:'fixture://notice',observed_at:'2026-01-02T00:00:00Z',basis:'native_event',status:'runtime_notice',event_refs:[],reason:'Automated completion notice without owner content.'}];record.events=[];});
  assert.equal(engine.compose(w.registration,notice,fixedTime).context.status,'record_accepted');
  const legacy={...notice,request_id:'request-2',subject:'subject-2',expected_version:notice.expected_version+1};
  legacy.knowledge={...legacy.knowledge,record_identity:rebind(w,notice.knowledge.record_ref,record=>{record.format=2;})};
  const historical=engine.compose(w.registration,legacy,fixedTime).context;
  assert.equal(historical.status,'knowledge_record_invalid');assert.ok(historical.diagnostic.items.some(item=>String(item?.item??item?.field??item).includes('format')));
});
