import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {requestFixture} from './fixtures/request-runtime.mjs';

const observe=(number,title,fn)=>test('REL-ROOT-'+String(number).padStart(3,'0')+': '+title,fn);
const latest=f=>f.read(f.requestFile()).revisions.at(-1);
const record=(f,fields={})=>f.parse(f.invoke('record',{
  ...f.base,request_id:'record-1',expected_version:latest(f).revision,relation:'independent',...fields
})).context;
const snapshot=f=>f.parse(f.invoke('snapshot',{event:'snapshot',chat:f.base.chat}));
const finalize=(f,expected_version=latest(f).revision)=>f.parse(f.invoke('finalize',{
  event:'finalize',chat:f.base.chat,request:1,expected_version
})).context;

observe(1,'root-first entry requires the owned runtime root and the exact command',t=>{
  const f=requestFixture(t);
  const input={event:'diagnose'};
  assert.equal(f.invoke('diagnose',input).status,0);
  assert.notEqual(f.invokeArgs(['diagnose',f.root],input).status,0);
  assert.notEqual(f.invokeArgs([f.workspace,'diagnose'],input).status,0);
  assert.equal(fs.existsSync(f.sessions),false);
});

observe(3,'an adapter decoder failure has no request side effects',t=>{
  const f=requestFixture(t);
  fs.writeFileSync(f.adapter,f.requestAdapterSource.replace('if(raw.ephemeral) return null;', 'throw Error("fixture decoder failure");'));
  const failed=f.prompt('bad','Do not retain this content.');
  assert.notEqual(failed.status,0);
  assert.match(failed.stderr,/adapter_execution_failed/);
  assert.equal(fs.existsSync(f.sessions),false);
});

observe(6,'a rejected record diagnoses fields without echoing their submitted value',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Inspect the file.').status,0);
  const before=latest(f);
  const result=record(f,{subject:'untrusted free text',related_ticket:'also invalid'});
  assert.equal(result.status,'invalid_record');
  assert.deepEqual(result.diagnostic.items.map(item=>item.field).sort(),['related_ticket','subject']);
  assert.doesNotMatch(JSON.stringify(result.diagnostic),/untrusted free text|also invalid/);
  assert.deepEqual(latest(f),before);
});

observe(7,'a stale record reports the current revision and leaves the request unchanged',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Inspect the file.').status,0);
  const first=record(f);
  const before=latest(f);
  const rejected=record(f,{request_id:'stale',expected_version:first.receipt.version-1});
  assert.equal(rejected.status,'stale_or_invalid_transition');
  assert.equal(rejected.diagnostic.current.version,first.receipt.version);
  assert.ok(rejected.diagnostic.items.some(item=>item.field==='expected_version'));
  assert.deepEqual(latest(f),before);
});

observe(10,'a prompt bound to another workspace does not allocate a request',t=>{
  const f=requestFixture(t);
  const foreign=f.prompt('wrong','Wrong workspace.',{workspace:path.dirname(f.workspace)});
  assert.match(foreign.stdout||foreign.stderr,/unavailable|binding|workspace/i);
  const files=fs.existsSync(f.sessions)?fs.readdirSync(f.sessions,{recursive:true}):[];
  assert.equal(files.some(file=>/(^|[\\/])R[1-9][0-9]*[.]json$/.test(file)),false);
});

observe(14,'a snapshot without a request has no request allocation',t=>{
  const f=requestFixture(t);
  const result=snapshot(f);
  assert.notEqual(result.context.status,'record_accepted');
  assert.equal(fs.existsSync(f.sessions),false);
});

observe(17,'a contended history lock preserves the existing request and lock',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Inspect the file.').status,0);
  const file=f.requestFile();
  const before=fs.readFileSync(file);
  const lock=path.join(f.sessions,'.history.lock');
  const held=JSON.stringify({owner:'fixture-holder'});
  fs.writeFileSync(lock,held);
  t.after(()=>fs.rmSync(lock,{force:true}));
  const result=f.invoke('record',{...f.base,request_id:'blocked',expected_version:1,relation:'independent'});
  assert.notEqual(result.status,0);
  assert.deepEqual(fs.readFileSync(file),before);
  assert.equal(fs.readFileSync(lock,'utf8'),held);
});

observe(18,'unavailable request storage yields a bounded recovery response',t=>{
  const f=requestFixture(t);
  fs.writeFileSync(f.sessions,'A file occupies the sessions path.');
  const result=f.prompt('first','Inspect the file.');
  assert.equal(fs.readFileSync(f.sessions,'utf8'),'A file occupies the sessions path.');
  const response=result.stdout||result.stderr;
  assert.ok(response.length>0&&response.length<8192);
  assert.match(response,/unavailable|unsafe_path|invalid_path|unsafe_state/i);
});

observe(20,'native brief directives and direct responses fit the delivery byte ceilings',t=>{
  const f=requestFixture(t);
  const budget=JSON.parse(fs.readFileSync(new URL('./fixtures/controller-budgets.json',import.meta.url)));
  const check=(name,text)=>assert.ok(Buffer.byteLength(text)<=budget.scenarios[name].max_bytes,
    name+' was '+Buffer.byteLength(text)+' bytes');
  const native=f.prompt('first','Check a report.');
  assert.equal(native.status,0,native.stderr);
  check('native_instruction',f.parse(native).additionalContext);
  const before=latest(f);
  check('native_response_file',JSON.stringify(before.context.brief));
  const result=f.invoke('record',{...f.base,request_id:'first',expected_version:before.revision,relation:'independent'});
  assert.equal(result.status,0,result.stderr);
  check('record_accepted',result.stdout);
  const rejected=f.invoke('record',{...f.base,request_id:'stale',expected_version:1,relation:'independent'});
  assert.notEqual(rejected.status,0);
  check('record_rejected',rejected.stdout);
  const status=f.invoke('snapshot',{event:'snapshot',chat:f.base.chat});
  assert.equal(status.status,0,status.stderr);
  check('snapshot',status.stdout);
});

observe(21,'the direct record and snapshot resolve to the same exact brief',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Inspect the result.').status,0);
  const accepted=f.parse(f.invoke('record',{...f.base,request_id:'result',expected_version:1,relation:'independent'}));
  const current=snapshot(f);
  assert.equal(accepted.context.receipt.disposition,'accepted');
  assert.equal(current.additionalContext,accepted.additionalContext);
  assert.equal(current.context.version,accepted.context.receipt.version);
  assert.match(current.additionalContext,new RegExp(latest(f).response_id));
});

observe(31,'duplicate submissions do not enqueue a new prompt or create a review obligation',t=>{
  const f=requestFixture(t);
  const original=f.prompt('first','Inspect the result.');
  assert.equal(original.status,0,original.stderr);
  const before=f.read(f.requestFile());
  const replay=f.prompt('first','Inspect the result.');
  assert.equal(replay.status,0,replay.stderr);
  const after=f.read(f.requestFile());
  assert.equal(after.revision,before.revision);
  assert.equal(after.session_state.exchanges,before.session_state.exchanges);
  assert.deepEqual(after.session_state.request_queue,before.session_state.request_queue);
  assert.deepEqual(after.session_state.continuity_obligations,before.session_state.continuity_obligations);
});

observe(33,'a retained brief remains fetchable by its original exact revision',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Inspect the result.').status,0);
  const original=latest(f);
  assert.equal(record(f).receipt.disposition,'accepted');
  const input={event:'acquire',chat:f.base.chat,request:1,revision:original.revision,target:original.response_id,offset:0};
  const current=f.parse(f.invoke('acquire',input));
  assert.equal(current.status,'context_changed');
  const archived=f.parse(f.invoke('acquire',{...input,historical:true}));
  assert.ok(['partial','complete'].includes(archived.status),JSON.stringify(archived));
});

observe(36,'unsupported native admission and operation notifications cannot create request state',t=>{
  const f=requestFixture(t);
  for(const name of ['admission','operation_entry','operation_completion','notice_delivery','continuity_delivery']){
    const native=f.native(name,'unsupported','Unrecognized native input.');
    assert.notEqual(native.status,0,name);
    const direct=f.invoke(name,{event:name,chat:f.base.chat});
    assert.notEqual(direct.status,0,name);
  }
  assert.equal(fs.existsSync(f.sessions),false);
});

observe(44,'a pending follow-up prevents finalization of the previous verification',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Inspect the result.').status,0);
  assert.equal(record(f).receipt.disposition,'accepted');
  const previous=latest(f).revision;
  assert.equal(f.prompt('followup','Check a second detail.').status,0);
  assert.equal(finalize(f,previous).finalization.reason,'request_revision_unverified');
  assert.equal(finalize(f).finalization.reason,'classify_pending_input');
  assert.equal(latest(f).lifecycle,'active');
});

observe(48,'a closed request refuses new records and an eligible prompt opens the next request',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Inspect the result.').status,0);
  assert.equal(record(f).receipt.disposition,'accepted');
  assert.equal(finalize(f).finalization.decision,'release');
  const closed=latest(f);
  const result=f.invoke('record',{...f.base,request_id:'after-close',expected_version:closed.revision,relation:'continuation'});
  assert.notEqual(result.status,0);
  assert.deepEqual(latest(f),closed);
  assert.equal(f.prompt('second','Inspect a different result.').status,0);
  assert.equal(f.read(f.requestFile(2)).revisions[0].state,'intake');
});

observe(50,'one submission identity rejects a different prompt',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Original request.').status,0);
  const before=latest(f);
  const conflict=f.prompt('first','Changed request.');
  assert.match(conflict.stdout||conflict.stderr,/conflict/i);
  assert.equal(latest(f).revision,before.revision);
});

observe(59,'the writer assigns the request number without a native ordering counter',t=>{
  const f=requestFixture(t);
  const first=f.prompt('first','Inspect the result.',{correlation:'arbitrary-host-id'});
  assert.equal(first.status,0,first.stderr);
  assert.equal(latest(f).request,1);
  assert.deepEqual(fs.readdirSync(f.soleSession()),['R1.json']);
});

observe(72,'adapter diagnosis separates administrative binding from native dispatch evidence',t=>{
  const f=requestFixture(t);
  const diagnosed=f.parse(f.invoke('diagnose',{event:'diagnose'}));
  assert.equal(diagnosed.binding,'verified');
  assert.equal(diagnosed.session_provenance.native_dispatch,'unverified');
  assert.deepEqual(diagnosed.request_adapter.events.sort(),['finalizing','new_session','prompt']);
  assert.equal(fs.existsSync(f.sessions),false);
});

observe(2,'a valid request adapter can serve two independently scoped sessions',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('one','First work item.').status,0);
  const a=f.requestFile();
  const original=fs.readFileSync(a);
  assert.equal(f.prompt('one','Second work item.',{chat:'peer'}).status,0);
  const directories=fs.readdirSync(f.sessions).filter(name=>!name.startsWith('.'));
  assert.equal(directories.length,2);
  assert.deepEqual(fs.readFileSync(a),original);
  const other=directories.map(name=>path.join(f.sessions,name,'R1.json')).find(file=>file!==a);
  assert.equal(f.read(other).session,'peer');
});

observe(23,'native finalizing rejects a different dispatch and lets the known request finish directly',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Inspect the file.').status,0);
  assert.equal(record(f).receipt.disposition,'accepted');
  const before=latest(f);
  const finish=f.parse(f.native('Finish','unrelated',undefined));
  assert.equal(finish.decision,'block');
  assert.match(finish.reason,/^This is an automated internal message for the runtime[.]/);
  assert.match(finish.reason,/request_revision_unverified/);
  assert.equal(latest(f).revision,before.revision);
  assert.equal(finalize(f).finalization.decision,'release');
});

observe(32,'the English brief states the reserve rule with a conditional handoff',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Inspect the file.').status,0);
  const preamble=latest(f).context.brief.text.split('ORIENTATION AND HISTORY')[0];
  assert.match(preamble,/at or below 15% triggers a continuity decision/);
  assert.match(preamble,/Prepare a prompt for a new session/);
  assert.match(preamble,/silence or elapsed time supplies no choice/);
  assert.equal(latest(f).context.continuity_obligations?.length??0,0);
});

observe(46,'queued prompts are consumed in order and prior classifications stay attributable',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Inspect the result.').status,0);
  assert.equal(record(f).receipt.disposition,'accepted');
  assert.equal(f.prompt('second','Check one more criterion.').status,0);
  assert.equal(f.prompt('third','Check a second criterion.').status,0);
  assert.deepEqual(f.read(f.requestFile()).session_state.request_queue.map(entry=>entry.input),['second','third']);
  const accepted=record(f,{request_id:'second-record',relation:'continuation'});
  assert.equal(accepted.receipt.input,'second');
  assert.equal(f.read(f.requestFile()).session_state.request_queue[0].input,'third');
  assert.equal(finalize(f).finalization.reason,'classify_pending_input');
  assert.equal(record(f,{request_id:'third-record',relation:'continuation'}).receipt.input,'third');
  assert.deepEqual(f.read(f.requestFile()).session_state.request_queue,[]);
});

observe(49,'replaying an accepted record returns the same receipt and does not append another revision',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Inspect the result.').status,0);
  const input={...f.base,request_id:'replay',expected_version:1,relation:'independent'};
  const first=f.parse(f.invoke('record',input));
  assert.equal(first.context.receipt.disposition,'accepted');
  const previous=latest(f);
  const replay=f.parse(f.invoke('record',input));
  assert.equal(replay.context.receipt.version,first.context.receipt.version);
  assert.equal(replay.context.receipt.replayed,true);
  assert.equal(latest(f).revision,previous.revision);
  assert.equal(latest(f).response_id,previous.response_id);
});

observe(60,'disabled native enforcement does not invoke a valid adapter decoder',t=>{
  const f=requestFixture(t);
  const config=path.join(f.root,'configuration.json');
  const document=f.read(config);
  document.enforcement={...document.enforcement,disabled:true};
  fs.writeFileSync(config,JSON.stringify(document));
  const result=f.prompt('quiet','This input is intentionally disabled.');
  assert.equal(result.status,0,result.stderr);
  assert.equal(result.stdout,'');
  assert.equal(result.stderr,'');
  assert.equal(fs.existsSync(f.sessions),false);
});

observe(74,'withdrawing current G1 assertions prevents native and direct closure',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Correct the heading.' ).status,0);
  const classification={...f.base,level:'G1',facets:['local_write']};
  const planning=record(f,{...classification,state:'planning'});
  assert.equal(planning.status,'record_accepted');
  const assertion={event:'assertions',chat:f.base.chat,request:1,subject:f.base.subject};
  const prepared=f.parse(f.invoke('assertions',{...assertion,expected_version:planning.receipt.version,phase:'prepare',
    requirements:['heading'],definitions:[{
      id:'heading',requirement:'heading',expected:'A corrected heading.',scope:'The local document.',
      evidence:'Read back the modified heading.',failure:'Report the unresolved heading.'
    }]})).context.assertion_result;
  assert.equal(prepared.disposition,'prepared');
  const execution=record(f,{...classification,state:'execution',request_id:'execution',relation:'continuation'});
  assert.equal(execution.status,'record_accepted');
  const verifying=record(f,{...classification,state:'verification',request_id:'verification',relation:'continuation'});
  assert.equal(verifying.status,'record_accepted');
  const retired=f.parse(f.invoke('assertions',{...assertion,expected_version:verifying.receipt.version,phase:'retire',
    basis:prepared.identity,reason:'The observable condition changed.'})).context.assertion_result;
  assert.equal(retired.disposition,'retired');
  assert.equal(finalize(f).finalization.reason,'evaluate_current_assertions');
  const native=f.parse(f.native('Finish','first',undefined));
  assert.equal(native.decision,'block');
  assert.match(native.reason,/evaluate_current_assertions/);
  assert.equal(latest(f).lifecycle,'active');
});

observe(22,'native finalization uses only the declared terminal response after direct closure',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Inspect the file.').status,0);
  assert.equal(record(f).receipt.disposition,'accepted');
  assert.equal(finalize(f).finalization.decision,'release');
  const before=fs.readFileSync(f.requestFile());
  const release=f.native('Finish','first');
  assert.equal(release.status,f.manifest.routes.finalizing.responses.release.exit_code);
  assert.equal(release.stdout,f.manifest.routes.finalizing.responses.release.stdout);
  assert.equal(release.stderr,f.manifest.routes.finalizing.responses.release.stderr);
  assert.deepEqual(fs.readFileSync(f.requestFile()),before);
});

observe(55,'finalization cannot close a request while another writer owns the history lock',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Inspect the file.').status,0);
  assert.equal(record(f).receipt.disposition,'accepted');
  const file=f.requestFile(),before=fs.readFileSync(file);
  const lock=path.join(f.sessions,'.history.lock');
  fs.writeFileSync(lock,'independent owner');
  try {
    const run=f.invoke('finalize',{event:'finalize',chat:f.base.chat,request:1,expected_version:latest(f).revision});
    assert.notEqual(run.status,0);
    assert.deepEqual(fs.readFileSync(file),before);
    assert.equal(fs.readFileSync(lock,'utf8'),'independent owner');
    assert.equal(fs.readdirSync(f.soleSession()).filter(name=>/^R[1-9][0-9]*[.]json$/.test(name)).length,1);
  } finally { fs.rmSync(lock); }
  assert.equal(finalize(f).finalization.decision,'release');
  assert.equal(f.prompt('second','Inspect the next file.').status,0);
  assert.equal(f.read(f.requestFile(2)).revisions[0].state,'intake');
});

observe(57,'snapshot and a repeated direct finalization reconcile a lost closure response',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Inspect the file.').status,0);
  const accepted=record(f);
  assert.equal(accepted.receipt.disposition,'accepted');
  const before=accepted.receipt.version;
  const dispatch=f.invoke('finalize',{event:'finalize',chat:f.base.chat,request:1,expected_version:before});
  assert.equal(dispatch.status,0);
  const observed=snapshot(f);
  assert.equal(observed.context.version,before+1);
  const closed=latest(f);
  assert.equal(closed.lifecycle,'closed');
  assert.equal(closed.termination.continuation_permitted,false);
  assert.equal(finalize(f,before).finalization.decision,'release');
  assert.equal(latest(f).revision,closed.revision);
  assert.notEqual(f.invoke('record',{...f.base,request_id:'late',expected_version:closed.revision,relation:'continuation'}).status,0);
});
