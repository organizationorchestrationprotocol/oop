import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const require=createRequire(import.meta.url),k=require('../dist/operations/oop-knowledge.js').knowledgeRecords(),w=k.workflow;
const {currentRecord,retainedProvenance,assurePlan}=require('./fixtures/knowledge.cjs');
const {runtimeGuidance}=require('./runtime-guidance.cjs');
const {composeRuntimeInstructions}=require('./runtime-instructions.cjs');
const {makeController:controllerFactory}=require('./context-controller.cjs'),{config}=require('../dist/oop-controller.js');
const {hardLinkFixture}=require('./fixtures/filesystem.cjs');
const {fixtureInput}=require('./fixtures/context-session.cjs');
function makeController(...args){
  const c=controllerFactory(...args),attest=fixtureInput();
  return {...c,compose:(registration,event,now,native)=>c.compose(registration,attest(event),now,native??event.event==='prompt')};
}
const date='2026-01-02T00:00:00Z',observe=(n,title,fn)=>test(`REL-WORK-${String(n).padStart(3,'0')}: ${title}`,fn);
function meetingContributions(plan,refs,identity){
 const write=(ref,perspective,phase,profile_identity)=>{
   const bytes=JSON.stringify({format:1,work_item:plan.work_item,plan_version:plan.version,perspective,actor:'review-actor',
     phase,observed_at:date,summary:phase==='before'?'Assess the expected result.':'Verify the revised conclusion.',profile_identity});
   refs.set(ref,bytes);
   return identity(bytes);
 };
 const meeting=plan.meeting;
 meeting.super_before_ref='super-before.json';
 meeting.super_after_ref='super-after.json';
 meeting.super_before=write(meeting.super_before_ref,'super','before');
 meeting.super_after=write(meeting.super_after_ref,'super','after');
 for(const row of meeting.participants){
   row.before=write(row.report,row.id,'before',row.content_identity);
   row.after=write(row.response,row.id,'after',row.content_identity);
 }
}
observe(41,'Super KP meeting binds verified strategy, full index, working versions and assertion coverage',()=>{
 const f=fixture(),p=f.record.plan;
 const identity=bytes=>'sha256:'+createHash('sha256').update(bytes).digest('hex');
 const strategy='Verify the measured outcome before relying on it.';
 const indexIdentity=w.identity(f.index);
 const superProfile=JSON.stringify({format:1,index_identity:indexIdentity,
   strategy:[{ref:'strategy.md',provenance:'canonical',content_identity:identity(strategy)}]});
 const refs=new Map([['super.json',superProfile],['strategy.md',strategy],['profile.md',f.document]]);
 const [profile]=f.index.profiles;
 p.meeting={index_identity:indexIdentity,super_ref:'super.json',super_identity:identity(superProfile),
   super_before:identity('initial review'),super_after:identity('review with findings'),coverage:[{
     id:profile.id,revision:profile.revision,content_identity:profile.content_identity,disposition:'relevant',reason:'Applies to the measured outcome.'}],
   participants:[{id:profile.id,revision:profile.revision,content_identity:profile.content_identity,before:identity('initial report'),
     after:identity('reviewed report'),report:'report-ref',response:'reply-ref'}],findings:[]};
 p.assertions=p.steps.map(step=>({id:'ASSERT-'+step.id,requirement:step.id,expected:'The result is observed.',scope:'Current output.',
   evidence:'Read back the result.',failure:'The expected result is absent.'}));
 meetingContributions(p,refs,identity);
 resign(p);
 assert.deepEqual(k.validateRecord(f.record,f.index,'execution',ref=>refs.get(ref)),[]);
 const report=p.meeting.participants[0].report,exactReport=refs.get(report);
 refs.delete(report);
 assert.ok(k.meetingErrors(f.record,f.index,ref=>refs.get(ref)).includes('plan.meeting.contributions'));
 refs.set(report,exactReport);
 p.meeting.findings.push({id:'REFRESH',challenge:'A method is absent.',response:'Obtain a newer profile.',disposition:'resolved',knowledge_changed:true});
 resign(p);
 assert.ok(k.validateRecord(f.record,f.index,'execution',ref=>refs.get(ref)).some(item=>item.item==='plan.meeting.rereview'));
 p.meeting.findings[0].rereview='affected';
 p.meeting.findings[0].refreshed_super=p.meeting.super_after;
 p.meeting.findings[0].dependencies={change:'risk',profiles:[profile.id],findings:[],steps:[p.steps[0].id],
   decisions:[],assertions:[p.assertions[0].id],sources:[{ref:'strategy.md',identity:identity(strategy)}]};
 resign(p);
 assert.ok(k.meetingErrors(f.record,f.index,ref=>refs.get(ref)).includes('plan.meeting.rereview'));
 p.meeting.findings[0].dependencies.change='bounded';
 resign(p);
 assert.deepEqual(k.validateRecord(f.record,f.index,'execution',ref=>refs.get(ref)),[]);
 const setStrategy=source=>{
   const edited=JSON.stringify({format:1,index_identity:indexIdentity,strategy:[source]});
   refs.set('super.json',edited);
   p.meeting.super_identity=identity(edited);
   resign(p);
 };
 const source={ref:'strategy.md',provenance:'prompt',content_identity:identity(strategy),confirmation_ref:'confirmation.json'};
 setStrategy(source);
 assert.ok(k.meetingErrors(f.record,f.index,ref=>refs.get(ref)).includes('plan.meeting.super_profile'));
 const confirmation={...grant(),actions:['confirm_strategy'],source_ref:'observed-decision.json',
   scope:{workspace:'workspace-a',installations:[f.record.installation_uid],resources:[
     {target:'organizational_knowledge',ref:source.ref},{target:'strategy_content',ref:source.content_identity}]}};
 refs.set(source.confirmation_ref,JSON.stringify(confirmation));
 assert.ok(k.meetingErrors(f.record,f.index,ref=>refs.get(ref)).includes('plan.meeting.super_profile'));
 refs.set(confirmation.source_ref,JSON.stringify({decision:'confirmed',authorization:confirmation.id,authority:confirmation.granted_by,
   workspace:confirmation.scope.workspace,installation_uid:f.record.installation_uid,destination:source.ref,
   content_identity:source.content_identity,observed_at:confirmation.observed_at}));
 assert.deepEqual(k.meetingErrors(f.record,f.index,ref=>refs.get(ref)),[]);
 refs.set('strategy.md','Changed source.');
 assert.ok(k.validateRecord(f.record,f.index,'execution',ref=>refs.get(ref)).some(item=>item.item==='plan.meeting.super_profile'));
});
observe(42,'the meeting accepts only a publication of the exact reviewed profile draft',()=>{
 const f=fixture(),p=candidate(f),header=structuredClone(f.header),[original]=f.index.profiles;
 const identity=bytes=>'sha256:'+createHash('sha256').update(bytes).digest('hex');
 header.revision=2;
 header.publication='draft';
 header.supersedes={id:header.id,revision:1};
 header.steps.push({step_id:'NEW',kind:'method',criticality:'mandatory',evidence_kind:'document',text:p.candidate_concepts[0].statement});
 const draft=f.encode(header),draftIdentity=k.identity(draft),indexIdentity=w.identity(f.index);
 const strategy='Verify the observed outcome.';
 const superProfile=JSON.stringify({format:1,index_identity:indexIdentity,index_ref:'reviewed-index.json',
   drafts:[{id:header.id,revision:2,ref:'draft.md',content_identity:draftIdentity}],
   strategy:[{ref:'strategy.md',provenance:'canonical',content_identity:identity(strategy)}]});
 const refs=new Map([['super.json',superProfile],['reviewed-index.json',JSON.stringify(f.index)],['strategy.md',strategy],['draft.md',draft]]);
 p.profiles=[{id:header.id,revision:2,content_identity:draftIdentity,publication:'draft'}];
 p.perspectives.lead.revision=2;
 p.perspectives.lead.steps.push('NEW');
 p.meeting={index_identity:indexIdentity,super_ref:'super.json',super_identity:identity(superProfile),super_before:identity('before'),
   super_after:identity('after'),coverage:[{id:original.id,revision:original.revision,content_identity:original.content_identity,
     disposition:'relevant',reason:'The current profile is the baseline.'}],
   participants:[{id:header.id,revision:2,content_identity:draftIdentity,before:identity('before report'),after:identity('after report'),
     report:'report-ref',response:'reply-ref'}],findings:[]};
 p.assertions=p.steps.map(step=>({id:'ASSERT-'+step.id,requirement:step.id,expected:'The result is observed.',scope:'Current output.',
   evidence:'Read back the result.',failure:'The expected result is absent.'}));
 meetingContributions(p,refs,identity);
 resign(p);
 header.publication='published';
 header.provenance={kind:'validated_plan',plans:[{work_item:f.record.work_item,plan_id:p.id,version:p.version,
   identity:w.planIdentity(p),validation_ref:p.validation.source_ref,validated_at:date,concept_ids:['CONCEPT']}],research:[],source_refs:[]};
 const published=f.encode(header);
 refs.set('current.md',published);
 const {index,errors}=k.deriveIndex([{locator:'current.md',document:published}]);
 assert.deepEqual(errors,[]);
 const read=ref=>refs.get(ref);
 assert.ok(k.meetingErrors(f.record,index,read).includes('plan.meeting.index_identity'));
 f.record.incorporations=[{concept_id:'CONCEPT',plan_identity:w.planIdentity(p),target:header.id,revision:2,
   content_identity:k.identity(published),publication_ref:'published-receipt',readback_ref:'readback-receipt',observed_at:date}];
 assert.deepEqual(k.meetingErrors(f.record,index,read),[]);
 refs.set('current.md',published+'Additional material condition.\n');
 assert.ok(k.meetingErrors(f.record,index,read).includes('plan.meeting.index_identity'));
});
function fixture(){
 const header={format:1,id:'KP-A',revision:1,domains:['domain-a'],applies_when:[{levels:['G2','G3','G4']}],steps:[{step_id:'CHECK',kind:'check',criticality:'mandatory',evidence_kind:'measurement',text:'Measure the result.'}],sources:[],staleness_triggers:[],provenance:retainedProvenance()};
 const encode=h=>'```oop-profile\n'+JSON.stringify(h)+'\n```\n';let document=encode(header),index=k.deriveIndex([{locator:'profile.md',document}]).index;
 const record=currentRecord({classification:{level:'G2',facets:['managed_change']},domains:['domain-a'],profiles:index.profiles.map(e=>({id:e.id,revision:e.revision,content_identity:e.content_identity,disposition:'applied',steps:e.steps.map(s=>({step_id:s.step_id,disposition:'applied',evidence:'fixture://measurement'}))})),missing_domains:[],gaps:[],profile_changes:[],evaluations:[],next_action:'Inspect the result.',updated_at:date,installation_uid:'install-a'},index);
 return {header,encode,document,index,record,read:()=>document};
}
observe(43,'plan validation binds the exact review and approval without requiring display receipts',()=>{
 const f=fixture(),p=f.record.plan;
 delete p.presentation;
 assert.deepEqual(w.planErrors(p,{workItem:p.work_item,state:'planning',profiles:f.record.profiles}),[]);
 p.validation.plan_identity='sha256:'+'0'.repeat(64);
 assert.ok(w.planErrors(p,{workItem:p.work_item,state:'planning',profiles:f.record.profiles})
   .some(error=>error.code==='knowledge_plan_unvalidated'));
});

const validate=(f,state='execution')=>k.validateRecord(f.record,f.index,state,f.read);
const resign=p=>{p.validation.plan_identity=w.planIdentity(p);return assurePlan(p);};
function candidate(f,change='add'){
 f.record.plan.research={status:'performed',search:'Targeted method research.',sources_read:[{locator:'fixture://primary-method',observed_at:date,part:'Relevant method.'}],unavailable:[],differences:'Adds the missing method.',conflicts:[]};
 f.record.plan.candidate_concepts=[{id:'CONCEPT',statement:'Retain the validated method.',domains:['domain-a'],target:{kind:'profile',id:'KP-A',from_revision:1,change,step_id:'NEW'}}];resign(f.record.plan);return f.record.plan;
}
function grant(){return {format:1,id:'AUTH',decision:'granted',granted_by:'owner',source_ref:'fixture://consent',observed_at:date,scope:{workspace:'workspace-a',installations:[],resources:[{target:'canonical',ref:'main'}]},actions:['publish'],conditions:[],expires_at:null,revocation:{status:'current',reference:'fixture://current'},plan_ref:null,native_receipts:[]};}
const request={workspace:'workspace-a',installation:'install-a',tool_type:'runtime-a',action:'publish',target:'canonical',ref:'main',now:date};
function privateScope(t,tool='runtime-a',installation='install-a'){
 const root=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'oop-guidance-'))),owned=path.join(root,'.priv','runtime-'+tool);fs.mkdirSync(owned,{recursive:true});
 fs.mkdirSync(path.join(root,'.priv','common'));fs.writeFileSync(path.join(root,'.priv','common','configuration.json'),JSON.stringify({format:1,workspace:{id:'fixture'},instructions:[]}));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));return {root,owned,installation};
}
function guide(scope,tool='runtime-a',authorizations=[]){
 const {instruction,runtimeDocument}=require('./fixtures/context-session.cjs');
 const locator=path.join(scope.owned,'configuration.json');
 const records=[instruction('Resolve actual native consent before effects.',authorizations[0])];
 fs.writeFileSync(locator,JSON.stringify(runtimeDocument({runtime_name:tool,installation_uid:scope.installation},{instructions:records, guidance:{source_ref:'fixture://integration',applicability:'Owned integration only.'}}))+'\n');
 return locator;
}
observe(1,'complete emitted contract keeps declaration 1 distinct from record profile and index 2',()=>{
 const c=JSON.parse(fs.readFileSync('dist/operations/knowledge-contract.json')),f=fixture();assert.deepEqual(c.versions,w.versions);assert.equal(f.index.format,1);assert.equal(f.record.format,1);assert.deepEqual(w.schemaErrors(f.record,'record'),[]);
 const missing=structuredClone(f.record);delete missing.plan;assert.ok(w.schemaErrors(missing,'record').length);assert.ok(validate({...f,record:missing}).length);
});
observe(2,'planning preparation is allowed but draft execution is rejected',()=>{const f=fixture();f.record.plan.state='draft';delete f.record.plan.validation;assert.deepEqual(validate(f,'planning'),[]);assert.ok(validate(f).some(e=>e.code==='knowledge_plan_unvalidated'));});
observe(3,'validation binds exact content version and satisfied conditions',()=>{const f=fixture();assert.deepEqual(validate(f),[]);f.record.plan.objective='Changed scope.';assert.ok(validate(f).some(e=>e.code==='knowledge_plan_unvalidated'));resign(f.record.plan);f.record.plan.validation.conditions_satisfied=false;assert.ok(validate(f).length);});
observe(4,'every applied perspective and method step is represented',()=>{const f=fixture();f.record.plan.perspectives.lead.steps=[];resign(f.record.plan);assert.ok(validate(f).some(e=>e.item.startsWith('plan.perspective:')));});
observe(5,'unresolved findings require an explicit linked owner decision',()=>{const f=fixture(),p=f.record.plan;p.perspectives.lead.findings=[{id:'CONFLICT',statement:'Two incompatible methods.',resolution:'owner_decision',decision_ref:'DEC'}];resign(p);assert.ok(validate(f).length);p.decisions=[{id:'DEC',statement:'Use the scoped method.',options:['a','b'],decision_ref:'fixture://owner-choice'}];resign(p);assert.deepEqual(validate(f),[]);});
observe(6,'meaningful subjective choices require alternatives without blanket redundant approval',()=>{const f=fixture(),p=f.record.plan;p.interpretation=[{term:'good',kind:'choice',criteria:[],alternatives:[{id:'a',description:'Option A.',criteria:[]}]}];resign(p);assert.ok(validate(f).length);p.interpretation[0].alternatives.push({id:'b',description:'Option B.',criteria:[]});resign(p);assert.deepEqual(validate(f),[]);});
observe(7,'approved concepts block execution until actual publication and readback',()=>{const f=fixture();candidate(f);assert.deepEqual(validate(f,'planning'),[]);assert.ok(validate(f).some(e=>e.code==='knowledge_incorporation_pending'));});
observe(8,'publication requires exact plan provenance and pertinent revision bytes',()=>{const f=fixture(),p=candidate(f),h=structuredClone(f.header);h.revision=2;h.steps.push({step_id:'NEW',kind:'method',criticality:'mandatory',evidence_kind:'document',text:p.candidate_concepts[0].statement});h.provenance={kind:'validated_plan',plans:[{work_item:f.record.work_item,plan_id:p.id,version:p.version,identity:w.planIdentity(p),validation_ref:p.validation.source_ref,validated_at:date,concept_ids:['CONCEPT']}],research:[],source_refs:[]};
 const incorporation={concept_id:'CONCEPT',plan_identity:w.planIdentity(p),target:'KP-A',revision:2,content_identity:'sha256:'+'a'.repeat(64),publication_ref:'fixture://published',readback_ref:'fixture://readback',observed_at:date};
 const args={workItem:f.record.work_item,state:'execution',profiles:f.record.profiles,incorporations:[incorporation],readProfile:()=>h};assert.deepEqual(w.planErrors(p,args),[]);h.provenance.plans[0].identity='sha256:'+'b'.repeat(64);assert.ok(w.planErrors(p,args).length);
});
observe(9,'removed concepts preserve provenance while requiring absence of removed method',()=>{const f=fixture(),p=candidate(f,'remove'),h=structuredClone(f.header);h.revision=2;h.provenance={kind:'validated_plan',plans:[{work_item:f.record.work_item,plan_id:p.id,version:1,identity:w.planIdentity(p),validation_ref:p.validation.source_ref,validated_at:date,concept_ids:['CONCEPT']}],research:[],source_refs:[]};const args={workItem:f.record.work_item,state:'execution',profiles:f.record.profiles,incorporations:[{concept_id:'CONCEPT',plan_identity:w.planIdentity(p),target:'KP-A',revision:2,content_identity:'sha256:'+'a'.repeat(64),publication_ref:'fixture://published',readback_ref:'fixture://readback',observed_at:date}],readProfile:()=>h};assert.deepEqual(w.planErrors(p,args),[]);h.steps.push({...h.steps[0],step_id:'NEW'});assert.ok(w.planErrors(p,args).length);});
observe(10,'current profiles replace separate review with attributable provenance',()=>{const f=fixture();assert.deepEqual(k.validateHeader(f.header),[]);f.header.review={status:'approved'};assert.ok(k.validateHeader(f.header).length);delete f.header.review;f.header.publication='published';f.header.provenance={kind:'draft_research',plans:[],research:[],source_refs:[]};assert.ok(k.validateHeader(f.header).includes('provenance.unvalidated_draft'));});
observe(11,'profile publication CLI rejects changed bytes at the same revision',t=>{const scope=privateScope(t),f=fixture(),before=path.join(scope.root,'before.md'),after=path.join(scope.root,'after.md');fs.writeFileSync(before,f.document);fs.writeFileSync(after,f.document+'Changed prose.\n');const run=spawnSync(process.execPath,['dist/operations/oop-knowledge.js','profile',after,'--previous',before],{encoding:'utf8'});assert.notEqual(run.status,0);assert.ok(JSON.parse(run.stdout).errors.some(e=>e.item==='profile.immutable_revision'));});
observe(12,'closed archives validate against closure snapshots independent of current index',()=>{const f=fixture(),snapshot={schema_ref:'oop-knowledge-record-1',scope_ref:f.record.work_item,closure_ref:'fixture://closure',closed_at:date,record_identity:k.identity(k.canonical(f.record)),profiles:[{locator:'profile.md',document:f.document}]};assert.deepEqual(k.validateClosureSnapshot(f.record,snapshot,'closed'),[]);f.index=k.emptyIndex();assert.deepEqual(k.validateClosureSnapshot(f.record,snapshot,'closed'),[]);assert.ok(validate(f,'closed').length);});
observe(13,'unknown history and absent closure cannot be used to downgrade open work',()=>{const f=fixture(),snapshot={schema_ref:'unknown'};assert.equal(k.validateClosureSnapshot(f.record,snapshot,'closed')[0].code,'closure_evidence_unavailable');snapshot.schema_ref='oop-knowledge-record-1';assert.ok(k.validateClosureSnapshot(f.record,snapshot,'execution').length);});
observe(14,'small managed plans remain compact with one perspective and no invented alternatives',()=>{const f=fixture();assert.deepEqual(validate(f),[]);assert.equal(f.record.plan.perspectives.consultations.length,0);assert.equal(f.record.plan.interpretation.length,0);assert.ok(Buffer.byteLength(JSON.stringify(f.record.plan))<3200);});
observe(15,'guidance belongs to the exact runtime directory',t=>{const scope=privateScope(t),locator=guide(scope),g=runtimeGuidance();assert.equal(g.discover(scope,{runtime_name:'runtime-a'}).locator,locator);const peer={...scope,owned:path.join(path.dirname(scope.owned),'runtime-runtime-b')};fs.mkdirSync(peer.owned);assert.equal(g.discover(peer,{runtime_name:'runtime-b'}).status,'missing');assert.equal(g.discover(scope,{runtime_name:'runtime-b'}).status,'unknown');assert.equal(g.discover(scope,{runtime_name:'runtime-a',installation_uid:'peer-install'}).status,'unknown');assert.equal(g.discover(scope,{}).status,'unknown');});
observe(16,'missing incomplete and linked guidance never claims readiness',t=>{const scope=privateScope(t),g=runtimeGuidance();assert.equal(g.discover(scope,{runtime_name:path.basename(scope.owned).slice("runtime-".length)}).status,'missing');const locator=guide(scope);for(const invalid of ['null','[]','{\"format\":1,\"format\":2}',JSON.stringify({format:1,instructions:['x'.repeat(2001)]})]){fs.writeFileSync(locator,invalid);assert.notEqual(g.discover(scope,{runtime_name:path.basename(scope.owned).slice("runtime-".length)}).status,'available');}fs.writeFileSync(locator,'# Incomplete');assert.equal(g.discover(scope,{runtime_name:path.basename(scope.owned).slice("runtime-".length)}).status,'invalid');fs.unlinkSync(locator);const other=path.join(scope.root,'other.md');fs.writeFileSync(other,'untrusted');hardLinkFixture(t,other,locator);assert.equal(g.discover(scope,{runtime_name:path.basename(scope.owned).slice("runtime-".length)}).status,'invalid');});
observe(17,'formal authorizations select exact action target and scope without inferring native consent',()=>{const a=grant();assert.deepEqual(w.authorizationErrors(a),[]);assert.equal(w.applicableAuthorization(a,request),true);assert.equal(a.native_receipts.length,0);assert.equal(w.applicableAuthorization(a,{...request,ref:'other'}),false);a.scope.installations=['install-b'];assert.equal(w.applicableAuthorization(a,request),false);});
observe(18,'expiry revocation and changed validated plan invalidate retained grants',()=>{const a=grant();a.expires_at='2025-01-01T00:00:00Z';assert.equal(w.applicableAuthorization(a,request),false);a.expires_at=null;a.revocation.status='revoked';assert.equal(w.applicableAuthorization(a,request),false);a.revocation.status='current';a.plan_ref={id:'PLAN',version:1,identity:'sha256:'+'a'.repeat(64)};assert.equal(w.applicableAuthorization(a,request),false);assert.equal(w.applicableAuthorization(a,{...request,plan_ref:a.plan_ref}),true);});
observe(19,'native receipts retain installation ownership in a tool guide',t=>{const scope=privateScope(t),a=grant();a.native_receipts=[{installation_uid:'install-a',reference:'fixture://native-receipt',status:'observed'}];guide(scope,'runtime-a',[a]);const result=runtimeGuidance().discover(scope,{runtime_name:path.basename(scope.owned).slice("runtime-".length)});assert.equal(result.status,'available');assert.equal(result.instructions[0].authorization.id,'AUTH');assert.deepEqual(w.authorizationErrors(result.instructions[0].authorization),[]);assert.deepEqual(result.instructions[0].authorization.native_receipts,[]);assert.ok(!JSON.stringify(result).includes('fixture://native-receipt'));});
observe(20,'common instruction sets contain complete formal grants from structured owned source',()=>{const a=grant(),r={format:1,record_type:'oop_runtime_instruction',id:'grant',layer:'workspace',status:'active',title:'Scoped publication.',text:'Perform authorized publication.',applies_to:'Current workspace.',effect:'adds',authority:{granted_by:'owner',evidence_ref:'fixture://consent',granted_at:date},author_runtime:'install-a',created_at:date,supersedes:[],authorization:a};const compose=()=>composeRuntimeInstructions({layers:{organization:{state:'available',records:[]},workspace:{state:'available',records:[r]}},canonical:()=>true,contractIds:[],sourceIdentity:'sha256:'+'a'.repeat(64),sha:k.identity});const first=compose();assert.deepEqual(first.conflicts,[]);assert.ok(first.text.includes(JSON.stringify(a)));a.decision='revoked';const second=compose();assert.notEqual(second.identity,first.identity);assert.ok(second.text.includes('"decision":"revoked"'));});
observe(21,'partial publication and pending native consent persist precise authority and resume facts',()=>{const f=fixture();f.record.publications=[{id:'PUB',target:'canonical',status:'uncertain',deciding_authority:'native permission gate',reason:'Consent missing.',partial_effects:['Local commit prepared.'],resume_condition:'Observe permission and reconcile remote before retry.'}];assert.deepEqual(validate(f,'planning'),[]);delete f.record.publications[0].resume_condition;assert.ok(validate(f,'planning').length);});
observe(22,'malformed contract data rejects unknown fields without runtime crashes',()=>{const f=fixture();f.record.plan.perspectives.lead.extra=true;assert.ok(validate(f).length);const a=grant();a.native_receipts=[null];assert.ok(w.authorizationErrors(a).length);});
observe(23,'subject matter decisions need a deliverable instead of forced profile incorporation',()=>{const f=fixture(),e=f.record.events[0];e.kind='decision';e.disposition='subject_matter';e.deliverable_ref='fixture://deliverable';assert.deepEqual(validate(f,'planning'),[]);delete e.deliverable_ref;assert.ok(validate(f,'planning').length);});
observe(24,'plan identity excludes receipts but changes with interpretation and effect scope',()=>{const p=fixture().record.plan,before=w.planIdentity(p);p.validation.original_ref='fixture://other-original';assert.equal(w.planIdentity(p),before);p.effects.push({id:'WRITE',kind:'outward',action:'publish',target:'canonical',reversibility:'revert',risk:'bounded',verification:'readback',authorization_ref:'AUTH'});assert.notEqual(w.planIdentity(p),before);});
observe(25,'a new prompt cannot authorize execution with an unreviewed plan',t=>{
 const scope=privateScope(t),f=fixture(),operations=path.join(scope.root,'operations');fs.mkdirSync(operations);fs.mkdirSync(path.join(scope.root,'.priv','common','oop'),{recursive:true});guide(scope);
 fs.writeFileSync(path.join(operations,'profile.md'),f.document);fs.writeFileSync(path.join(operations,k.INDEX),k.canonical(f.index));
 const registration={format:1,interface:'oop-context-1',runtime_name:'runtime-a',installation_uid:'install-a',owned_scope:scope.owned,project_root:scope.root,lifecycle:'active',filesystem_local:true,instruction_sources:{organization:null}},engine=makeController(config,()=>assert.fail('unexpected synchronization'));
 const attest=fixtureInput(),prompt=()=>engine.compose(registration,attest({event:'prompt',chat:'chat'}),new Date(date),true).context;
 const submit=(current,state,suffix='')=>{f.record.input_coverage[0].id=current.knowledge_input.reference;f.record.events[0].input_ref=f.record.input_coverage[0].id;fs.writeFileSync(path.join(operations,'WI-1.json'),JSON.stringify({id:'WI-1',state:'in_progress',knowledge:f.record}));return engine.compose(registration,{event:'record',chat:'chat',request_id:'request-'+current.turn+'-'+suffix,subject:'subject',turn:current.turn,expected_version:current.version,state,level:'G2',related_ticket:true,facets:['managed_change'],relation:'continuation',work_item:'WI-1',domains:['domain-a'],knowledge:{format:1,record_ref:'WI-1.json',record_identity:k.identity(k.canonical(f.record)),profiles:f.record.profiles.map(p=>({id:p.id,revision:p.revision,content_identity:p.content_identity,disposition:p.disposition,steps:p.steps.map(s=>({step_id:s.step_id,disposition:s.disposition}))}))}},new Date(date)).context;};
 const first=prompt();assert.equal(first.tool_instructions.status,'available');
 const unverifiedPlan=structuredClone(f.record.plan);f.record.plan.state='draft';delete f.record.plan.validation;delete f.record.plan.presentation;
 const preparation=submit(first,'planning','prepare');assert.equal(preparation.status,'record_accepted');
 const next=prompt();assert.equal(next.turn,first.turn);
 const reconciled=submit(next,'planning','reconcile');assert.equal(reconciled.status,'record_accepted');
 f.record.plan=unverifiedPlan;
 for(const state of ['execution','verification']){
   const result=submit(reconciled,state,'current-'+state);
   assert.ok(['knowledge_plan_invalid','stale_or_invalid_transition'].includes(result.status));
   assert.notEqual(result.receipt?.disposition,'accepted');
 }
});
observe(26,'new profile revision can satisfy approved incorporation without mutating approved perspective',()=>{const f=fixture(),p=candidate(f);const profiles=structuredClone(f.record.profiles);profiles[0].revision=2;profiles[0].steps.push({step_id:'NEW',disposition:'planned'});const header=structuredClone(f.header);header.revision=2;header.steps.push({step_id:'NEW',text:p.candidate_concepts[0].statement});header.provenance={plans:[{work_item:f.record.work_item,plan_id:p.id,version:1,identity:w.planIdentity(p),validation_ref:p.validation.source_ref,concept_ids:['CONCEPT']}]};const incorporation={concept_id:'CONCEPT',plan_identity:w.planIdentity(p),target:'KP-A',revision:2,content_identity:'sha256:'+'a'.repeat(64),publication_ref:'fixture://published',readback_ref:'fixture://readback',observed_at:date};assert.deepEqual(w.planErrors(p,{workItem:f.record.work_item,state:'execution',profiles,incorporations:[incorporation],readProfile:()=>header}),[]);});
observe(27,'schema array bounds are independent and examples are structurally usable',()=>{const c=w.contract();assert.equal(c.$defs.record.properties.scopes.maxItems,32);assert.equal(c.$defs.plan.properties.draft_profiles.maxItems,128);assert.equal(c.$defs.index.properties.domains.maxItems,16384);for(const name of ['record','profile','authorization'])assert.deepEqual(w.schemaErrors(c.examples[name],name),[]);const r=c.examples.record;assert.deepEqual(k.validateRecord(r,k.emptyIndex(),'planning',()=>assert.fail('unexpected read')),[]);});
observe(28,'new research drafts require observed sources or a specific coded exemption',()=>{const f=fixture(),p=candidate(f);delete p.research;resign(p);assert.ok(validate(f,'planning').length);p.research={status:'exempt',search:'Only owner preference applies.',sources_read:[],unavailable:[],differences:'No factual method claim.',conflicts:[],exemption:{code:'pure_preference',reason:'Choice has no external factual basis.'}};resign(p);assert.deepEqual(validate(f,'planning'),[]);p.research.exemption.code='unspecified';resign(p);assert.ok(validate(f,'planning').length);});
observe(29,'closure evidence cannot make an earlier knowledge schema executable',()=>{
 const f=fixture(),header=structuredClone(f.header),record={...f.record,format:2};
 delete header.format;delete header.provenance;
 const document=f.encode(header),before=k.canonical(record);
 const closure={schema_ref:'oop-knowledge-record-1',scope_ref:record.work_item,closure_ref:'fixture://closed',closed_at:date,record_identity:k.identity(before),profiles:[{locator:'profile.md',document}]};
 assert.ok(k.deriveIndex([{locator:'profile.md',document}]).errors.length);
 assert.ok(k.validateClosureSnapshot(record,closure,'closed').length);
 assert.ok(k.validateRecord(record,f.index,'execution',()=>document).length);
 assert.equal(k.canonical(record),before);
});
observe(30,'A-01 multidisciplinary plans cite lead and consulted profile steps',()=>{const f=fixture(),p=f.record.plan,other={...structuredClone(f.record.profiles[0]),id:'KP-B'};p.profiles.push({id:'KP-B',revision:1,content_identity:other.content_identity,publication:'published'});p.perspectives.consultations.push({profile:'KP-B',revision:1,steps:['CHECK'],conclusions:['Check the independent domain.'],findings:[],trace:[{control:'CHECK',activities:['INSPECT']}]});resign(p);assert.deepEqual(w.planErrors(p,{workItem:f.record.work_item,state:'execution',profiles:[...f.record.profiles,other]}),[]);p.perspectives.consultations=[];resign(p);assert.ok(w.planErrors(p,{workItem:f.record.work_item,state:'execution',profiles:[...f.record.profiles,other]}).length);});
observe(31,'A-09 transmitted preparation example is accepted on first controller submission',t=>{
 const scope=privateScope(t,'runtime-a','install-example'),operations=path.join(scope.root,'operations');fs.mkdirSync(operations);fs.mkdirSync(path.join(scope.root,'.priv','common','oop'),{recursive:true});
 const c=JSON.parse(fs.readFileSync('dist/operations/knowledge-contract.json')),r=structuredClone(c.examples.record),registration={format:1,interface:'oop-context-1',runtime_name:'runtime-a',installation_uid:'install-example',owned_scope:scope.owned,project_root:scope.root,lifecycle:'active',filesystem_local:true,instruction_sources:{organization:null}},engine=makeController(config,()=>assert.fail('unexpected synchronization'));
 const current=engine.compose(registration,{event:'prompt',chat:'schema-chat'},new Date(date)).context;r.input_coverage[0].id=current.knowledge_input.reference;r.events[0].input_ref=r.input_coverage[0].id;fs.writeFileSync(path.join(operations,'example.json'),JSON.stringify({id:r.work_item,state:'planning',knowledge:r}));
 const result=engine.compose(registration,{event:'record',chat:'schema-chat',request_id:'request',subject:'subject',turn:current.turn,expected_version:current.version,state:'planning',level:'G2',related_ticket:true,facets:r.classification.facets,relation:'independent',work_item:r.work_item,domains:r.domains,knowledge:{format:c.versions.declaration,record_ref:'example.json',record_identity:k.identity(k.canonical(r)),profiles:[],missing_domains:r.missing_domains}},new Date(date)).context;assert.equal(result.status,'record_accepted',JSON.stringify(result));assert.equal(result.receipt.knowledge.status,'verified');assert.equal(config.knowledge_contract.content_identity,k.identity(fs.readFileSync('dist/operations/knowledge-contract.json','utf8')));
 const cli=spawnSync(process.execPath,['dist/operations/oop-knowledge.js','work-item',operations,path.join(operations,'example.json'),'--transition','presentation'],{encoding:'utf8'});
 const offline=JSON.parse(cli.stdout),readiness=result.receipt.knowledge.plan_readiness;
 assert.equal(cli.status,1);
 assert.deepEqual(readiness,{plan_identity:offline.plan_identity,status:'blocked',errors:offline.errors});
});
observe(32,'A-04 two retained candidates publish and read back while a removed proposal stays historical',t=>{
 const scope=privateScope(t),f=fixture(),p=candidate(f),removed=structuredClone(p);removed.candidate_concepts.push({...structuredClone(p.candidate_concepts[0]),id:'REMOVED'});f.record.plan_history=[{id:p.id,version:1,identity:w.planIdentity(removed),reference:'fixture://presented-version'}];p.version=2;
 p.profiles.push({id:'KP-B',revision:1,content_identity:f.record.profiles[0].content_identity,publication:'published'});p.perspectives.consultations.push({profile:'KP-B',revision:1,steps:['CHECK'],conclusions:['Apply the second pertinent method.'],findings:[],trace:[{control:'CHECK',activities:['INSPECT']}]});p.candidate_concepts.push({...structuredClone(p.candidate_concepts[0]),id:'CONCEPT-B',target:{...p.candidate_concepts[0].target,id:'KP-B'}});resign(p);
 const documents=new Map(),incorporations=[];
 for(const c of p.candidate_concepts){const h=structuredClone(f.header);h.id=c.target.id;h.revision=2;h.publication='published';h.steps.push({step_id:'NEW',kind:'method',criticality:'mandatory',evidence_kind:'document',text:c.statement});h.provenance={kind:'validated_plan',plans:[{work_item:p.work_item,plan_id:p.id,version:p.version,identity:w.planIdentity(p),validation_ref:p.validation.source_ref,validated_at:date,concept_ids:[c.id]}],research:[{locator:'fixture://primary-method',observed_at:date,part:'Relevant method.',class:'primary'}],source_refs:[]};const bytes=f.encode(h);assert.deepEqual(k.parseProfile(bytes).errors,[]);const file=path.join(scope.root,h.id+'.md');fs.writeFileSync(file,bytes,{flag:'wx'});assert.equal(fs.readFileSync(file,'utf8'),bytes);documents.set(h.id+'.md',bytes);incorporations.push({concept_id:c.id,plan_identity:w.planIdentity(p),target:h.id,revision:2,content_identity:k.identity(bytes),publication_ref:'fixture://local-canonical/'+h.id,readback_ref:'fixture://readback/'+h.id,observed_at:date});}
 const index=k.deriveIndex([...documents].map(([locator,document])=>({locator,document}))).index;f.record.incorporations=incorporations;f.record.profiles=index.profiles.map(e=>({id:e.id,revision:e.revision,content_identity:e.content_identity,disposition:'applied',steps:e.steps.map(s=>({step_id:s.step_id,disposition:'planned'}))}));f.record=currentRecord(f.record,index);assert.deepEqual(k.validateRecord(f.record,index,'execution',locator=>documents.get(locator)),[]);assert.equal(incorporations.length,2);assert.ok(![...documents.values()].some(bytes=>bytes.includes('REMOVED')));assert.ok(f.record.plan_history.length);
});
observe(33,'explicit successor excludes an immutable predecessor without latest-number guessing',()=>{const f=fixture(),h=structuredClone(f.header);h.revision=2;h.supersedes={id:h.id,revision:1};const newer=f.encode(h),profiles=[{locator:'old.md',document:f.document},{locator:'new.md',document:newer}],derived=k.deriveIndex(profiles);assert.deepEqual(derived.errors,[]);assert.equal(derived.index.profiles.length,1);assert.equal(derived.index.profiles[0].revision,2);assert.equal(profiles[0].document,f.document);delete h.supersedes;assert.ok(k.deriveIndex([{locator:'old.md',document:f.document},{locator:'new.md',document:f.encode(h)}]).errors.length);});
observe(34,'contract limits and conditional rules equal the validator rules from one source',()=>{
 const contract=w.contract(),defs=contract.$defs,owner=n=>{const b=n?.type==='array'?n.items:n;return b?.$ref?defs[b.$ref.split('/').at(-1)]:b;};
 for(const [key,limit]of Object.entries(w.textLimits)){
  if(key==='locator'){assert.equal(defs.declaration.properties.record_ref.maxLength,limit);continue;}
  const [name,...fields]=key.split('.');let node=defs[name];for(const field of fields)node=owner(node).properties[field];
  if(node.type==='array')for(const p of Object.values(node.items.properties))assert.equal(p.maxLength,limit,key);else assert.equal(node.maxLength,limit,key);
 }
 const source=fs.readFileSync(new URL('./knowledge-records.cjs',import.meta.url),'utf8');
 assert.deepEqual([...source.matchAll(/text\(([^()]*),\d+\)/g)].map(m=>m[1]).filter(v=>!v.startsWith('review.')),[]);
 const f=fixture(),step=f.record.profiles[0].steps[0];step.evidence.reference='r'.repeat(4096);f.record.updated_at=date;
 assert.equal(validate(f).some(e=>e.item?.includes('evidence')),false);step.evidence.reference+='r';assert.ok(validate(f).length);
 const event={id:'E-1',input_ref:'input-1',kind:'information',statement:'Use the frame.',source_ref:'fixture://e',observed_at:date,affected_profiles:[],disposition:'subject_matter',deliverable_ref:'fixture://deliverable'};
 assert.ok(w.schemaErrors(event,'event').length);assert.deepEqual(w.schemaErrors({...event,kind:'decision'},'event'),[]);
 assert.deepEqual(defs.plan.properties.interpretation.items.allOf[0].then.properties.alternatives.minItems,2);
 assert.match(contract.validation_rules.records,/missing domain references a gap with action new_profile/);assert.match(contract.validation_rules.plan,/including steps disposed as not applicable/);
 assert.ok(defs.record.properties.input_coverage.items.properties.status.enum.includes('runtime_notice'));
});
observe(35,'approval-ready managed plans require ordered phases, both impact assessments and both diagram decisions',()=>{
 const f=fixture(),p=f.record.plan;p.state='draft';delete p.validation;
 assert.deepEqual(validate(f,'presentation'),[]);
 for(const field of ['components','people','use_cases','flow']){
  const saved=p.waterfall[field];delete p.waterfall[field];assert.ok(validate(f,'presentation').length,field);p.waterfall[field]=saved;
 }
 [p.waterfall.phases[0],p.waterfall.phases[1]]=[p.waterfall.phases[1],p.waterfall.phases[0]];
 assert.ok(validate(f,'presentation').some(e=>e.item==='plan.waterfall.phases'));
 delete p.waterfall;assert.ok(validate(f,'presentation').some(e=>e.item.startsWith('plan.waterfall')));
 p.state='draft';assert.deepEqual(validate(f,'planning'),[]);
});
observe(36,'diagram disposition and exact before and after illustrations bind approval',()=>{
 const f=fixture(),p=f.record.plan;
 const flow=structuredClone(p.waterfall.flow);
 p.waterfall.flow={status:'unavailable',reason:'The current process is undocumented.',evidence:'The current process record has no flow.',reassess_when:'The operator confirms the current process.'};
 assert.ok(validate(f).some(e=>e.code==='knowledge_plan_unvalidated'));
 assert.deepEqual(validate({...f,record:{...f.record,plan:resign(p)}}),[]);
 delete p.waterfall.flow.reassess_when;assert.ok(validate(f).length);
 const views={before:flow.before.graph,after:flow.after.graph};
 let content=JSON.stringify(views);
 f.read=locator=>locator==='views.json'?content:f.document;
 const content_identity='sha256:'+createHash('sha256').update(content).digest('hex');
 const reference={format:'oop-view-graph-1',reference:'views.json',content_identity,selector:'before',view_identity:w.identity(views.before)};
 p.waterfall.flow={...flow,before:reference};resign(p);assert.deepEqual(validate(f),[]);
 reference.selector='after';resign(p);
 assert.ok(validate(f).some(e=>e.code==='knowledge_view_unverified'&&e.item==='plan.waterfall.flow.before'));
 reference.selector='missing';resign(p);assert.ok(validate(f).some(e=>e.code==='knowledge_view_unverified'));
 reference.selector='before';resign(p);content+='\n';assert.ok(validate(f).some(e=>e.received==='resource identity mismatch'));
 content=JSON.stringify(views);reference.content_identity='sha256:'+'2'.repeat(64);
 assert.ok(validate(f).some(e=>e.code==='knowledge_plan_unvalidated'));
});
observe(37,'draft contributions are traceable and closure requires the current plan contract',()=>{
 const f=fixture(),p=f.record.plan;
 p.profiles.push({id:'KP-DRAFT',revision:1,content_identity:'sha256:'+'a'.repeat(64),publication:'draft'});
 resign(p);assert.ok(validate(f).some(e=>e.item==='plan.perspective:KP-DRAFT'));
 p.perspectives.consultations.push({profile:'KP-DRAFT',revision:1,steps:[],conclusions:['Check whether support can handle exceptions.'],findings:[]});
 resign(p);assert.deepEqual(validate(f),[]);
 p.profiles.pop();p.perspectives.consultations.pop();delete p.waterfall;resign(p);
 const snapshot={schema_ref:f.record.schema_ref,scope_ref:f.record.work_item,closure_ref:'fixture://closure',closed_at:date,record_identity:k.identity(k.canonical(f.record)),profiles:[{locator:'profile.md',document:f.document}]};
 assert.ok(k.validateClosureSnapshot(f.record,snapshot,'closed').some(e=>e.item==='plan.waterfall'));
 assert.ok(validate(f).some(e=>e.item==='plan.waterfall'));
});
observe(38,'draft is editable but presentation requires exact review, graphs and linked profile evidence',()=>{
 const f=fixture(),p=f.record.plan;
 p.state='draft';delete p.validation;delete p.presentation;
 const flow=p.waterfall.flow;
 p.waterfall.flow={status:'ready',before:{text:'Open the current form.'},after:{text:'Show the changed form.'}};
 delete p.perspectives.lead.trace;delete p.review;
 assert.deepEqual(validate(f,'planning'),[]);
 const errors=validate(f,'presentation');
 assert.deepEqual(errors.map(e=>e.code),['knowledge_view_unverified','knowledge_view_unverified','knowledge_trace_invalid','knowledge_plan_review_unverified']);
 p.waterfall.flow=flow;
 p.perspectives.lead.trace=[{control:'CHECK',activities:['INSPECT']}];
 assurePlan(p);delete p.presentation;
 assert.deepEqual(validate(f,'presentation'),[]);
 assert.ok(validate(f).some(e=>e.code==='knowledge_plan_unvalidated'));
 assurePlan(p);
 p.steps[0].expected_evidence='A new expected result.';
 assert.ok(validate(f,'presentation').some(e=>e.code==='knowledge_plan_review_unverified'));
});

observe(40,'readable plan presentation requires all current semantic review dispositions',()=>{
 const f=fixture(),p=f.record.plan;
 assert.deepEqual(validate(f),[]);
 const assessed=p.review.readability;
 delete p.review.readability;
 assert.ok(validate(f,'presentation').some(e=>e.code==='knowledge_plan_readability_unverified'));
 p.review.readability={...assessed,complete_cases:false};
 assert.ok(validate(f,'presentation').some(e=>e.code==='knowledge_plan_readability_unverified'));
 p.review.readability=assessed;
 assert.deepEqual(validate(f,'presentation'),[]);
});

observe(39,'current transitions enforce specialist coverage while draft recovery remains reachable',()=>{
 const f=fixture(),p=f.record.plan;
 delete f.record.coverage;
 assert.ok(validate(f,'execution').some(e=>e.item==='coverage'));
 p.state='draft';delete p.validation;delete p.presentation;
 assert.deepEqual(validate(f,'planning'),[]);
 assert.ok(validate(f,'presentation').some(e=>e.item==='coverage'));
 const base={id:'NEED-SPECIALIST',need:'Verify the affected result.',domain:'domain-a',competency:'Measurement'};
 f.record.gaps=[{id:'GAP-A',description:'Method unverified',affected_work:'Inspect result',action:'external_dependency',action_ref:'fixture://method',resume_condition:'Method verified',status:'open'}];
 f.record.coverage=[{...base,status:'gap',gap_ref:'GAP-A'}];
 assert.deepEqual(validate(f,'planning'),[]);
 assert.ok(validate(f,'presentation').some(e=>e.item==='coverage[0].gap_ref'));
 f.record.coverage=[{...base,status:'covered',method:'Measure the result.',activity_ref:'INSPECT',profile:{id:'KP-A',revision:1,step_id:'CHECK'}}];
 assert.deepEqual(validate(f,'presentation'),[]);
 f.record.coverage[0].profile.revision=2;
 assert.ok(validate(f,'presentation').some(e=>e.item==='coverage[0].profile'));
 f.record.coverage[0].profile.revision=1;
 f.record.coverage[0].activity_ref='MISSING';
 assert.ok(validate(f,'presentation').some(e=>e.item==='coverage[0].activity_ref'));
 f.record.coverage[0].activity_ref='INSPECT';
 f.record.coverage.push({...f.record.coverage[0]});
 assert.ok(validate(f,'presentation').some(e=>e.item==='coverage[1].id'));
});
