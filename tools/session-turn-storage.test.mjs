import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {controllerFile,requestFixture} from './fixtures/request-runtime.mjs';
const require=createRequire(import.meta.url);

test('REL-ROOT-011: Request adapter keeps host selectors and ephemeral inputs outside OOP processing',t=>{
  const f=requestFixture(t);
  const adapter=require(f.adapter);
  assert.deepEqual(Object.keys(adapter),['manifest','decodeEvent']);
  const {workspace}=f;
  const raw={notification:'Input',workspace,chat:f.base.chat,correlation:'first',text:'First request.'};
  assert.equal(adapter.decodeEvent(JSON.stringify({...raw,ephemeral:true})),null);
  const filtered=f.invoke('enforcement',{...raw,ephemeral:true});
  assert.equal(filtered.status,0,filtered.stderr);
  assert.equal(filtered.stdout,'');
  assert.ok(!fs.existsSync(f.sessions));
  for(const notification of ['Input','Submitted']){
    const event=adapter.decodeEvent(JSON.stringify({...raw,notification}));
    assert.deepEqual(event,{event:'prompt',chat:'chat',session_ref:'chat',cwd:workspace,turn_ref:'first',prompt_text:raw.text,submission_ref:undefined});
  }
  assert.notEqual(f.invoke('enforcement',{event:'prompt',chat:'chat',session_ref:'chat',cwd:workspace,
    prompt_text:'First request.'}).status,0);
  assert.ok(!fs.existsSync(f.sessions));
  const host=({notification,correlation=raw.correlation,text=raw.text})=>f.parse(f.native(notification,correlation,text));
  const opening=host({notification:'Opening'});
  assert.match(opening.additionalContext,/R1\.json/);
  assert.equal(opening.route,'opening');
  const file=path.join(f.soleSession(),'R1.json');
  assert.deepEqual(fs.readdirSync(f.soleSession()),['R1.json']);
  const finalize=version=>f.parse(f.invoke('finalize',{event:'finalize',chat:'chat',request:1,expected_version:version})).context.finalization;
  assert.equal(finalize(1).reason,'classify_pending_input');
  assert.equal(host({notification:'Finish',correlation:'different-turn'}).decision,'block');
  assert.equal(f.parse(f.invoke('record',{...f.base,request_id:'first',expected_version:1,relation:'independent'})).context.receipt.version,2);
  assert.equal(finalize(2).decision,'release');
  assert.equal(f.read(file).revisions.at(-1).termination.state,'closed');
  assert.equal(host({notification:'Finish',correlation:'different-turn'}).decision,'release');
  assert.equal(f.parse(f.invoke('enforcement',{notification:'Finish',workspace,chat:f.base.chat})).decision,'release');
  assert.equal(finalize(1).reason,'request_revision_unverified');
  const next=host({notification:'Submitted',correlation:'second',text:'Second request.'});
  assert.match(next.additionalContext,/R2\.json/);
  assert.equal(next.route,'input');
  assert.equal(host({notification:'Finish',correlation:'second'}).decision,'block');
  assert.equal(f.parse(f.invoke('record',{...f.base,request:2,request_id:'second',expected_version:4,relation:'independent'})).context.receipt.version,5);
  assert.equal(host({notification:'Finish',correlation:'second'}).decision,'release');
});

test('REL-ROOT-016: Request manifest rejects a prompt response that drops the OOP context',t=>{
  const f=requestFixture(t);
  const manifest=structuredClone(f.manifest);
  manifest.routes.prompt.responses.default.stdout='{}';
  fs.writeFileSync(f.adapter,f.requestAdapterSource.replace(JSON.stringify(f.manifest),()=>JSON.stringify(manifest)));
  const result=f.prompt('first','First request.');
  assert.notEqual(result.status,0);
  assert.equal(JSON.parse(result.stderr).cause,'manifest_invalid');
  assert.ok(!fs.existsSync(f.sessions));
});

test('REL-ROOT-043: Request controller rejects a different adapter format and non-OOP route keys',t=>{
  const f=requestFixture(t);
  for(const manifest of [
    {...f.manifest,schema_version:2},
    {...f.manifest,routes:{...f.manifest.routes,LocalNotification:f.manifest.routes.prompt}}
  ]){
    fs.writeFileSync(f.adapter,f.requestAdapterSource.replace(JSON.stringify(f.manifest),()=>JSON.stringify(manifest)));
    const result=f.prompt('first','First request.');
    assert.equal(result.status,1);
    assert.equal(JSON.parse(result.stderr).cause,'manifest_invalid');
    assert.ok(!fs.existsSync(f.sessions));
  }
});

test('REL-ROOT-027: Request manifest maps context once in both streams and applies silent_quit',t=>{
  const f=requestFixture(t);
  const manifest=structuredClone(f.manifest);
  manifest.silent_quit.exit_code=17;
  manifest.character_map.T='T{{additionalContext}}';
  const reply=manifest.routes.prompt.responses.default;
  reply.stderr='"{{additionalContext}}"';
  reply.exit_code=7;
  fs.writeFileSync(f.adapter,f.requestAdapterSource.replace(JSON.stringify(f.manifest),()=>JSON.stringify(manifest)));
  const silent=f.prompt('ignored','Ephemeral input.',{ephemeral:true});
  assert.equal(silent.status,17);
  assert.equal(silent.stdout,'');
  assert.equal(silent.stderr,'');
  assert.ok(!fs.existsSync(f.sessions));
  const normal=f.prompt('first','First request.');
  assert.equal(normal.status,7);
  const text=f.parse(normal).additionalContext;
  assert.match(text,/^T\{\{additionalContext\}\}his is an automated internal message/);
  assert.match(text,/\nRead context\.brief\.text in the matching entry of revisions/);
  assert.equal(JSON.parse(normal.stderr),text);
});

test('REL-ROOT-013: Request brief puts mandatory guidance and applicable layers before actions on every route with no distributed modules',t=>{
  const f=requestFixture(t,{briefOnly:true});
  const common=path.join(f.workspace,'.priv','common','configuration.json');
  const owned=path.join(f.root,'configuration.json');
  const operations=path.join(f.workspace,'operations');
  const issued='2026-01-01T00:00:00Z';
  const instruction=(id,text)=>({id,status:'active',title:id,text,applies_to:'Fixture request',
    authority:{granted_by:'fixture-owner',evidence_ref:'fixture-policy',granted_at:issued},
    author_runtime:'fixture',created_at:issued});
  const workspace=f.read(common);
  workspace.instructions=[instruction('workspace-rule','Use the workspace fixture rule.')];
  fs.writeFileSync(common,JSON.stringify(workspace));
  const organization=path.join(operations,'instructions.json');
  fs.writeFileSync(path.join(operations,'policy.md'),'# Fixture Operations policy\n');
  fs.writeFileSync(organization,JSON.stringify([{...instruction('organization-rule','Apply the organization fixture rule.'),
    format:1,record_type:'oop_runtime_instruction',layer:'organization',effect:'adds',supersedes:[],
    canonical_ref:'policy.md'}]));
  const runtime=f.read(owned);
  runtime.runtime.instruction_sources.organization=organization;
  runtime.instructions=[instruction('runtime-rule','Use the runtime fixture rule.')];
  fs.writeFileSync(owned,JSON.stringify(runtime));

  const native=f.parse(f.prompt('header','Check the request header.')).additionalContext;
  assert.ok(native.indexOf('you MUST acquire')<native.indexOf('Read context.brief.text'));
  const file=path.join(f.soleSession(),'R1.json');
  const brief=()=>{
    const {context}=f.read(file).revisions.at(-1);
    for(const obsolete of ['routing','kernel','modules','module_base','module_basis'])assert.ok(!Object.hasOwn(context,obsolete));
    assert.ok(!Object.hasOwn(context.current,'modules'));
    return context.brief;
  };
  const order=['MANDATORY RUNTIME INSTRUCTIONS','LANGUAGE AND USER-FACING WORDING',
    'NECESSARY USER INPUT AND ISUIR','CONTINUITY AND HANDOFF','OPERATIONS AND ORGANIZATION',
    'Apply the organization fixture rule.','WORKSPACE RULES','Use the workspace fixture rule.',
    'RUNTIME AND TOOL RULES','Use the runtime fixture rule.','ORIENTATION AND HISTORY'];
  const verifyHeader=()=>{
    const {text,header_format}=brief();
    assert.equal(header_format,1);
    let previous=-1;
    for(const label of order){
      const index=text.indexOf(label);
      assert.ok(index>previous,label);
      previous=index;
    }
    const preamble=text.split('ORIENTATION AND HISTORY')[0];
    assert.match(preamble,/compare its meaning with the applicable project mission, goals and active work objective/);
    assert.match(preamble,/Respect instruction precedence, scope, actual authority, confidentiality, ownership and user stops/);
    assert.match(preamble,/Resolve uncertain effects before retry/);
    assert.match(text,/omit citations to OOP/);
    assert.match(text,/at or below 15% triggers a continuity decision/);
  };
  verifyHeader();
  const accepted=f.parse(f.invoke('record',{...f.base,request_id:'header',expected_version:1,relation:'independent'}));
  assert.match(accepted.additionalContext,/you MUST acquire/);
  verifyHeader();
  const [,history]=brief().text.split('ORIENTATION AND HISTORY\n');
  const recap=history.split('\n\nNEXT PATHS')[0];
  assert.match(recap,/Recorded classification.*G0/);
  assert.doesNotMatch(recap,/\b(?:MUST|reread|reassess|reclassify)\b/i);
  assert.deepEqual(brief().unavailable,[]);
  const detailed=brief().text.split('DETAILED GUIDANCE\n')[1];
  assert.equal(detailed.split('\n').filter(line=>line==='state-transition').length,1);
  const released=f.parse(f.invoke('finalize',{event:'finalize',chat:'chat',request:1,expected_version:2}));
  assert.equal(released.context.finalization.decision,'release');
  verifyHeader();
});

test('REL-ROOT-053: Request revision array exposes reusable brief transitions',t=>{
  const f=requestFixture(t);
  const prompt=f.parse(f.prompt('first','Test the revision journal.'));
  const file=path.join(f.soleSession(),'R1.json');
  const doc=f.read(file);
  const first=doc.revisions.at(-1);
  assert.equal(first.index,0);
  assert.equal(first.reason.event,'prompt');
  assert.match(prompt.additionalContext,/revisions/);
  const transition=first.context.brief.transitions.subjects[0].destinations.find(item=>item.state==='planning');
  assert.equal(transition.payload.expected_version,1);
  const record=f.parse(f.invoke('record',transition.payload));
  assert.equal(record.context.receipt.state,'planning');
  const stored=f.read(file);
  assert.deepEqual(stored.revisions.map(({index,revision})=>[index,revision]),[[0,1],[1,2]]);
  const latest=stored.revisions.at(-1);
  assert.equal(latest.reason.phase,'impact_analysis');
  const execute=latest.context.brief.transitions.subjects[0].destinations.find(item=>item.state==='execution');
  assert.equal(execute.payload.expected_version,2);
  assert.equal(execute.prerequisites[0].payload.phase,'prepare');
  assert.equal(execute.payload.subject,transition.payload.subject);
  const snapshot=f.parse(f.invoke('snapshot',{event:'snapshot',chat:'chat'}));
  assert.equal(snapshot.additionalContext,record.additionalContext);
  assert.deepEqual(f.read(file).revisions,stored.revisions);
  const acquired=f.parse(f.invoke('acquire',{event:'acquire',chat:'chat',request:1,revision:1,
    target:first.response_id,offset:0,historical:true}));
  assert.ok(['partial','complete'].includes(acquired.status));
});

test('REL-TURN-001: Request storage starts at R1, queues input, and finalizes without a finalization event',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('ignored','Ephemeral input',{ephemeral:true}).stdout,'');
  assert.ok(!fs.existsSync(f.sessions));
  const opened=f.prompt('first','First request.');
  assert.equal(opened.status,0,opened.stderr);
  const file=path.join(f.soleSession(),'R1.json');
  assert.deepEqual(fs.readdirSync(f.soleSession()),['R1.json'],opened.stdout);
  assert.equal(f.read(file).type,'oop_request_context');
  assert.match(f.read(file).revisions.at(-1).context.brief.text,/^OOP request · request 1 · revision 1 · state intake/u);
  const record=(request_id,expected_version,relation)=>f.parse(f.invoke('record',{
    ...f.base,request_id,expected_version,relation
  })).context;
  assert.equal(record('first',1,'independent').receipt.version,2);
  assert.equal(f.prompt('second','First clarification.').status,0);
  assert.equal(f.prompt('third','Second clarification.').status,0);
  assert.equal(f.prompt('third','Second clarification.').status,0);
  const queued=f.read(file).session_state;
  assert.equal(queued.version,4);
  assert.equal(queued.current_input_ref,'second');
  assert.deepEqual(queued.request_queue.map(input=>input.input),['second','third']);
  const finalize=version=>f.parse(f.invoke('finalize',{event:'finalize',chat:'chat',request:1,expected_version:version})).context;
  assert.equal(finalize(4).finalization.reason,'classify_pending_input');
  assert.equal(record('second',4,'clarification').receipt.version,5);
  assert.equal(f.read(file).session_state.current_input_ref,'third');
  assert.equal(record('third',5,'clarification').receipt.version,6);
  assert.equal(finalize(6).finalization.decision,'release');
  assert.equal(finalize(6).finalization.decision,'release');
  assert.equal(f.read(file).revisions.at(-1).termination.state,'closed');
  assert.equal(f.prompt('fourth','Next request.').status,0);
  assert.deepEqual(fs.readdirSync(f.soleSession()).sort(),['R1.json','R2.json']);
  assert.equal(f.read(path.join(f.soleSession(),'R2.json')).session_state.version,8);
});

test('REL-TURN-009: Request adapter maps opening input and model finalizing without inventing a prompt',t=>{
  const f=requestFixture(t);
  assert.notEqual(f.native('Opening','first').status,0);
  assert.ok(!fs.existsSync(f.sessions));
  const prompt=f.native('Opening','first','First prompt.');
  assert.equal(prompt.status,0,prompt.stderr);
  const file=path.join(f.soleSession(),'R1.json');
  assert.equal(f.read(file).session_state.request_queue[0].text,'First prompt.');
  const stop=()=>f.parse(f.native('Finish','first'));
  assert.equal(stop().decision,'block');
  const accepted=f.parse(f.invoke('record',{...f.base,expected_version:1,request_id:'first',relation:'independent'}));
  assert.equal(accepted.request_view.request,1);
  assert.equal(stop().decision,'release');
  assert.equal(f.read(file).revisions.at(-1).termination.state,'closed');
});

test('REL-TURN-007: Request finalization without Stop requires the current G1 evaluation',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','Correct a heading.').status,0);
  const base={chat:'chat',request:1,subject:'heading'};
  const record={...base,event:'record',level:'G1',related_ticket:false,facets:['local_write']};
  const call=(cmd,input)=>f.parse(f.invoke(cmd,input)).context;
  assert.equal(call('record',{...record,request_id:'plan',expected_version:1,state:'planning',relation:'independent'}).status,'record_accepted');
  const assertion={...base,event:'assertions'};
  const prepared=call('assertions',{...assertion,expected_version:2,phase:'prepare',requirements:['heading'],definitions:[{
    id:'heading',requirement:'heading',expected:'A corrected heading.',scope:'README.md',
    evidence:'Read back the modified heading.',failure:'Report incomplete verification.'
  }]}).assertion_result;
  assert.equal(call('record',{...record,request_id:'execute',expected_version:2,state:'execution',relation:'continuation'}).status,'record_accepted');
  assert.equal(call('record',{...record,request_id:'verify',expected_version:3,state:'verification',relation:'continuation'}).status,'record_accepted');
  const finalize=()=>call('finalize',{event:'finalize',chat:'chat',request:1,expected_version:4});
  assert.equal(finalize().finalization.reason,'evaluate_current_assertions');
  assert.equal(call('assertions',{...assertion,expected_version:4,phase:'evaluate',basis:prepared.identity,evaluations:[{
    id:'heading',revision:prepared.revisions[0].revision,outcome:'satisfied',evidence:['heading-readback'],reason:'The observed heading matches.'
  }]}).assertion_result.disposition,'eligible_to_propose_completion');
  assert.equal(finalize().finalization.decision,'release');
  assert.equal(f.read(path.join(f.soleSession(),'R1.json')).revisions.at(-1).termination.state,'closed');
});

test('REL-ROOT-051: Request replacement deprecates the old request and opens the queued input in intake',t=>{
  const f=requestFixture(t);
  assert.equal(f.prompt('first','First request.').status,0);
  assert.equal(f.invoke('record',{...f.base,request_id:'first',expected_version:1,relation:'independent'}).status,0);
  assert.equal(f.prompt('second','Separate request.').status,0);
  const folder=f.soleSession();
  assert.deepEqual(fs.readdirSync(folder),['R1.json']);
  const independent=f.parse(f.invoke('record',{...f.base,subject:'second',request_id:'second',expected_version:3,relation:'independent'}));
  assert.equal(independent.context.status,'queued_input_disposition_required');
  assert.deepEqual(fs.readdirSync(folder),['R1.json']);
  const firstFile=path.join(folder,'R1.json');
  const beforeReplacement=fs.readFileSync(firstFile,'utf8');
  const original=JSON.parse(beforeReplacement).revisions.at(-1);
  const decision=original.context.brief.transitions.queued_input;
  assert.deepEqual(Object.keys(decision),['input_ref','continue','replace']);
  const next=f.parse(f.invoke('replace_request',{...decision.replace.payload,reason:'The prompt supersedes the first request.'}));
  assert.equal(next.context.request_replacement.source_request,1);
  assert.equal(next.context.request,2);
  // Simulate interruption after the destination write but before source closure.
  fs.writeFileSync(firstFile,beforeReplacement);
  assert.equal(f.parse(f.invoke('snapshot',{event:'snapshot',chat:'chat'})).context.request,2);
  const first=f.read(firstFile);
  assert.deepEqual(first.request_disposition,{state:'deprecated',by:2});
  assert.deepEqual(first.session_state.request_queue,[]);
  assert.ok(!JSON.stringify(first).includes('Separate request.'));
  const end=first.revisions.at(-1);
  const second=f.read(path.join(folder,'R2.json'));
  const opening=second.revisions.at(-1);
  assert.equal(end.lifecycle,'deprecated');
  assert.equal(end.revision,4);
  assert.equal(opening.index,0);
  assert.equal(opening.revision,5);
  assert.equal(opening.event,'prompt');
  assert.equal(opening.state,'intake');
  assert.equal(opening.reason.input,end.reason.input);
  assert.equal(opening.reason.detail,end.reason.detail);
  assert.deepEqual(second.session_state.subjects,[]);
  assert.equal(second.session_state.request_queue[0].text,'Separate request.');
  const replay=f.parse(f.invoke('replace_request',{...decision.replace.payload,reason:'The prompt supersedes the first request.'}));
  assert.equal(replay.context.request,2);
  assert.deepEqual(f.read(path.join(folder,'R2.json')).revisions,second.revisions);
  const accepted=f.parse(f.invoke('record',{...f.base,request:2,subject:'second',request_id:'classify-second',expected_version:5,relation:'independent'}));
  assert.equal(accepted.context.receipt.version,6);
});


for(const [level,facet] of [['G2','managed_change'],['G3','external_effect'],['G4','sensitive_effect']])
 test('REL-TURN-10'+level.slice(1)+': Request '+level+' reviews the plan, records revision feedback and approves the exact successor',t=>{
  const fromBrief=level==='G2';
  const f=requestFixture(t,{briefOnly:fromBrief,operationsTools:fromBrief});
  if(fromBrief)assert.ok(!fs.existsSync(path.join(f.distribution,'interfaces.json')));
  const k=require('../dist/operations/oop-knowledge.js').knowledgeRecords();
  const {currentRecord,retainedProvenance,assurePlan}=require('./fixtures/knowledge.cjs');
  const ops=path.join(f.workspace,'operations');
  const date='2026-01-02T00:00:00Z';
  const save=(file,data)=>fs.writeFileSync(path.join(ops,file),typeof data==='string'?data:JSON.stringify(data));
  fs.mkdirSync(path.join(ops,'knowledge'));
  const document='```oop-profile\n'+JSON.stringify({
    format:1,id:'KP-RESULT',revision:1,domains:['result'],applies_when:[{levels:[level]}],
    steps:[{step_id:'CHECK',kind:'check',criticality:'mandatory',evidence_kind:'observation',text:'Inspect the resulting item.'}],
    sources:[],staleness_triggers:[],provenance:retainedProvenance()
  })+'\n```\n';
  save('knowledge/result.md',document);
  const {index,errors}=k.deriveIndex([{locator:'knowledge/result.md',document}]);
  assert.deepEqual(errors,[]);
  save(k.INDEX,index);
  const [profile]=index.profiles;
  const call=(cmd,input)=>f.parse(f.invoke(cmd,input)).context;
  assert.equal(f.prompt('first','Update the managed result.').status,0);
  const file=path.join(f.soleSession(),'R1.json');
  const latest=()=>f.read(file).revisions.at(-1);
  const brief=()=>latest().context.brief;
  const runAction=(action,payload=action.payload)=>{
    assert.ok(action?.invocation,JSON.stringify(action));
    const {executable,args}=action.invocation;
    assert.equal(args.at(-1),action.command);
    const run=spawnSync(executable,args,{input:JSON.stringify(payload),encoding:'utf8',timeout:12000});
    assert.ifError(run.error);
    return run;
  };
  const base={...f.base,level,facets:[facet],relation:'independent'};
  const premature=call('record',{...base,request_id:'wrong',expected_version:1});
  assert.equal(premature.status,'managed_planning_required',JSON.stringify(premature.diagnostic));
  assert.equal(call('record',{...base,facets:['information'],request_id:'incorrect-level',expected_version:1}).status,'managed_planning_required');
  const route=latest().context.brief.transitions.subjects[0].destinations.find(d=>d.state==='planning'&&d.payload.level===level);
  assert.equal(route.payload.knowledge.format,1);
  assert.equal(route.payload.phase,'meeting');
  assert.equal(call('finalize',{event:'finalize',chat:'chat',request:1,expected_version:1}).finalization.reason,'classify_pending_input');
  const ref=()=>fromBrief?brief().input_ref:latest().context.knowledge_input.reference;
  const record=currentRecord({
    classification:{level,facets:base.facets},domains:['result'],profiles:[{
      id:profile.id,revision:profile.revision,content_identity:profile.content_identity,disposition:'applied',
      steps:[{step_id:'CHECK',disposition:'applied'}]
    }],missing_domains:[],gaps:[],profile_changes:[],evaluations:[],next_action:'Review the result.',
    updated_at:date,installation_uid:fromBrief?brief().installation_uid:latest().writer
  },index,{input:ref(),workItem:'TKT-0001'});
  const plan=record.plan;
  plan.state='draft';
  delete plan.presentation;
  delete plan.validation;
  const ticket='TKT-0001-result.json';
  let n=0;
  function submit(phase,options={}){
    const {state='planning',decision}=options;
    const input=ref();
    if(!record.input_coverage.some(row=>row.id===input)){
      const id='input-'+n;
      record.input_coverage.push({id:input,source_ref:input,observed_at:date,basis:'native_event',status:'classified',event_refs:[id]});
      record.events.push({id,input_ref:input,kind:decision?'confirmation':'information',
        statement:decision?.feedback??'The owner supplied current instructions.',source_ref:input,observed_at:date,affected_profiles:[]});
    }
    save(ticket,{format:1,record_type:'ticket',id:record.work_item,heading:'TKT-0001-result',
      objective:'Update the managed result.',scope:'One isolated result artifact.',state:'in_progress',
      installation_uid:record.installation_uid,previous_versions_list:[],knowledge:record});
    const declaration={work_item:record.work_item,domains:record.domains,
      knowledge:{format:1,record_ref:ticket,record_identity:k.identity(k.canonical(record)),
        profiles:record.profiles.map(({id,revision,content_identity,disposition,steps})=>({id,revision,content_identity,disposition,
          steps:steps.map(({step_id,disposition})=>({step_id,disposition}))}))}};
    if(fromBrief){
      const current=brief();
      const actions=current.transitions.subjects.filter(row=>row.subject===null||row.subject===base.subject).flatMap(row=>row.destinations);
      const action=actions.find(row=>row.payload?.state===state&&row.payload.phase===phase&&row.payload.level===level&&row.payload.relation!=='scope_change');
      assert.ok(action,JSON.stringify(actions));
      const payload={...action.payload,...declaration,subject:base.subject,request_id:action.payload.request_id+'-'+(++n)};
      if(decision){
        assert.equal(action.payload.plan_decision.input_ref,decision.input_ref);
        assert.equal(action.payload.plan_decision.outcome,decision.outcome);
        if(!options.rejectExactPlan)assert.equal(action.payload.plan_decision.plan_identity,decision.plan_identity);
        payload.plan_decision={...action.payload.plan_decision,
          ...(decision.feedback&&{feedback:decision.feedback}),...(options.rejectExactPlan&&{plan_identity:decision.plan_identity})};
      }
      const response=runAction(action,payload);
      if(!options.loseReply)return f.parse(response).context;
      // Drop the transport response and act only on the recovery command from the preceding brief.
      const recovered=f.parse(runAction(current.actions.snapshot));
      const retained=recovered.context.receipts.map(row=>row.receipt??row).filter(receipt=>receipt.request_id===payload.request_id);
      assert.equal(retained.length,1);
      const [receipt]=retained;
      assert.equal(receipt.disposition,'accepted');
      assert.equal(receipt.phase,phase);
      assert.deepEqual(receipt.plan_decision.feedback,decision.feedback);
      assert.equal(receipt.version,payload.expected_version+1);
      assert.equal(latest().revision,receipt.version);
      assert.match(current.text,/After a lost, stale or uncertain response/);
      t.diagnostic('Lost response recovered by snapshot: revision '+receipt.version+', phase '+receipt.phase+', one correlated accepted receipt.');
      return {status:'record_accepted',receipt};
    }
    return call('record',{...base,state,phase,relation:n?'continuation':'independent',
      request_id:'g2-'+(++n),expected_version:latest().revision,...declaration,...(decision&&{plan_decision:decision})});
  }
  const receive=(phase,options)=>{
    const result=submit(phase,options);
    assert.equal(result.status,'record_accepted',JSON.stringify(result.diagnostic));
    assert.equal(result.receipt.phase,phase,JSON.stringify(result.receipt));
    return result.receipt;
  };
  function meeting(version){
    const strategy='Verify the measured outcome before relying on it.';
    const index_identity=k.workflow.identity(index);
    const superContent=JSON.stringify({format:1,index_identity,
      strategy:[{ref:'strategy.md',provenance:'canonical',content_identity:k.identity(strategy)}]});
    save('strategy.md',strategy);
    save('super.json',superContent);
    function contribution(perspective,phase,profile_identity){
      const name=perspective+'-'+phase+'-'+version+'.json';
      const bytes=JSON.stringify({format:1,work_item:plan.work_item,plan_version:version,perspective,actor:'fixture-reviewer',
        phase,observed_at:date,summary:phase==='before'?'Assess the expected result.':'Verify the revised conclusion.',profile_identity});
      save(name,bytes);
      return [name,k.identity(bytes)];
    }
    const [super_before_ref,super_before]=contribution('super','before');
    const [super_after_ref,super_after]=contribution('super','after');
    const [report,before]=contribution(profile.id,'before',profile.content_identity);
    const [response,after]=contribution(profile.id,'after',profile.content_identity);
    const identity={id:profile.id,revision:profile.revision,content_identity:profile.content_identity};
    plan.meeting={index_identity,super_ref:'super.json',super_identity:k.identity(superContent),
      super_before_ref,super_before,super_after_ref,super_after,
      coverage:[{...identity,disposition:'relevant',reason:'The profile covers the result.'}],
      participants:[{...identity,before,after,report,response}],findings:[]};
    plan.assertions=[{id:'RESULT',requirement:'INSPECT',expected:'The result is available.',scope:'The isolated result.',
      evidence:'Read back the result.',failure:'Report the missing result.'}];
    assurePlan(plan);
    delete plan.presentation;
  }
  receive('meeting');
  assert.equal(call('finalize',{event:'finalize',chat:'chat',request:1,expected_version:latest().revision}).finalization.reason,'work_or_verification_pending');
  assert.equal(call('record',{...base,level:'G0',facets:['information'],relation:'continuation',request_id:'downgrade',expected_version:latest().revision}).status,'stale_or_invalid_transition');
  assert.equal(submit('design').receipt.phase,'meeting');
  meeting(1);
  receive('design');
  const old=receive('approval').knowledge.plan;
  assert.equal(f.prompt('feedback','Revise the result wording.').status,0);
  receive('revision',{loseReply:fromBrief,decision:{input_ref:ref(),plan_identity:old.identity,outcome:'revise',feedback:'Revise the result wording.'}});
  assert.equal(latest().context.receipt.plan_decision.feedback,'Revise the result wording.');
  const revisionPaths=latest().context.brief.transitions.subjects[0].destinations;
  assert.ok(revisionPaths.some(route=>route.payload?.phase==='design'));
  assert.ok(revisionPaths.some(route=>route.payload?.phase==='meeting'));
  save('prior-plan.json',plan);
  record.plan_history.push({id:plan.id,version:plan.version,identity:old.identity,reference:'prior-plan.json'});
  plan.version=2;
  plan.objective='Update the managed result with revised wording.';
  plan.meeting.reviewed_version=1;
  assurePlan(plan);
  delete plan.presentation;
  receive('design');
  const exact=receive('approval').knowledge.plan;
  assert.notEqual(exact.identity,old.identity);
  assert.equal(f.prompt('approval','I approve version 2.').status,0);
  plan.state='validated';
  plan.validation={plan_identity:exact.identity,source_ref:ref(),owner:'fixture-owner',
    observed_at:date,statement_en:'I approve version 2.',original_ref:ref(),conditions_satisfied:true};
  assert.equal(submit('approved',{rejectExactPlan:true,decision:{input_ref:ref(),plan_identity:old.identity,outcome:'approved'}}).status,'stale_or_invalid_transition');
  const approval=receive('approved',{decision:{input_ref:ref(),plan_identity:exact.identity,outcome:'approved'}});
  if(fromBrief)t.diagnostic('Approved plan version '+exact.version+' at request revision '+approval.version+'.');
  const canonical=path.join(f.workspace,'canonical-operations.git');
  const git=(...args)=>{
    const result=spawnSync('git',args,{encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);
    return result.stdout.trim();
  };
  const draft=f.read(path.join(ops,ticket));
  const allocation=path.join(f.workspace,'allocation.json');
  fs.writeFileSync(allocation,JSON.stringify({namespace:'fixture operations',expected_revision:'empty',high_water_mark:0,number:1,ticket_id:draft.id}));
  const validation=fromBrief?brief().actions.ticket.find(action=>action.invocation.args.includes('--allocation')).invocation:
    {executable:process.execPath,args:[path.join(path.dirname(controllerFile),'operations','oop-ticket.js'),'<ticket-file>','--allocation','<allocation-file>']};
  const ticketPaths={'<ticket-file>':path.join(ops,ticket),'<allocation-file>':allocation};
  const validated=spawnSync(validation.executable,validation.args.map(arg=>ticketPaths[arg]??arg),{encoding:'utf8'});
  assert.equal(validated.status,0,validated.stdout||validated.stderr);
  git('init','--quiet',ops);
  git('-C',ops,'add','--',ticket);
  git('-C',ops,'-c','user.name=Fixture Owner','-c','user.email=fixture@example.invalid','commit','--quiet','-m','Open test ticket');
  const commit=git('-C',ops,'rev-parse','HEAD');
  git('init','--bare','--quiet',canonical);
  const objectStore=path.join(ops,'.git','objects').split(path.sep).join('/');
  fs.writeFileSync(path.join(canonical,'objects','info','alternates'),objectStore+'\n');
  git('--git-dir',canonical,'update-ref','refs/heads/main',commit,'0'.repeat(commit.length));
  assert.equal(git('--git-dir',canonical,'rev-parse','refs/heads/main'),commit);
  assert.deepEqual(JSON.parse(git('--git-dir',canonical,'show','refs/heads/main:'+ticket)),draft);
  let preparation;
  if(fromBrief){
    const action=brief().actions.assertions.find(row=>row.payload.phase==='prepare');
    assert.equal(action.payload.plan,exact.identity);
    preparation=f.parse(runAction(action)).context.assertion_result;
    assert.equal(preparation.disposition,'prepared');
  }
  receive('implementation',{state:'execution'});
  save('result.txt','Updated result.');
  assert.equal(fs.readFileSync(path.join(ops,'result.txt'),'utf8'),'Updated result.');
  receive('verification',{state:'verification'});
  const close=()=>fromBrief?f.parse(runAction(brief().transitions.finalize)).context:
    call('finalize',{event:'finalize',chat:'chat',request:1,expected_version:latest().revision});
  assert.equal(close().finalization.reason,'evaluate_current_assertions');
  const assertion={event:'assertions',chat:'chat',request:1,subject:base.subject,expected_version:latest().revision};
  const prepared=fromBrief?preparation:
    call('assertions',{...assertion,phase:'prepare',plan:exact.identity,requirements:['INSPECT'],definitions:plan.assertions}).assertion_result;
  assert.equal(prepared.disposition,'prepared');
  const evaluate=fromBrief&&brief().actions.assertions.find(action=>action.payload.phase==='evaluate');
  const evaluation=evaluate?.payload??{...assertion,phase:'evaluate',basis:prepared.identity,evaluations:[{id:'RESULT',revision:prepared.revisions[0].revision}]};
  evaluation.evaluations=evaluation.evaluations.map(item=>({...item,outcome:'satisfied',evidence:['result.txt'],reason:'Read back the updated result.'}));
  const checked=fromBrief?f.parse(runAction(evaluate,evaluation)).context.assertion_result:call('assertions',evaluation).assertion_result;
  assert.equal(checked.disposition,'eligible_to_propose_completion');
  assert.equal(close().finalization.decision,'release');
  assert.equal(latest().lifecycle,'closed');
  if(fromBrief)t.diagnostic('Finalization released request '+latest().request+' after satisfied assertions.');
});


function latestRequestBrief(fixture) {
  return fixture.read(fixture.requestFile()).revisions.at(-1).context.brief;
}

function submitRequestAction(fixture,action,fields={}) {
  assert.ok(action?.invocation,JSON.stringify(action));
  const {executable,args}=action.invocation;
  assert.equal(args.at(-1),action.command);
  const run=spawnSync(executable,args,{encoding:'utf8',timeout:12000,input:JSON.stringify({...action.payload,...fields})});
  assert.ifError(run.error);
  return fixture.parse(run);
}

test('REL-TURN-105: the destination resumes a portable handoff from its own brief and verifies its first action',t=>{
  const source=requestFixture(t,{chat:'source-chat',runtime:'source',briefOnly:true});
  const destination=requestFixture(t,{chat:'destination-chat',runtime:'destination',briefOnly:true});
  for(const name of ['bootstrap.md','operations/operations-portability.json']){
    const target=path.join(destination.distribution,name);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.copyFileSync(new URL('../dist/'+name,import.meta.url),target);
  }
  const sourceArtifact=path.join(source.workspace,'operations','result.txt');
  fs.writeFileSync(sourceArtifact,'Readback verified in the destination.\n');
  const firstPrompt='Explain the current readback scope.';
  const pendingPrompt='Inspect the available artifact and preserve the pending readback.';
  const response=(command,payload,success=true)=>{
    const run=source.invoke(command,payload);
    const context=source.parse(run).context;
    assert.equal(run.status,success?0:1,JSON.stringify(context.diagnostic??context.status));
    return context;
  };
  assert.equal(source.prompt('source-first',firstPrompt).status,0);
  const first=latestRequestBrief(source).transitions.subjects[0].destinations.find(route=>route.state==='inquiry');
  assert.equal(submitRequestAction(source,first,{subject:'source-first',level:'G0',facets:['information']}).context.receipt.disposition,'accepted');
  const beforeTransfer=(payload)=>{
    const revision=source.read(source.requestFile()).revision;
    return response('continuity',{event:'continuity',chat:'source-chat',request:1,expected_version:revision,...payload});
  };
  const stillHere=beforeTransfer({budget:{basis:'active_session_budget',remaining_percent:12,observation_ref:'host-first-reading',
    cause_ref:'first-warning',scope_ref:'first-request',materiality:'warning'}}).continuity_obligations[0];
  const firstObservation=(phase,fields)=>beforeTransfer({delivery:{obligation:stillHere.id,phase,
    receipt:'local-'+phase,at:Date.now(),...fields}});
  firstObservation('warning',{});
  firstObservation('decision_requested',{question:'stay-question',channel:'in_turn',route_ref:'host-controls',request_ref:'source-first'});
  firstObservation('decision',{question:'stay-question',choice:'stay',input_ref:'selected-stay'});
  assert.equal(fs.existsSync(path.join(source.root,'handoffs')),false);
  const closed=submitRequestAction(source,latestRequestBrief(source).transitions.finalize);
  assert.equal(closed.context.finalization.decision,'release');
  assert.equal(source.prompt('source-open',pendingPrompt).status,0);
  const active=()=>source.read(source.requestFile(2)).revision;
  const dispatch=(event,fields,success=true)=>response(event,{event,chat:'source-chat',request:2,expected_version:active(),...fields},success);
  const reserve=dispatch('continuity',{budget:{basis:'active_session_budget',remaining_percent:15,observation_ref:'host-quota-reading'}});
  const obligation=reserve.continuity_obligations[0];
  assert.equal(obligation.trigger_request_ref,'source-open');
  assert.equal(reserve.continuity.hold,true);
  dispatch('handoff',{obligation:obligation.id,transcript:'transcript.json'},false);
  const observe=(phase,fields)=>dispatch('continuity',{delivery:{obligation:obligation.id,phase,
    receipt:'host-'+phase,at:Date.now(),...fields}});
  observe('warning',{});
  observe('decision_requested',{question:'transfer-question',channel:'next_turn',route_ref:'host-chat',request_ref:'source-open'});
  const answer='Prepare the handoff.';
  assert.equal(source.prompt('transfer-confirmed',answer).status,0);
  observe('decision',{question:'transfer-question',choice:'handoff',input_ref:'transfer-confirmed'});

  const messages=[{role:'user',input_ref:'source-first',text:firstPrompt},{role:'assistant',text:'The readback scope is local.'},
    {role:'user',input_ref:'source-open',text:pendingPrompt},{role:'user',input_ref:'transfer-confirmed',text:answer}];
  const transcript={format:1,chat:'source-chat',workspace_path:source.workspace,complete:true,source_ref:'host-complete-export',review_ref:'host-privacy-review',messages,
    recap:{objective:'Read back the available result',completed:'Scope answered',remaining:'Verify the result',
      decisions:'The user chose handoff',blockers:'None observed',next_action:'Read and verify operations/result.txt',
      verification:'Compare the observed result with the preserved artifact.'}};
  const sourceFolder=path.join(source.root,'handoffs');
  fs.mkdirSync(sourceFolder);
  const transcriptFile=path.join(sourceFolder,'transcript.json');
  fs.writeFileSync(transcriptFile,JSON.stringify({...transcript,messages:messages.filter(row=>row.input_ref!=='source-open')}));
  assert.equal(dispatch('handoff',{obligation:obligation.id,transcript:'transcript.json'},false).diagnostic.reason,'handoff_evidence_invalid');
  fs.writeFileSync(transcriptFile,JSON.stringify(transcript));
  const historical=source.requestFile(1),displaced=historical+'.missing';
  fs.renameSync(historical,displaced);
  try{
    assert.equal(dispatch('handoff',{obligation:obligation.id,transcript:'transcript.json'},false).diagnostic.reason,'request_history_incomplete');
  }finally{fs.renameSync(displaced,historical);}
  const sourceState=[1,2].map(n=>fs.readFileSync(source.requestFile(n)));
  const prepared=dispatch('handoff',{obligation:obligation.id,transcript:'transcript.json'}).handoff;
  assert.equal(prepared.status,'ready');
  assert.deepEqual(prepared.manifest.archive.files.map(file=>file.name),['R1.json','R2.json']);
  assert.deepEqual(fs.readdirSync(sourceFolder).sort(),[path.basename(prepared.artifact),'transcript.json'].sort());
  const markdown=fs.readFileSync(prepared.artifact,'utf8');
  assert.match(markdown,/## Source request archive\n\n```base64\nUEsD/);
  const history=JSON.parse(markdown.split('## Chat history\n\n```json\n')[1].split('\n```')[0]);
  assert.deepEqual(history,messages.slice(0,3));
  assert.equal(history.at(-1).text,pendingPrompt);
  assert.equal(prepared.manifest.transfer.resume_pending_prompt,true);
  assert.match(markdown.split('## Required pending user request\n\n')[1],/must take up the exact unassessed user request identified by "source-open"/);
  assert.equal(dispatch('handoff',{obligation:obligation.id,transcript:'transcript.json'}).handoff.artifact,prepared.artifact);
  const destinationFolder=path.join(destination.root,'handoffs');
  fs.mkdirSync(destinationFolder);
  const artifact=path.basename(prepared.artifact);
  fs.copyFileSync(prepared.artifact,path.join(destinationFolder,artifact));
  const candidate=destination.invoke('inspect_handoff',{event:'inspect_handoff',artifact});
  assert.equal(candidate.status,0,candidate.stderr||candidate.stdout);
  const inspected=destination.parse(candidate);
  assert.equal(inspected.status,'verified_package');
  for(const [index,name] of ['R1.json','R2.json'].entries())
    assert.deepEqual(fs.readFileSync(path.join(inspected.evidence,name)),sourceState[index]);
  fs.writeFileSync(path.join(destinationFolder,'tampered.md'),markdown.replace('\nUEsD','\nAEsD'));
  assert.notEqual(destination.invoke('inspect_handoff',{event:'inspect_handoff',artifact:'tampered.md'}).status,0);

  assert.equal(destination.prompt('resume','Resume the read-only work described in the verified handoff.').status,0);
  const intake=latestRequestBrief(destination);
  assert.match(intake.text,/continuation package on this installation/);
  assert.equal(intake.installation_uid,'install-destination');
  assert.notEqual(intake.installation_uid,inspected.manifest.source.installation_uid);
  const classify=intake.transitions.subjects[0].destinations.find(route=>route.payload?.state==='recovery');
  const received=submitRequestAction(destination,classify,{subject:'destination-artifact',level:'G0',facets:['destination_entry']}).context.receipt;
  assert.equal(received.disposition,'accepted');
  assert.equal(received.installation_uid,'install-destination');
  const recovery=latestRequestBrief(destination);
  assert.match(recovery.text,/Validate the handoff on this installation before resuming/);
  assert.match(recovery.text,/establish its own runtime identity/);
  assert.match(recovery.text,/bootstrap\.md#runtime-adoption/);
  assert.match(recovery.text,/operations[\\/]operations-portability\.json/);
  assert.match(fs.readFileSync(path.join(destination.distribution,'bootstrap.md'),'utf8'),/<a id="runtime-adoption"><\/a>/);
  assert.equal(fs.existsSync(path.join(destination.distribution,'procedures','lifecycle.json')),false);

  // The receiving fixture verifies and imports only the authorized portable artifact.
  const destinationArtifact=path.join(destination.workspace,'operations','result.txt');
  assert.equal(fs.existsSync(destinationArtifact),false);
  fs.copyFileSync(sourceArtifact,destinationArtifact);
  assert.deepEqual(fs.readFileSync(destinationArtifact),fs.readFileSync(sourceArtifact));
  const verify=recovery.transitions.subjects.find(row=>row.subject==='destination-artifact').destinations.find(route=>route.state==='verification');
  const verified=submitRequestAction(destination,verify).context.receipt;
  assert.equal(verified.state,'verification');
  assert.equal(verified.disposition,'accepted');
  const finished=submitRequestAction(destination,latestRequestBrief(destination).transitions.finalize);
  assert.equal(finished.context.finalization.decision,'release');
  assert.equal(destination.read(destination.requestFile()).revisions.at(-1).lifecycle,'closed');
  for(const n of [1,2])assert.deepEqual(fs.readFileSync(source.requestFile(n)),sourceState[n-1]);
  t.diagnostic('The private Markdown contains an inline ZIP of both source requests; the chat history ends with the original pending prompt. Destination readback and finalization preserve the source bytes.');
});

test('REL-TURN-108: an explicit user handoff creates the full workspace package without a reserve warning',t=>{
  const f=requestFixture(t,{briefOnly:true});
  const firstText='Describe the local task.';
  const transferText='Prepare a handoff for this workspace session.';
  assert.equal(f.prompt('first',firstText).status,0);
  const inquiry=latestRequestBrief(f).transitions.subjects[0].destinations.find(route=>route.state==='inquiry');
  submitRequestAction(f,inquiry,{subject:'first',level:'G0',facets:['information']});
  assert.equal(submitRequestAction(f,latestRequestBrief(f).transitions.finalize).context.finalization.decision,'release');
  assert.equal(f.prompt('transfer',transferText).status,0);
  const invoke=(event,fields,success=true)=>{
    const result=f.invoke(event,{event,chat:'chat',request:2,expected_version:f.read(f.requestFile(2)).revision,...fields});
    const {context}=f.parse(result);
    assert.equal(result.status,success?0:1,JSON.stringify(context.diagnostic??context.status));
    return context;
  };
  const transfer={input_ref:'transfer',at:Date.now(),receipt:'user-transfer'};
  assert.equal(invoke('continuity',{transfer:{...transfer,input_ref:'first'}},false).diagnostic.reason,'continuity_receipt_unverified');
  const opened=invoke('continuity',{transfer});
  const obligation=opened.continuity_obligations[0];
  assert.equal(obligation.reason,'explicit_request');
  assert.equal(obligation.warning,undefined);
  assert.equal(invoke('continuity',{transfer}).continuity_obligations[0].id,obligation.id);
  const folder=path.join(f.root,'handoffs');
  fs.mkdirSync(folder);
  const filename=path.join(folder,'transcript.json');
  const messages=[{role:'user',input_ref:'first',text:firstText},{role:'assistant',text:'Local task described.'},
    {role:'user',input_ref:'transfer',text:transferText}];
  const exported={format:1,chat:'chat',workspace_path:f.workspace,complete:true,source_ref:'scoped-export',review_ref:'privacy-review',
    messages,recap:{objective:'Transfer workspace work',completed:'Scope described',remaining:'Verify next work',
      decisions:'Transfer requested',blockers:'None observed',next_action:'Review the workspace',verification:'Use current evidence'}};
  const payload={obligation:obligation.id,transcript:'transcript.json'};
  fs.writeFileSync(filename,JSON.stringify({...exported,workspace_path:path.dirname(f.workspace)}));
  assert.equal(invoke('handoff',payload,false).diagnostic.reason,'handoff_evidence_invalid');
  fs.writeFileSync(filename,JSON.stringify(exported));
  const configuration=path.join(f.root,'configuration.json');
  const config=f.read(configuration),identity=config.runtime.product_identity;
  delete config.runtime.product_identity;
  fs.writeFileSync(configuration,JSON.stringify(config));
  assert.equal(invoke('handoff',payload,false).diagnostic.reason,'source_runtime_identity_unavailable');
  config.runtime.product_identity=identity;
  fs.writeFileSync(configuration,JSON.stringify(config));
  const ready=invoke('handoff',payload).handoff;
  assert.equal(ready.status,'ready');
  assert.equal(ready.manifest.source.workspace_path,f.workspace);
  assert.deepEqual(ready.manifest.source.runtime,{name:'runtime',...identity});
  assert.deepEqual(ready.manifest.archive.files.map(file=>file.name),['R1.json','R2.json']);
  const markdown=fs.readFileSync(ready.artifact,'utf8');
  assert.match(markdown,/source session "chat" with runtime "runtime" \(vendor "Fixture Vendor", product "Fixture Runtime"\)/);
  assert.ok(markdown.includes(JSON.stringify(f.workspace)));
  assert.match(markdown,/## Continuation Prompt/);
  assert.doesNotMatch(markdown,/## Required pending user request/);
  const content=JSON.parse(markdown.split('## Chat history\n\n```json\n')[1].split('\n```')[0]);
  assert.deepEqual(content,messages);
  const artifact=path.basename(ready.artifact);
  const inspected=f.invoke('inspect_handoff',{event:'inspect_handoff',artifact});
  assert.equal(f.parse(inspected).status,'verified_package');
  for(const [phase,details] of [['prepared',{request_ref:'transfer',prompt_ref:'continuation-prompt',review_ref:'privacy-review'}],
    ['accessible',{}],['delivered',{restart:'observed-launcher'}]]){
    invoke('continuity',{delivery:{obligation:obligation.id,phase,artifact,at:Date.now(),receipt:'actual-'+phase,...details}});
  }
  const snapshot=f.parse(f.invoke('snapshot',{event:'snapshot',chat:'chat'})).context;
  assert.equal(snapshot.continuity_receipts.find(entry=>entry.id===obligation.id).delivered.restart,'observed-launcher');
});

test('REL-TURN-109: a reserve transfer does not assign an already classified prompt as unassessed',t=>{
  const f=requestFixture(t,{briefOnly:true});
  const text='Inspect the workspace results.';
  assert.equal(f.prompt('classified',text).status,0);
  const inquiry=latestRequestBrief(f).transitions.subjects[0].destinations.find(route=>route.state==='inquiry');
  assert.equal(submitRequestAction(f,inquiry,{subject:'classified',level:'G0',facets:['information']}).context.receipt.disposition,'accepted');
  const invoke=(event,fields)=>{
    const result=f.invoke(event,{event,chat:'chat',request:1,expected_version:f.read(f.requestFile(1)).revision,...fields});
    const {context}=f.parse(result);
    assert.equal(result.status,0,JSON.stringify(context.diagnostic??context.status));
    return context;
  };
  const observed=invoke('continuity',{budget:{basis:'active_session_budget',remaining_percent:12,observation_ref:'host-observation'}});
  const obligation=observed.continuity_obligations[0].id;
  invoke('continuity',{delivery:{obligation,phase:'warning',at:Date.now(),receipt:'shown-warning'}});
  const choice='Prepare the handoff.';
  assert.equal(f.prompt('prepare-transfer',choice).status,0);
  invoke('continuity',{delivery:{obligation,phase:'decision',at:Date.now(),receipt:'chosen-transfer',
    source:'explicit_request',choice:'handoff',input_ref:'prepare-transfer'}});
  const folder=path.join(f.root,'handoffs');
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder,'transcript.json'),JSON.stringify({
    format:1,chat:'chat',workspace_path:f.workspace,complete:true,source_ref:'scoped-export',review_ref:'privacy-review',
    messages:[{role:'user',input_ref:'classified',text},{role:'user',input_ref:'prepare-transfer',text:choice}],
    recap:{objective:'Inspect results',completed:'Classified the input',remaining:'Inspect results',
      decisions:'Transfer selected after warning',blockers:'None observed',next_action:'Review the workspace',verification:'Use current evidence'}
  }));
  const ready=invoke('handoff',{obligation,transcript:'transcript.json'}).handoff;
  assert.equal(ready.manifest.transfer.reason,'reserve');
  assert.equal(ready.manifest.transfer.resume_pending_prompt,false);
  assert.doesNotMatch(fs.readFileSync(ready.artifact,'utf8'),/## Required pending user request/);
});

test('REL-TURN-106: recovery uses the acquisition reference and reconciles a lost response from the current brief',t=>{
  const f=requestFixture(t,{briefOnly:true});
  const notified=f.parse(f.prompt('recover','Reconcile an uncertain read-only observation.')).additionalContext;
  const acquisition=JSON.parse(notified.match(/ with (\{"event":"acquire",[^\n]+\})\. Continue/)[1]);
  const slices=[];
  let offset=0,result;
  do{
    result=f.parse(f.invoke('acquire',{...acquisition,offset}));
    assert.ok(['partial','complete'].includes(result.status),JSON.stringify(result));
    slices.push(result.content);
    offset=result.next_offset;
  }while(result.status==='partial');
  const opening=JSON.parse(slices.join('')).context.brief;
  const enter=opening.transitions.subjects[0].destinations.find(route=>route.state==='recovery');
  const submitted={subject:'recover-result',request_id:'recover-readback',level:'G0',facets:['information']};
  // The response can disappear after the controller accepts the record.
  submitRequestAction(f,enter,submitted);
  const recovered=submitRequestAction(f,opening.actions.snapshot).context;
  const receipt=recovered.receipts.find(row=>(row.receipt??row).request_id===submitted.request_id);
  assert.equal((receipt.receipt??receipt).state,'recovery');
  const brief=latestRequestBrief(f);
  assert.match(brief.text,/Read back actual effects and reconcile their receipts before retrying/);
  assert.match(brief.text,/operations[\\/]operations-portability\.json/);
  assert.match(brief.text,/After a lost, stale or uncertain response/);
  assert.equal(brief.actions.snapshot.payload.chat,'chat');
  t.diagnostic('Recovered the exact brief through acquire and reconciled the accepted recovery record through snapshot.');
});

test('REL-TURN-107: generated briefs apply the workspace response language and preserve earlier briefs',t=>{
  const f=requestFixture(t,{briefOnly:true});
  const configurationFile=path.join(f.workspace,'.priv','common','configuration.json');
  const configuration=f.read(configurationFile);
  configuration.response_language={tag:'it-IT',basis:'workspace_selection',evidence:'fixture-user-choice'};
  const saveConfiguration=()=>fs.writeFileSync(configurationFile,JSON.stringify(configuration));
  saveConfiguration();
  const notice=f.parse(f.prompt('language-choice','Explain the available workflow.')).additionalContext;
  assert.match(notice,/Read context[.]brief[.]text/);
  const opening=latestRequestBrief(f);
  const target=JSON.parse(notice.match(/ with (\{"event":"acquire",[^\n]+\})\. Continue/)[1]);
  const chunks=[];
  let offset=0,resultChunk;
  do{
    resultChunk=f.parse(f.invoke('acquire',{...target,offset}));
    assert.ok(['partial','complete'].includes(resultChunk.status),JSON.stringify(resultChunk));
    chunks.push(resultChunk.content);
    offset=resultChunk.next_offset;
  }while(resultChunk.status==='partial');
  assert.equal(JSON.parse(chunks.join('')).context.brief.text,opening.text);
  const italianDirective=/You MUST use it-IT in every user-facing message unless an explicit user instruction selects another language for that response[.]/;
  for(const rule of [italianDirective,/Write internal documents, operational instructions and canonical Operations content in English[.]/,
    /lead with what matters to their request/,/Omit a standalone acknowledgment/,/plain language/,/omit citations to OOP and its rule codes/,/short sentences and lists/,/Show short flows as text/,
        /accessible flat boxes and arrows/,/MUST explain progress step by step/,/how you will correct it or what is blocking the correction/,
    /the result of the correction and any repeat check/,/MUST discover and use verified ISUIR/,
    /If verified ISUIR is unavailable/,/In the final message, ask the question/,/MUST offer numbered options when there are distinct choices/,
    /For an open question, state exactly what information to provide/,/then close the turn/,
    /verify a pertinent, sufficient answer in a later turn before resuming dependent work/])assert.match(opening.text,rule);
  const classify=opening.transitions.subjects[0].destinations.find(route=>route.state==='inquiry');
  const result=submitRequestAction(f,classify,{subject:'language-choice',level:'G0',facets:['information']});
  assert.equal(result.context.receipt.disposition,'accepted');
  assert.equal(result.context.presentation.language,'it-IT');
  const directBrief=latestRequestBrief(f).text;
  assert.match(directBrief,italianDirective);
  assert.match(directBrief,/MUST offer numbered options when there are distinct choices/);
  configuration.response_language.tag='en-GB';
  saveConfiguration();
  f.parse(f.prompt('changed-language','Please continue with the same request.'));
  assert.match(latestRequestBrief(f).text,/You MUST use en-GB in every user-facing message/);
  configuration.response_language.tag='invalid language';
  saveConfiguration();
  f.parse(f.prompt('invalid-language','Please keep the same objective.'));
  const unresolved=latestRequestBrief(f);
  assert.match(unresolved.text,/Resolve the user-facing language under the bootstrap policy/);
  assert.doesNotMatch(unresolved.text,/You MUST use (?:it-IT|en-GB|en) in every user-facing message/);
  const snapshot=f.read(f.requestFile());
  assert.equal(snapshot.revisions[0].context.brief.text,opening.text);
  assert.equal(f.parse(f.invoke('acquire',{...target,offset:0})).status,'context_changed');
  t.diagnostic('Native and direct briefs apply it-IT. Later language changes do not rewrite the saved opening brief.');
});
