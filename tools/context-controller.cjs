'use strict';
const fs = process.getBuiltinModule('node:fs');
const path = process.getBuiltinModule('node:path');
const { createHash, randomUUID } = process.getBuiltinModule('node:crypto');
const { spawnSync } = process.getBuiltinModule('node:child_process');
const {runtimePaths}=require('./runtime-paths.cjs');
const {checkoutBackend}=require('./checkout-backend.cjs');
const {presentationPolicy}=require('./presentation-policy.cjs');
const pathPolicy=runtimePaths();
const { workspaceConfiguration, composeRuntimeInstructions, runtimeOperationalRules, renderMandatoryProcedures, verifyMandatoryView } = require('./runtime-instructions.cjs');
const {contextRuntime}=require('./context-runtime.cjs');
const {contextAcquisition}=require('./context-acquisition.cjs');
const {parseContract}=require('./bootstrap-contracts.cjs');
const {renderPreamble}=require('./brief-preamble.cjs');
const {handoffPackage}=require('./handoff-package.cjs');
const {runtimeGuidance}=require('./runtime-guidance.cjs');
const {assessPublication}=require('./installation-contract.cjs');
const guidance=runtimeGuidance();
const acquisition=contextAcquisition();
const {knowledgeRecords}=require('./knowledge-records.cjs');
const knowledgeChecks = knowledgeRecords();

const reminder = 'Classify every new subject. Organizational work above G1 requires a ticket. Immediately open and publish each newly required organizational ticket before dependent work. For a repository-backed opening, create, commit and push the ticket within authority, use required signing and verify canonical readback. Use TKT-NNNN-subject with authoritative increasing allocation and separate semantically distinct interventions and progress. Local technical adoption alone creates no organizational ticket or profile. Publish significant changes to an active ticket beyond a status-only change. Verify outcomes and disclose failures.';
const orientation = 'Use this context to orient your work under OOP. Apply the first mandatory language rule before the earliest controllable output. Apply the current request brief and verify actual effects under independent authority. Monitor reliable session budget; on reserve or observed imminent exhaustion apply continuity and handoff without waiting for a callback.';
const decisionInstruction = 'Use verified ISUIR for the eligible continuity choices. Otherwise ask visibly, end the turn before ordinary work, and recover the same question until answered. An attributable stay resolves only that cause. Keep safety, authority and actual capacity constraints.';
const continuityInstruction = 'Warn the user and hold ordinary work while the choice is pending. '+decisionInstruction+' Stabilize an in-flight effect when interruption is riskier. A selected transfer requires the recovery file, triggering request, embedded English Continuation Prompt and English launcher. Apply the continuity and handoff instructions in the current request brief.';
function reserveInstruction(pending) {
  if (pending.some(item=>!item.warning)) return continuityInstruction;
  if (pending.some(item=>item.decision_required&&!item.decision)) return decisionInstruction;
  if (pending.some(item=>!item.prepared))
    return 'Keep new non-essential work suspended. Continue authorized continuity preparation from the recorded warning.';
  if (pending.length)
    return 'Keep new non-essential work suspended. Deliver the accessible continuation package and destination instruction together.';
  return 'Observe actual capacity and any remaining independent holds.';
}
const budgetSignals = ['runtime_warning','session_quota','context_saturation','runtime_degradation','timeout'];
const advisorySignals = ['context_deterioration','capacity_warning','capability_gap','runtime_unreliable','session_transition','other_continuity'];
function continuityObservation(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const {basis,remaining_percent,observation_ref,signal,cause_ref,scope_ref,materiality}=value;
  if (!id(observation_ref)) return null;
  const scoped=[cause_ref,scope_ref,materiality].some(field=>field!==undefined);
  if(scoped&&(!id(cause_ref)||!id(scope_ref)||!['warning','escalated','exhausted'].includes(materiality)))return null;
  const scope=scoped?{cause_ref,scope_ref,materiality}:{};
  const validKeys=metric=>fields(value,['basis','observation_ref',metric,...Object.keys(scope)]);
  if (basis==='active_session_budget' && validKeys('remaining_percent') &&
      (!scoped||(materiality==='exhausted')===(remaining_percent===0))&&
      Number.isFinite(remaining_percent) && remaining_percent>=0 && remaining_percent<=100) {
    return {basis,observation_ref,remaining_percent,threshold:15,due:remaining_percent<=15,...scope};
  }
  if (basis==='imminent_exhaustion' && validKeys('signal') && budgetSignals.includes(signal)) {
    return {basis,observation_ref,signal,remaining_percent:null,threshold:null,due:true,...scope};
  }
  if (basis==='continuity_notice'&&validKeys('signal')&&advisorySignals.includes(signal)&&materiality!=='exhausted')
    return {basis,observation_ref,signal,...scope};
  return null;
}
function publicationContext(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {disposition:'blocked',reason:'publication_context_missing',effect_permission:'not_granted'};
  const {ticket_id,reference,kind,destination,expected_revision,checkpoint,change_identity,receipt}=value;
  const scopedRef=s=>typeof s==='string' && /^[A-Za-z0-9][A-Za-z0-9_.:/@-]{0,255}$/.test(s) && !s.includes('..') && !s.includes('://');
  if (![ticket_id,reference].every(scopedRef) || [destination,expected_revision,checkpoint,change_identity].some(s=>s!==undefined&&!scopedRef(s)) ||
      receipt!==undefined && (!receipt || typeof receipt!=='object' || ![receipt.destination,receipt.ticket_id,receipt.revision].every(scopedRef) ||
      [receipt.change_identity,receipt.checkpoint].some(s=>s!==undefined&&!scopedRef(s)))) {
    return {disposition:'blocked',reason:'publication_context_invalid',effect_permission:'not_granted'};
  }
  const decision=assessPublication({...value,deferral_reason:scopedRef(value.deferral_reason)?value.deferral_reason:undefined});
  return {...decision,ticket_id,reference,evidence_basis:'attributed_observation_requires_independent_readback'};
}
const states = {
  intake: { next: { inquiry:'Answer a classified inquiry.', planning:'Identify the work item and plan authorized effects.', recovery:'Reconcile interrupted or uncertain work.' } },
  inquiry: { next: { intake:'Classify a new subject.', planning:'Reassess scope and plan managed work.' } },
  planning: { next: { intake:'Reclassify a changed subject.', execution:'Carry out the authorized plan and observe effects.', recovery:'Reconcile a dependency before resuming.' } },
  execution: { next: { intake:'Classify a new subject while retaining current evidence.', verification:'Read back the actual outcome and reconcile required publication.', recovery:'Inspect partial or uncertain effects before retry.' } },
  verification: { next: { intake:'Classify the next subject.', recovery:'Reconcile incomplete verification or publication.' } },
  recovery: { next: { intake:'Classify from the reconstructed scope.', planning:'Plan remaining authorized actions.', verification:'Verify a recovered outcome.' } },
};
const relations = ['independent','continuation','clarification','correction','scope_change','cancellation','replacement'];
const interfaceVersion = 'oop-context-1';
const eventFields = {
  session_open:['event','chat','cwd','context_generation','budget','continuity_destination','resumption'], prompt:['event','chat','cwd','context_generation','budget','continuity_destination','submission_ref','turn_ref','input_identity','event_order','prompt_text','durable_transcript'], snapshot:['event','chat','cwd','admission_context'],
  finalize:['event','chat','cwd','request','expected_version','turn_ref'],
  continuity:['event','chat','request','expected_version','budget','delivery','transfer'],
  handoff:['event','chat','request','expected_version','obligation','transcript'],
  replace_request:['event','chat','request','expected_version','input_ref','reason'],
  operation_entry:['event','chat','cwd','context_generation','budget','continuity_destination','publication'], operation_completion:['event','chat','cwd','context_generation','budget','continuity_destination','publication','outcome'],
  continuity_delivery:['event','chat','cwd','turn','delivery'],
  notice_delivery:['event','chat','cwd','turn','notice'],
  admission:['event','chat','cwd','turn','gate'],
  session_end:['event','chat','cwd','end_ref'],
  assertions:['event','chat','cwd','turn','expected_version','subject','phase','plan','requirements','definitions','basis','evaluations','after','reason'],
  turn_stop:['event','chat','cwd','origin','turn','turn_ref','response_delivery','terminal','event_order','stop_check'],
  turn_interrupted:['event','chat','cwd','turn','turn_ref','event_order','interruption_ref'],
  input_assessment:['event','chat','cwd','turn','expected_version','input_assessment'],
  record:['event','chat','cwd','request_id','subject','turn','expected_version','state','level','related_ticket','facets','relation','work_item','domains','knowledge','interaction','act_ref','replaces','phase','plan_decision','input_assessment']
};
const requestPhases={intake:'requirements',inquiry:'verification',planning:'impact_analysis',execution:'implementation',verification:'verification',recovery:'reconciliation'};
const phasesForState={planning:['requirements','impact_analysis','meeting','design','approval','approved','revision'],verification:['verification','transition']};
function recordDestinations(from,hasSubject,changedRequirements=false){
  return changedRequirements?['intake','planning']:
    [...Object.keys(states[from].next).filter(state=>state!=='intake'||hasSubject),...(hasSubject?[from]:[])];
}
const requestTerminal = subject=>subject?.disposition==='cancelled'||subject?.disposition==='replaced'||
  subject?.relation==='cancellation'||subject?.relation==='replacement'&&!subject.replaces;
function continuityClosed(entry) {
  if(entry.superseded_by||entry.retired?.reason==='periodic_trigger_removed')return true;
  if (!entry.decision_required) return Boolean(entry.delivered);
  return Boolean(entry.decision && (entry.delivered || entry.decision.choice==='stay'));
}
const settledContinuity = (state,cause) => (state.stayed_continuity??[]).find(entry=>entry.cause===cause);
const pendingContinuity = state => (state.continuity_obligations??[]).filter(entry=>!continuityClosed(entry));
const materialityRank = {warning:0,escalated:1,exhausted:2};
const actualExhaustion = evidence=>evidence?.remaining_percent===0||evidence?.materiality==='exhausted';
const capacityExhausted = state=>actualExhaustion(state.continuity_observation)||
  (state.capacity_observations??[]).some(actualExhaustion);
const time = value => Number.isSafeInteger(value)&&value>0;
const evidenceObject = value => Boolean(value)&&typeof value==='object'&&!Array.isArray(value);
const fields = (value,keys) => evidenceObject(value)&&Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key));
const textField = value => typeof value==='string'&&value.trim().length>0&&value.length<=512;
const eventOrder = value => fields(value,['stream','position'])&&id(value.stream)&&
  Number.isSafeInteger(value.position)&&value.position>=0;
const orderedBefore = (earlier,later) => earlier?.stream===later?.stream&&earlier?.position<later?.position;
const stopEvents = ['turn_stop','turn_interrupted','session_end'];
const validStopCheck = value => fields(value,['input_ref','dispatch_ref',
  ...(value?.continued_from===undefined?[]:['continued_from'])])&&
  id(value.input_ref)&&id(value.dispatch_ref)&&
  (value.continued_from===undefined||id(value.continued_from)&&value.dispatch_ref!==value.continued_from);
const terminalObservation = event => fields(event.terminal,['finality','observation_ref'])&&
  ['preliminary','definitive'].includes(event.terminal.finality)&&id(event.terminal.observation_ref)&&
  (event.terminal.finality==='preliminary'||eventOrder(event.event_order)&&
    (id(event.turn_ref)||Number.isSafeInteger(event.turn)));
const openingTime = value => typeof value==='string'&&Number.isFinite(Date.parse(value))&&
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3,9}Z$/.test(value)&&
  new Date(value).toISOString()===value.slice(0,23)+'Z';

const exactIdentity = value => typeof value==='string'&&/^sha256:[a-f0-9]{64}$/.test(value);
const languageTag=value=>typeof value==='string'&&/^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/.test(value);
function validExplanationHeading(language,heading){
  if(!languageTag(language)||!textField(heading))return false;
  return language.split('-')[0].toLowerCase()!=='en'||heading==='PLAN EXPLANATION';
}
function validNoticeObservation(value){
  if(!evidenceObject(value))return false;
  const keys=['id','phase','receipt','message_ref','recipient','channel','at','language'];
  const planKeys=value.plan===undefined?[]:['plan','version',...(value.heading_id!==undefined?
    ['heading_id','heading','before_plan']:['presenter','explanation_ref'])];
  return fields(value,[...keys,...planKeys])&&
    /^[a-f0-9]{64}$/.test(value.id)&&['generated','accepted','presented'].includes(value.phase)&&
    [value.receipt,value.message_ref,value.recipient,value.channel].every(id)&&time(value.at)&&
    languageTag(value.language)&&
    (value.plan===undefined||exactIdentity(value.plan)&&Number.isSafeInteger(value.version)&&value.version>0&&
      (value.heading_id==='plan_explanation'&&textField(value.heading)&&value.before_plan===true||
        value.heading_id===undefined&&id(value.presenter)&&id(value.explanation_ref)));
}
function subjectCurrent(state,subject) {
  if(!subject||requestTerminal(subject)||subject.turn!==state.sequence)return false;
  return subject.input===state.current_input_ref&&subject.request_revision>=(state.input_version??state.version)||
    state.input_assessment?.input===state.current_input_ref&&
      state.input_assessment?.unchanged?.some(item=>item.subject===subject.subject&&item.revision===subject.request_revision);
}
function validInputAssessment(value) {
  return fields(value,['input_ref','acts','unchanged'])&&id(value.input_ref)&&
    Array.isArray(value.acts)&&value.acts.length<=32&&value.acts.every(id)&&new Set(value.acts).size===value.acts.length&&
    Array.isArray(value.unchanged)&&value.unchanged.length<=16&&
    value.unchanged.every(row=>fields(row,['subject','revision'])&&id(row.subject)&&time(row.revision))&&
    new Set(value.unchanged.map(row=>row.subject)).size===value.unchanged.length;
}
function assessInput(state,assessment) {
  if(!state.session_identity||!state.current_input_ref||
      assessment.input_ref!==knowledgeChecks.inputReference(state.session_identity,state.sequence,state.current_input_ref))return;
  const receipts=state.receipts.map(({receipt})=>receipt).filter(receipt=>
    receipt.turn===state.sequence&&receipt.input===state.current_input_ref);
  const acts=[...new Set(receipts.map(receipt=>receipt.act_ref??receipt.request_id))].sort();
  // An evicted act cannot be inferred. Its input has no known complete inventory.
  if(receipts.length!==state.version-state.input_version||JSON.stringify(acts)!==JSON.stringify([...assessment.acts].sort()))return;
  const unchanged=assessment.unchanged.map(({subject,revision})=>({subject,revision}));
  if(unchanged.some(({subject,revision})=>!state.subjects.some(item=>item.subject===subject&&item.turn===state.sequence&&
      item.request_revision===revision&&!requestTerminal(item)&&item.input!==state.current_input_ref)||
      receipts.some(receipt=>receipt.subject===subject||receipt.replaces===subject)))return;
  unchanged.sort((left,right)=>left.subject<right.subject?-1:left.subject>right.subject?1:0);
  return {input:state.current_input_ref,acts,unchanged};
}
function inputAssessmentRejection(state,receipt) {
  const status='input_assessment_unverified';
  return {...state,status,receipt,diagnostic:{code:status,current:{turn:state.sequence,version:state.version},
    remedy:'Reconcile the current input and all accepted acts. Name only unchanged active request revisions. Keep affected work pending until its scope is assessed.'}};
}
function retiredPlans(state,subject,changing=false) {
  const floors=new Map();
  function remember(workItem,version) {
    if(id(workItem)&&time(version)&&version>(floors.get(workItem)??0))floors.set(workItem,version);
  }
  for(const entry of subject?.plan_floors??[])remember(entry.work_item,entry.version);
  if(subject?.plan_floor)remember(subject.plan_floor.work_item,subject.plan_floor.version);
  const before=changing?state.version+1:subject?.requirements_revision;
  if(before!==undefined){
    for(const {receipt} of state.receipts??[]){
      const plan=receipt.knowledge?.plan;
      if(receipt.subject===subject.subject&&receipt.version<before&&['validated'].includes(plan?.state))
        remember(receipt.work_item,plan.version);
    }
  }
  if(changing&&['validated'].includes(subject?.knowledge?.plan?.state))
    remember(subject.work_item,subject.knowledge.plan.version);
  return [...floors].map(([work_item,version])=>({work_item,version}));
}
function planWasRetired(floors,workItem,plan) {
  return Boolean(plan&&floors.some(floor=>floor.work_item===workItem&&plan.version<=floor.version));
}
function noticeCurrent(state,notice) {
  if(!notice||notice.turn!==state.sequence)return false;
  if(!notice.subject)return notice.revision===state.version;
  const subject=state.subjects?.find(item=>item.subject===notice.subject&&item.turn===notice.turn);
  return subjectCurrent(state,subject)&&(notice.request_revision??notice.revision)===subject.request_revision&&
    (notice.input===undefined||notice.input===subject.input);
}
function decisionStateIdentity(state) {
  if(!state?.session_identity)return undefined;
  const current=items=>(items??[]).filter(item=>item.turn===state.sequence);
  const subjects=current(state.subjects);
  return acquisition.dependency({
    position:[state.sequence,state.version,state.current_input_ref,state.prior_turn,state.turn_state,state.session_ended,state.session_end],
    subjects,applicable_subjects:subjects.filter(subject=>subjectCurrent(state,subject)).map(subject=>subject.subject),
    assertions:current(state.assertion_reviews),
    notices:current(state.message_notices),interactions:state.interactions,
    continuity:[state.continuity_obligations,state.continuity_observation,state.capacity_observations,state.continuity_reserve],
    outcomes:state.action_outcomes,effects:state.effect_bindings,input_assessment:state.input_assessment
  });
}
function observeNotice(prior,event,registration){
  const entries=prior.message_notices??[];
  const notice=entries.find(item=>item.id===event.notice.id&&item.turn===event.turn);
  if(!notice||event.notice.at>Date.now()||event.notice.at<notice.due_at)return null;
  const {id:noticeId,phase,...evidence}=event.notice;
  if(notice.kind==='plan_explanation'){
    if(!notice.facts.work_item||evidence.plan!==notice.facts.plan||evidence.version!==notice.facts.version||
        !validExplanationHeading(evidence.language,evidence.heading))return null;
    evidence.observer=registration.session_writer??registration.installation_uid;
  }else if(notice.kind==='plan_presentation'){
    if(evidence.plan!==notice.facts.plan||evidence.version!==notice.facts.version||!evidence.presenter)return null;
    const before=entries.find(item=>item.kind==='plan_explanation'&&item.turn===notice.turn&&
      item.subject===notice.subject&&item.request_revision===notice.request_revision&&
      item.facts.work_item===notice.facts.work_item&&item.facts.plan===evidence.plan&&
      item.observations?.presented?.receipt===evidence.explanation_ref)?.observations.presented;
    if(phase==='presented'&&(!before?.observer||before.at>evidence.at||before.receipt===evidence.receipt||
        before.message_ref===evidence.message_ref||before.recipient!==evidence.recipient||before.channel!==evidence.channel||
        before.language.toLowerCase()!==evidence.language.toLowerCase()))return null;
    evidence.observer=registration.session_writer??registration.installation_uid;
  }else if(evidence.plan!==undefined)return null;
  const observations={...notice.observations,[phase]:evidence};
  if(notice.observations?.[phase])return JSON.stringify(notice.observations[phase])===JSON.stringify(evidence)?prior:null;
  const ordered=['generated','accepted','presented'].map(key=>observations[key]).filter(Boolean);
  if(ordered.some((item,index)=>index>0&&item.at<ordered[index-1].at)||
      ['recipient','channel','language','message_ref','plan','version','heading','presenter','explanation_ref','observer'].some(key=>new Set(ordered.map(item=>item[key])).size!==1))return null;
  return {...prior,message_notices:entries.map(item=>item.id===noticeId?{...item,observations}:item)};
}
function validAssertionEvent(event){
  if(!id(event.subject))return false;
  const {event:kind,chat,cwd,subject,phase,...input}=event;
  if(phase==='history')return Object.keys(input).every(key=>key==='after')&&
    (event.after===undefined||Number.isSafeInteger(event.after)&&event.after>=0);
  if(!Number.isSafeInteger(event.turn)||event.turn<1||
      !Number.isSafeInteger(event.expected_version)||event.expected_version<1)return false;
  if(event.after!==undefined)return false;
  if(phase==='retire')return fields(input,['turn','expected_version','basis','reason'])&&exactIdentity(event.basis)&&textField(event.reason);
  if(event.reason!==undefined)return false;
  if(event.phase==='prepare'){
    const {requirements,definitions}=event;
    return (event.plan===undefined||exactIdentity(event.plan))&&event.basis===undefined&&event.evaluations===undefined&&
      Array.isArray(requirements)&&requirements.length>0&&requirements.length<=24&&requirements.every(id)&&
      new Set(requirements).size===requirements.length&&Array.isArray(definitions)&&definitions.length>0&&definitions.length<=24&&
      definitions.every(item=>fields(item,['id','requirement','expected','scope','evidence','failure'])&&id(item.id)&&
        requirements.includes(item.requirement)&&[item.expected,item.scope,item.evidence,item.failure].every(textField))&&
      new Set(definitions.map(item=>item.id)).size===definitions.length&&requirements.every(requirement=>definitions.some(item=>item.requirement===requirement));
  }
  return event.phase==='evaluate'&&event.requirements===undefined&&event.definitions===undefined&&event.plan===undefined&&exactIdentity(event.basis)&&
    Array.isArray(event.evaluations)&&event.evaluations.length>0&&event.evaluations.length<=24&&
    new Set(event.evaluations.map(item=>item?.id)).size===event.evaluations.length&&
    event.evaluations.every(item=>fields(item,['id','revision','outcome','evidence','reason',
      ...(item?.resources===undefined?[]:['resources']),...(item?.reuse===undefined?[]:['reuse'])])&&id(item.id)&&
      ['satisfied','violated','unverified'].includes(item.outcome)&&textField(item.reason)&&Array.isArray(item.evidence)&&
      exactIdentity(item.revision)&&
      item.evidence.length<=8&&item.evidence.every(id)&&(item.outcome==='unverified'||item.evidence.length>0)&&
      (item.resources===undefined||Array.isArray(item.resources)&&item.resources.length>0&&item.resources.length<=4&&
        item.resources.every(resource=>fields(resource,['ref','identity'])&&knowledgeChecks.validLocator(resource.ref)&&exactIdentity(resource.identity)))&&
      (item.reuse===undefined||item.reuse===true&&item.outcome==='satisfied'&&item.resources!==undefined));
}
function exactResources(scope,resources){
  try {return resources.every(resource=>acquisition.identity(readKnowledgeResource(scope.operations,resource.ref))===resource.identity);}
  catch {return false;}
}
const assertionScope = subject=>acquisition.identity(JSON.stringify([subject.level,subject.facets,subject.related_ticket,
  subject.work_item,...(subject.requirements_revision?[subject.requirements_revision]:[])]));
const isG1Implementation = subject=>subject.level==='G1'&&['execution','verification'].includes(subject.state);
function g1AssertionReview(state,subject){
  return state.assertion_reviews?.find(review=>review.subject===subject.subject&&review.turn===state.sequence&&
    review.input===(state.current_input_ref??String(state.sequence))&&review.scope_identity===assertionScope(subject)&&
    review.plan===undefined&&review.definitions?.length);
}
function g1ClosureDiagnostic(state,scope){
  const pending=state.subjects.filter(subject=>subjectCurrent(state,subject)&&isG1Implementation(subject)&&
    !g1AssertionsSatisfied(state,scope,subject)).map(subject=>subject.subject);
  return pending.length?{diagnostic:{code:'g1_assertion_completion_unverified',
    reason:'Current G1 assertions remain unverified for: '+pending.join(', ')+'.',
    remedy:'Preserve observed effects and report the incomplete verification. Resume only on an eligible input.'}}:{};
}
function g1AssertionsSatisfied(state,scope,subject){
  const review=g1AssertionReview(state,subject);
  return review?.outcome==='eligible_to_propose_completion'&&
    (review.evaluated_request_revision??review.evaluated_version)===(subject.request_revision??state.version)&&
    review.evaluations?.every(item=>!item.resources||exactResources(scope,item.resources));
}
function resolveAssertionPlan(scope,subject){
  if(!subject.knowledge?.record_ref)return {};
  const source=readKnowledgeResource(scope.operations,subject.knowledge.record_ref);
  const record=knowledgeChecks.extractRecord(source).record;
  if(knowledgeChecks.identity(knowledgeChecks.canonical(record))!==subject.knowledge.record_identity)
    throw Error('plan_unavailable');
  return record?.plan?{plan:knowledgeChecks.workflow.planIdentity(record.plan),planAssertions:record.plan.assertions}:{};
}
function readAssertionJournal(file,pointer){
  if(!pointer)return [];
  if(!Array.isArray(pointer.turns))throw Error('unsafe_state');
  return pointer.turns.flatMap(turn=>readTurn(file,turn)?.assertion_history??[]);
}
function appendAssertionJournal(file,pointer,entries){
  if(!entries.length)return pointer;
  const turns=[...new Set(entries.map(entry=>entry.turn))];
  for(const turn of turns){
    const view=readTurn(file,turn);
    if(!view)throw Error('assertion_history_unavailable');
    const existing=view.assertion_history??[];
    const history=[...existing,...entries.filter(entry=>entry.turn===turn&&
      !existing.some(other=>JSON.stringify(other)===JSON.stringify(entry)))];
    writeAtomic(turnPath(file,turn),formattedState({...view,assertion_history:history}));
  }
  return {turns:[...new Set([...(pointer?.turns??[]),...turns])].sort((a,b)=>a-b)};
}
function assertionRevisionState(state,subject,journal){
  return {journal,previous:state.assertion_reviews?.find(item=>item.subject===subject)};
}
function reviseAssertions(journal,previous,record){
  const activeRefs=previous?.revisions??journal.findLast(entry=>entry.subject===record.subject&&entry.kind==='preparation')?.revisions??[];
  const retired=activeRefs.filter(ref=>!record.definitions.some(item=>item.id===ref.id));
  const created=[];
  const revisions=record.definitions.map(definition=>{
    const active=activeRefs.find(ref=>ref.id===definition.id);
    const old=previous?.definitions.find(item=>item.id===definition.id)??journal.findLast(entry=>entry.created?.some(ref=>ref.revision===active?.revision))
      ?.created.find(ref=>ref.revision===active?.revision)?.definition;
    if(active&&acquisition.dependency(old)===acquisition.dependency(definition))return active;
    const predecessor=active??journal.findLast(entry=>entry.subject===record.subject&&
      entry.created?.some(ref=>ref.id===definition.id))?.created.find(ref=>ref.id===definition.id);
    const revision=acquisition.dependency([record.subject,definition,predecessor?.revision??null]);
    created.push({id:definition.id,revision,definition,...(predecessor&&{supersedes:predecessor.revision})});
    return {id:definition.id,revision};
  });
  const {subject,turn,input,plan,identity}=record;
  const evaluation=record.evaluations&&assertionEvaluationEntry({...record,revisions});
  const entry={kind:'preparation',subject,turn,input,plan,basis:identity,revisions,created,retired,
    ...(record.retirement_reason&&{reason:record.retirement_reason})};
  return {journal:[...journal,entry,...(evaluation?[evaluation]:[])],previous:{...record,revisions}};
}
function assertionEvaluationEntry(record){
  return {kind:'evaluation',subject:record.subject,turn:record.turn,input:record.input,plan:record.plan,
    basis:record.identity,evaluated_version:record.evaluated_version,evaluated_request_revision:record.evaluated_request_revision,
    evaluations:record.evaluations.map(item=>({...item,revision:record.revisions.find(ref=>ref.id===item.id).revision})),
    outcome:record.outcome};
}
function assertionTransition(prior,event,scope,storedJournal){
  const subject=prior.subjects.find(item=>item.subject===event.subject&&item.turn===event.turn);
  if(event.turn!==prior.sequence||event.expected_version!==prior.version||!subject||requestTerminal(subject))return {disposition:'stale'};
  const {journal,previous}=assertionRevisionState(prior,event.subject,storedJournal);
  const currentInput=prior.current_input_ref??String(prior.sequence);
  if(prior.session_identity&&!subjectCurrent(prior,subject))
    return {disposition:'stale'};
  let plan,planAssertions;
  try {({plan,planAssertions}=resolveAssertionPlan(scope,subject));}
  catch {return {disposition:'plan_unavailable'};}
  if(event.phase==='retire'){
    if(!previous?.revisions.length||previous.identity!==event.basis)return {disposition:'stale'};
    if(governedRecord(subject)&&planAssertions?.length)return {disposition:'plan_unavailable'};
    const retirement={subject:event.subject,input:currentInput,turn:event.turn,plan,scope_identity:assertionScope(subject),
      requirements:[],definitions:[],retirement_reason:event.reason};
    const identity=acquisition.dependency(retirement);
    const next=reviseAssertions(journal,previous,{...retirement,identity});
    return {disposition:'retired',identity,revisions:[],record:next.previous,journal:next.journal};
  }
  if(event.phase==='prepare'){
    if(plan!==event.plan||governedRecord(subject)&&(!plan||!Array.isArray(planAssertions)||
        knowledgeChecks.workflow.identity(planAssertions)!==knowledgeChecks.workflow.identity(event.definitions)))
      return {disposition:'plan_unavailable'};
    const definition={subject:event.subject,input:currentInput,turn:event.turn,plan,scope_identity:assertionScope(subject),
      requirements:event.requirements,definitions:event.definitions};
    const identity='sha256:'+hash(JSON.stringify(definition));
    if(previous?.identity===identity)return {disposition:'prepared',identity,revisions:previous.revisions,replayed:true};
    const comparable=previous&&previous.plan===plan&&previous.scope_identity===assertionScope(subject)&&
      ['continuation','clarification','correction','scope_change'].includes(subject.relation);
    const retained=comparable?(previous.evaluations??previous.retained??[]).filter(item=>item.outcome==='satisfied'&&item.resources&&
      event.definitions.some(row=>row.id===item.id&&JSON.stringify(row)===JSON.stringify(previous.definitions.find(old=>old.id===item.id)))):[];
    const next=reviseAssertions(journal,previous,{...definition,identity,...(retained.length&&{retained})});
    return {disposition:'prepared',identity,revisions:next.previous.revisions,record:next.previous,journal:next.journal};
  }
  if(!previous||previous.identity!==event.basis||previous.input!==currentInput||previous.plan!==plan||
      previous.scope_identity!==assertionScope(subject)||
      previous.definitions.length!==event.evaluations.length||
      !previous.revisions.every(ref=>event.evaluations.some(evaluation=>evaluation.id===ref.id&&
        evaluation.revision===ref.revision)))return {disposition:'stale'};
  const invalidated=[];
  const evaluations=event.evaluations.map(item=>{
    const invalid=item.resources&&!exactResources(scope,item.resources)||item.reuse&&
      !previous.retained?.some(old=>old.id===item.id&&JSON.stringify(old.resources)===JSON.stringify(item.resources)&&
        JSON.stringify(old.evidence)===JSON.stringify(item.evidence));
    if(!invalid)return item;
    invalidated.push(item.id);
    return {...item,outcome:'unverified',reason:'The current resource or retained evidence could not be verified.',reuse:undefined};
  });
  const outcome=evaluations.some(item=>item.outcome==='violated')?'correct_or_replan':
    evaluations.some(item=>item.outcome==='unverified')?'evidence_required':'eligible_to_propose_completion';
  const historical=previous.evaluations?.filter(item=>invalidated.includes(item.id)&&item.outcome!=='unverified');
  const record={...previous,evaluated_version:event.expected_version,
    evaluated_request_revision:subject.request_revision,evaluations,outcome,
    ...(historical?.length&&{prior_evaluation:{version:previous.evaluated_version,observations:historical}})};
  const entry=assertionEvaluationEntry(record);
  const latest=journal.findLast(item=>item.kind==='evaluation'&&item.basis===entry.basis);
  return {disposition:outcome,identity:event.basis,revisions:record.revisions,record,
    journal:latest&&acquisition.dependency(latest)===acquisition.dependency(entry)?journal:[...journal,entry]};
}
const messagePhases = ['generated','accepted','read'];
const openingWarning = value => value?.phase==='warning'||['generated','accepted'].includes(value?.phase)&&value.message==='warning';
function validDelivery(value) {
  if (!evidenceObject(value)||![value.obligation,value.receipt].every(id)||!time(value.at)) return false;
  const keys=['obligation','phase','at','receipt'];
  const messageKeys=['message_ref','recipient','channel'];
  if (messagePhases.includes(value.phase))
    return ['warning','handoff'].includes(value.message)&&messageKeys.every(key=>id(value[key]))&&
      (value.phase==='read'?id(value.presentation_receipt)&&fields(value,[...keys,'message',...messageKeys,'presentation_receipt']):
        fields(value,[...keys,'message',...messageKeys]));
  if (value.phase==='decision_requested') return fields(value,[...keys,'question','channel','route_ref','request_ref'])&&[value.question,value.route_ref,value.request_ref].every(id)&&['in_turn','next_turn'].includes(value.channel);
  const enriched=messageKeys.some(key=>Object.hasOwn(value,key));
  if (enriched && (!['warning','delivered'].includes(value.phase)||!messageKeys.every(key=>id(value[key])))) return false;
  if (enriched) keys.push(...messageKeys);
  switch(value.phase){
    case 'warning': return fields(value,keys);
    case 'decision': return value.source==='explicit_request'?fields(value,[...keys,'source','choice','input_ref'])&&value.choice==='handoff'&&id(value.input_ref):fields(value,[...keys,'question','choice','input_ref'])&&[value.question,value.input_ref].every(id)&&['handoff','stay','move'].includes(value.choice);
    case 'prepared': return id(value.artifact)&&(fields(value,[...keys,'artifact'])||fields(value,[...keys,'artifact','request_ref','prompt_ref','review_ref'])&&[value.request_ref,value.prompt_ref,value.review_ref].every(id));
    case 'accessible': return fields(value,[...keys,'artifact'])&&id(value.artifact);
    case 'delivered': return fields(value,[...keys,'artifact','restart'])&&[value.artifact,value.restart].every(id);
    case 'destination_validated': return fields(value,[...keys,'session_ref','validation_ref'])&&[value.session_ref,value.validation_ref].every(id);
    default:return false;
  }
}
function validGate(gate) {
  const keys=['kind','attempt','lane','context_verified','operations_verified','authority'];
  if (!evidenceObject(gate)||![gate.attempt,gate.authority].every(id)||!['dependent','independent','continuity','operations','safety'].includes(gate.lane)||
      typeof gate.context_verified!=='boolean'||typeof gate.operations_verified!=='boolean') return false;
  if (Object.hasOwn(gate,'context_receipt')) keys.push('context_receipt');
  if (Object.hasOwn(gate,'effect_scope')) {
    keys.push('effect_scope');
    const observed=gate.effect_scope;
    if(!fields(observed,['lane','target','arguments_identity','scope_ref','observation','purpose','facets'])||
       observed.lane!==gate.lane||![observed.target,observed.scope_ref,observed.observation,observed.purpose].every(id)||
       !/^sha256:[a-f0-9]{64}$/.test(observed.arguments_identity)||!Array.isArray(observed.facets)||observed.facets.length>8||
       new Set(observed.facets).size!==observed.facets.length||!observed.facets.every(id))return false;
  }
  if (Object.hasOwn(gate,'classification')) {
    keys.push('classification');
    if (!fields(gate.classification,['subject','request_id','version'])||![gate.classification.subject,gate.classification.request_id].every(id)||!Number.isSafeInteger(gate.classification.version)) return false;
  }
  if (gate.kind==='completion') return gate.lane==='dependent'&&fields(gate,keys);
  const stabilization=gate.stabilization;
  if (Object.hasOwn(gate,'stabilization')) keys.push('stabilization');
  if (gate.kind!=='action'||!fields(gate,[...keys,'action','at','notice'])||!id(gate.action)||!time(gate.at)) return false;
  if (keys.includes('stabilization')&&(gate.lane!=='independent'||!fields(stabilization,['attempt','observation_ref'])||
      ![stabilization.attempt,stabilization.observation_ref].every(id)||stabilization.attempt===gate.attempt)) return false;
  const notice=gate.notice;
  return notice===null||fields(notice,['attempt','action','authority','at','receipt','purpose'])&&
    [notice.attempt,notice.action,notice.authority,notice.receipt,notice.purpose].every(id)&&time(notice.at);
}
function retryIdentity(gate) {
  const {target,arguments_identity}=gate.effect_scope;
  return hash(JSON.stringify([target,arguments_identity]));
}
function admittedEffect(gate) {
  const observed=gate.effect_scope;
  return 'sha256:'+hash(JSON.stringify([gate.kind,gate.action??null,gate.attempt,gate.authority,observed.lane,observed.target,
    observed.arguments_identity,observed.scope_ref,observed.observation,observed.purpose,observed.facets]));
}
function openContinuity(state, trigger, registration, chat) {
  const pending=pendingContinuity(state);
  if (pending.length>=32) throw Error('continuity_capacity');
  const closed=(state.continuity_obligations??[]).filter(continuityClosed).slice(-4);
  const queued=trigger.reason==='reserve'?state.request_queue?.at(-1):undefined;
  const inputRef=queued?.input??state.current_input_ref;
  const identity=queued?.identity??state.current_input_identity??state.submission_material?.[inputRef];
  const entry={...trigger,options:['stay','handoff',...(trigger.destination?['move']:[])],
    ...(inputRef&&{trigger_request_ref:inputRef}),...(identity&&{trigger_input_identity:identity}),
    decision_required:true,id:hash(JSON.stringify([registration.installation_uid,chat,trigger])),opened_at:Date.now()};
  state.continuity_obligations=[...pending,...closed,entry];
  return entry.id;
}
function observeBudget(prior,event,registration) {
  const observation=continuityObservation(event.budget);
  if (!observation) return prior;
  const identity=hash(JSON.stringify(observation));
  const recent=prior.budget_observations??[];
  if (recent.includes(identity)) return prior;
  const updated={...prior,budget_observations:[...recent.slice(-15),identity]};
  const destination=['context_saturation','context_deterioration'].includes(observation.signal)?event.continuity_destination:undefined;
  const transfer=destination?{destination}:{};
  const scoped=observation.cause_ref&&hash(JSON.stringify([observation.scope_ref,observation.cause_ref]));
  const present=(reason,cause)=>{
    const settled=settledContinuity(prior,cause);
    const pending=pendingContinuity(prior).findLast(item=>item.cause===cause);
    const existing=pending??settled;
    const worse=existing&&(materialityRank[observation.materiality??'warning']>materialityRank[existing.materiality??'warning']||
      existing.remaining_percent!==0&&observation.remaining_percent===0);
    if(existing&&!worse)return undefined;
    const input=reason==='reserve'?prior.request_queue?.at(-1)?.input??prior.current_input_ref:prior.current_input_ref;
    const included=scoped&&pending&&!pending.decision&&pending.trigger_request_ref===input&&
      pending.basis===observation.basis&&pending.signal===observation.signal?pending:undefined;
    const created=openContinuity(updated,{reason,cause,trigger_event:event.event,turn:updated.sequence,...observation,...transfer,
      ...(included&&{supersedes:included.id})},registration,event.chat);
    if(included)updated.continuity_obligations=updated.continuity_obligations.map(item=>item===included?{...item,superseded_by:created}:item);
    return created;
  };
  if (observation.basis==='continuity_notice') {
    present('advisory','advisory:'+(scoped??observation.signal));
    return updated;
  }
  if(scoped){
    const retained=(prior.capacity_observations??[]).filter(item=>item.cause_ref!==observation.cause_ref||item.scope_ref!==observation.scope_ref);
    if(retained.length>=32)throw Error('continuity_capacity');
    updated.capacity_observations=[...retained,observation];
  }else updated.continuity_observation=observation;
  if (!observation.due) {
    if(!pendingContinuity(updated).some(item=>item.reason==='reserve')){
      delete updated.continuity_reserve;
      delete updated.reserve_attempts;
    }
  } else {
    const opened=present('reserve','reserve:'+(scoped??observation.signal??observation.basis));
    if(opened){
      updated.continuity_reserve=opened;
      updated.reserve_attempts=[...new Set([...(prior.reserve_attempts??[]),...(prior.admitted_attempts??[])])];
    }
  }
  return updated;
}
function observeTransfer(prior,evidence,registration,chat) {
  const input=prior.request_queue?.at(-1)??{input:prior.current_input_ref,identity:prior.current_input_identity};
  if(input.input!==evidence.input_ref||!exactIdentity(input.identity)||evidence.at>Date.now())return null;
  const existing=prior.continuity_obligations?.find(entry=>entry.reason==='explicit_request'&&
    entry.turn===prior.sequence&&entry.trigger_request_ref===input.input);
  if(existing)return existing.decision?.receipt===evidence.receipt&&existing.decision.at===evidence.at?prior:null;
  const updated={...prior};
  const cause='explicit_request:'+hash(input.input);
  const obligation=openContinuity(updated,{reason:'explicit_request',cause,trigger_event:'continuity',
    turn:prior.sequence},registration,chat);
  updated.continuity_obligations=updated.continuity_obligations.map(entry=>entry.id===obligation?{
    ...entry,trigger_request_ref:input.input,trigger_input_identity:input.identity,
    decision:{...evidence,source:'explicit_request',choice:'handoff',turn:prior.sequence}}:entry);
  return updated;
}
function observeDelivery(prior,evidence,turn) {
  const entry=(prior.continuity_obligations??[]).find(item=>item.id===evidence.obligation);
  if (!entry||evidence.at<entry.opened_at||evidence.at>Date.now()) return null;
  if(entry.reason==='explicit_request'&&['warning','decision_requested','decision'].includes(evidence.phase))return null;
  if(entry.superseded_by&&['decision','decision_requested','prepared','accessible','delivered','destination_validated'].includes(evidence.phase))return null;
  if (turn===0&&(entry.trigger_event!=='session_open'||entry.turn!==0||!['reserve','advisory'].includes(entry.reason)||!openingWarning(evidence)))
    return null;
  const {obligation,phase,message,...receipt}=evidence;
  const question=entry.decision_requested;
  if (phase==='decision_requested') {
    if (!entry.decision_required||entry.decision||!entry.warning||evidence.at<entry.warning.at||turn<1||!(prior.turn_state?.state==='active'||receipt.channel==='next_turn'&&prior.turn_state?.state==='closed'&&prior.turn_state.origin==='model')||entry.trigger_request_ref&&entry.trigger_request_ref!==receipt.request_ref||entry.prepared&&entry.prepared.request_ref!==receipt.request_ref) return null;
    if (question && (question.question!==receipt.question||question.request_ref!==receipt.request_ref||turn<question.turn||evidence.at<question.at)) return null;
    if (question?.turn===turn) return Object.entries(receipt).every(([key,value])=>question[key]===value)?prior:null;
    return {...prior,continuity_obligations:prior.continuity_obligations.map(item=>item===entry?{...entry,decision_requested:{...receipt,turn,...(prior.request_queue&&{request_revision:prior.version})}}:item)};
  }
  if (phase==='decision') {
    const queuedAnswer=Number.isSafeInteger(question?.request_revision)&&prior.request_queue?.some(input=>
      input.input===receipt.input_ref&&input.received_version>question.request_revision);
    if (!entry.decision_required||!entry.warning||evidence.at<entry.warning.at||prior.turn_state?.state!=='active') return null;
    if(receipt.choice==='move'&&!entry.options?.includes('move'))return null;
    if (receipt.source==='explicit_request') {
      const input=prior.request_queue?.at(-1)?.input??prior.current_input_ref;
      if (!input||receipt.input_ref!==input) return null;
    } else if (!question||receipt.question!==question.question||evidence.at<question.at||
      (question.channel==='in_turn'?turn!==question.turn||receipt.input_ref===(entry.trigger_request_ref??prior.current_input_ref):
        (turn<=question.turn&&!(turn===question.turn&&(queuedAnswer||Number.isSafeInteger(question.request_revision)&&prior.input_version>question.request_revision)))||
          (prior.current_input_ref&&receipt.input_ref!==prior.current_input_ref&&!queuedAnswer))) return null;
    if (entry.decision) return entry.decision.turn===turn&&Object.entries(receipt).every(([key,value])=>entry.decision[key]===value)?prior:null;
    const result={...prior,continuity_obligations:prior.continuity_obligations.map(item=>item===entry?{...entry,decision:{...receipt,turn}}:item)};
    if(receipt.choice==='stay'){
      const cause=entry.cause??entry.reason;
      result.stayed_continuity=[...(prior.stayed_continuity??[]).filter(item=>item.cause!==cause),
        {cause,remaining_percent:entry.remaining_percent??null,materiality:entry.materiality,obligation:entry.id}];
      if(prior.continuity_reserve===entry.id){
        result.continuity_reserve=pendingContinuity(result).findLast(item=>item.reason==='reserve')?.id;
        if(!result.continuity_reserve)delete result.reserve_attempts;
      }
    }
    return result;
  }
  const messageKind=message??(phase==='warning'?'warning':phase==='delivered'?'handoff':undefined);
  const observations=entry.message_observations?.[messageKind]??{};
  const presented=messageKind==='warning'?entry.warning:entry.delivered;
  const supplemental=messagePhases.includes(phase);
  const old=supplemental?observations[phase]:entry[phase];
  if (old) return Object.keys(old).length===Object.keys(receipt).length&&Object.entries(receipt).every(([key,value])=>old[key]===value)?prior:null;
  if (messageKind) {
    const deliveryPhase=messageKind==='warning'?'warning':'delivered';
    const related={...observations,[deliveryPhase]:presented,[phase]:receipt};
    const stages=[related.generated,related.accepted,related[deliveryPhase],related.read].filter(Boolean);
    if (stages.some((item,index)=>index>0&&item.at<stages[index-1].at)) return null;
    for (const key of ['message_ref','recipient','channel'])
      if (new Set(stages.map(item=>item[key]).filter(Boolean)).size>1) return null;
    if (phase==='read'&&(!presented||receipt.presentation_receipt!==presented.receipt)) return null;
  }
  const preparationBasis=entry.reason==='explicit_request'?entry.decision:entry.warning;
  if (phase==='prepared'&&(!preparationBasis||evidence.at<preparationBasis.at||entry.decision_required&&(!receipt.request_ref||!receipt.prompt_ref||!receipt.review_ref||entry.trigger_request_ref&&receipt.request_ref!==entry.trigger_request_ref||question&&receipt.request_ref!==question.request_ref||!['handoff','move'].includes(entry.decision?.choice)))) return null;
  if (['accessible','delivered'].includes(phase)&&(!entry.prepared||evidence.artifact!==entry.prepared.artifact||evidence.at<entry.prepared.at)) return null;
  if (phase==='delivered'&&(entry.decision_required&&!entry.accessible||entry.accessible&&evidence.at<entry.accessible.at)) return null;
  if(phase==='destination_validated'&&(entry.decision?.choice!=='move'||!entry.delivered||
      evidence.at<entry.delivered.at||receipt.session_ref===prior.session_identity))return null;
  const observation=supplemental?{message_observations:{...entry.message_observations,[messageKind]:{...observations,[phase]:receipt}}}:{[phase]:receipt,...(phase==='delivered'&&{delivered_turn:turn})};
  return {...prior,continuity_obligations:prior.continuity_obligations.map(item=>item===entry?{...entry,...observation}:item)};
}
function evaluateAdmission(prior,event,interrupted,scope,validateReceipt) {
  const gate=event.gate;
  if (interrupted||prior.session_ended||prior.turn_state?.state!=='active'||event.turn!==prior.sequence) return 'inactive_turn';
  if(prior.request_queue?.length&&['dependent','operations'].includes(gate.lane))return 'classification_unverified';
  if(capacityExhausted(prior)&&!['continuity','safety'].includes(gate.lane))return 'continuity_reserve';
  if (!gate.effect_scope) return 'effect_scope_unverified';
  if (!gate.context_verified&&!['continuity','safety'].includes(gate.lane)) return 'context_unverified';
  if ((prior.continuity_obligations??[]).some(item=>item.delivered&&['handoff','move'].includes(item.decision?.choice)&&(item.delivered_turn??item.decision.turn)===event.turn)&&!['continuity','safety'].includes(gate.lane)) return 'continuity_pending';
  if (pendingContinuity(prior).some(item=>item.decision_required&&item.decision?.choice!=='stay')&&!['continuity','safety'].includes(gate.lane)&&!(gate.lane==='independent'&&gate.kind==='action'&&prior.continuity_reserve&&gate.stabilization)) return 'continuity_pending';
  if (['dependent','operations'].includes(gate.lane)) {
    if (pendingContinuity(prior).length) return 'continuity_pending';
    if (prior.continuity_reserve&&gate.kind==='action') return 'continuity_reserve';
    if (gate.lane==='dependent'&&!gate.operations_verified) return 'operations_unverified';
    const classification=gate.classification;
    const subject=prior.subjects.find(item=>item.subject===classification?.subject&&item.turn===prior.sequence);
    const accepted=prior.receipts.find(entry=>entry.request_id===classification?.request_id)?.receipt;
    const applicable=prior.session_identity&&subject?.request_revision?
      subject.request_revision===classification?.version&&subjectCurrent(prior,subject):
      classification?.version===prior.version;
    if (!subject||requestTerminal(subject)||!accepted||accepted.disposition!=='accepted'||accepted.admission_eligibility!=='pending_receiver_verification'||accepted.installation_uid!==scope.installation_uid||accepted.chat!==event.chat||accepted.subject!==subject.subject||accepted.turn!==prior.sequence||accepted.version!==classification.version||!applicable||accepted.state!==subject.state||accepted.level!==subject.level||accepted.relation!==subject.relation||accepted.related_ticket!==subject.related_ticket||JSON.stringify(accepted.facets)!==JSON.stringify(subject.facets)) return 'classification_unverified';
    if(gate.effect_scope.facets.some(facet=>!subject.facets.includes(facet)))return 'classification_scope_changed';
    if (!validateReceipt(prior,event,subject)) return 'context_receipt_unverified';
    const assertions=prior.assertion_reviews?.find(item=>item.subject===subject.subject&&item.turn===event.turn&&
      item.input===(prior.current_input_ref??String(prior.sequence)));
    if(prior.session_identity&&gate.lane==='dependent'&&(gate.kind==='completion'||['execution','verification'].includes(subject.state))&&
      (!assertions||assertions.scope_identity!==assertionScope(subject)||assertions.plan!==subject.knowledge?.plan?.identity||gate.kind==='completion'&&
        ((assertions.evaluated_request_revision??assertions.evaluated_version)!==(subject.request_revision??prior.version)||
          assertions.outcome!=='eligible_to_propose_completion'||
          assertions.evaluations.some(item=>item.resources&&!exactResources(scope,item.resources)))))
      return 'assertion_evidence_unverified';
    const concrete=gate.lane==='dependent'&&gate.effect_scope.facets.some(facet=>['material_effect','external_effect','deployment','credential_change'].includes(facet));
    if(['G2','G3','G4'].includes(subject.level)&&!subject.facets.includes('technical_adoption')&&
       (governedRecord(subject)||concrete||gate.kind==='completion')&&!currentKnowledgeForAdmission(scope,subject,gate,concrete,prior))return 'knowledge_unverified';
  }
  if (gate.kind==='action'&&prior.continuity_reserve&&gate.lane==='independent') {
    const attempt=gate.stabilization?.attempt;
    const unresolved=(prior.reserve_attempts??[]).includes(attempt)&&
      !(prior.action_outcomes??[]).some(outcome=>outcome.attempt===attempt&&['failed','blocked','denied','verified'].includes(outcome.status));
    if (!unresolved) return 'continuity_reserve';
  }
  if (gate.kind==='action') {
    const n=gate.notice;
    if (!n||n.attempt!==gate.attempt||n.action!==gate.action||n.authority!==gate.authority||n.purpose!==gate.effect_scope.purpose||n.at>=gate.at||gate.at>Date.now()) return 'announcement_unverified';
  }
  if (['dependent','operations'].includes(gate.lane)&&(prior.effect_bindings??[]).some(binding=>
      binding.kind!=='completion'&&!['failed','blocked','denied','verified'].includes(binding.outcome?.status)&&
      (gate.kind==='completion'?(!binding.subject||binding.subject===gate.classification.subject):
        (!binding.retry||binding.retry===retryIdentity(gate)))))return 'outcome_unresolved';
  if ((prior.admitted_attempts??[]).includes(gate.attempt)) return 'attempt_replayed';
  if ((prior.effect_bindings??[]).some(binding=>binding.attempt===gate.attempt)) return 'attempt_replayed';
  if ((prior.admitted_attempts??[]).length>=128||(prior.effect_bindings??[]).length>=128) return 'attempt_capacity';
  return null;
}
function heldAdmission(gate,reason) {
  const remedies={
    inactive_turn:['turn','Honor the stop or closure and await actual new user input.','A genuinely new active turn with current prerequisites'],
    effect_scope_unverified:['dispatch_scope','Obtain independent observations of the final operation and its authorized scope.','A verified protected dispatch scope for the exact attempt'],
    classification_unverified:['classification','Inspect current subjects and retained receipts; complete missing classification or reconcile the affected record.','Current matching accepted subject registration and verified receiver closure'],
    classification_scope_changed:['classification','Reassess the changed action facets and acquire the additional applicable context before submitting the current classification.','A current accepted classification covering the observed operation'],
    context_unverified:['context','Recover or validly reuse the complete applicable current receiver context.','Complete currently available verified context'],
    context_receipt_unverified:['receiver_receipt','Reconcile the current classification/action closure and verify the actual received coverage.','A matching current receiver receipt bound to this effect'],
    operations_unverified:['operations','Reconcile current bound operations access under existing authority.','Verified operations prerequisites'],
    knowledge_unverified:['knowledge','Reconcile the current canonical work item, applicable plan and required knowledge evidence.','A current verified knowledge and plan disposition for the affected action'],
    continuity_pending:['continuity','Recover the first outstanding continuity phase.','Required continuity evidence recorded'],
    continuity_reserve:['continuity','Preserve the reserve and complete the applicable handoff or independently authorized stabilization.','A verified permitted continuation'],
    assertion_evidence_unverified:['assertions','Prepare current criteria and reconcile actual outcomes before dependent continuation.','Current attributed assertion evidence'],
    announcement_unverified:['notice','Present and verify the exact current operation notice.','A matching visible notice before dispatch'],
    unsupported_path:['coverage','Verify the active adapter, path inventory and native refusal observations.','Current independently observed denial on this exact path'],
    outcome_unresolved:['outcome','Reconcile the pending effect by attributable readback before retry or completion.','A matching terminal outcome for the outstanding effect'],
    attempt_replayed:['attempt','Reconcile the retained admission and actual effect before any justified new attempt.','A distinct authorized attempt after outcome reconciliation'],
    attempt_capacity:['attempts','Reconcile outstanding attempts and bounded session capacity.','Available attributable attempt capacity']
  };
  const [dependency,remedy,resume_condition]=remedies[reason]??['admission','Reconcile the reported current prerequisite.','A valid current admission decision'];
  return {decision:'hold',outcome:reason==='unsupported_path'?'UNSUPPORTED':['inactive_turn','attempt_replayed'].includes(reason)?'DENY':'HOLD',attempt:gate.attempt,reason,dependency,remedy,resume_condition};
}
function currentKnowledgeForAdmission(scope,subject,gate,concrete,state) {
  const meetingRequired=Boolean(state.session_identity);
  const knowledge=subject.knowledge;
  if(knowledge?.status!=='verified'||!knowledge.record_ref||!knowledge.record_identity)return false;
  try{
    const record=knowledgeChecks.extractRecord(readKnowledgeResource(scope.operations,knowledge.record_ref)).record;
    if(!record||knowledgeChecks.identity(knowledgeChecks.canonical(record))!==knowledge.record_identity||
        planWasRetired(retiredPlans(state,subject),subject.work_item,record.plan))return false;
    const applied=knowledge.profiles.filter(profile=>profile.disposition==='applied');
    if(applied.length||meetingRequired){
      const index=read(path.join(scope.operations,knowledgeChecks.INDEX))??knowledgeChecks.emptyIndex();
      if(!knowledgeChecks.validateIndex(index)||applied.some(profile=>{
        const entry=index.profiles.find(item=>item.id===profile.id&&item.revision===profile.revision&&item.content_identity===profile.content_identity);
        return !entry||knowledgeChecks.identity(readKnowledgeResource(scope.operations,entry.locator))!==profile.content_identity;
      }))return false;
      if(meetingRequired&&(knowledgeChecks.meetingErrors(record,index,locator=>readKnowledgeResource(scope.operations,locator)).length))return false;
    }
    if(gate.kind==='completion')return subject.state==='verification'&&record.plan?.state==='validated'&&knowledge.pending.length===0;
    return !concrete||record.plan?.state==='validated'&&['execution','verification'].includes(subject.state);
  }catch{return false;}
}
const stopOrigins = ['user','model','unknown'];
const turnStates = ['active','interrupted','closed'];
const optionalRecordFields = ['cwd','work_item','domains','knowledge','interaction','act_ref','replaces','phase','plan_decision','input_assessment'];
const interactionChannels = ['in_turn','next_turn'];
const interactionControls = ['single_choice','multiple_choice','free_text'];
const interactionStatuses = ['pending','answered','declined','cancelled'];
const interactionLimit = 8;

function validInteraction(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !id(value.question) ||
      !interactionStatuses.includes(value.status) || !Number.isSafeInteger(value.question_turn) || value.question_turn < 1) return false;
  const fields = ['question','question_turn','status'];
  if (value.status === 'pending') {
    fields.push('channel','expires_at');
    if (!interactionChannels.includes(value.channel) || !Number.isSafeInteger(value.expires_at) || value.expires_at < 1) return false;
    if (value.channel === 'in_turn') {
      fields.push('controls');
      if (!Array.isArray(value.controls) || !value.controls.length || new Set(value.controls).size !== value.controls.length ||
          !value.controls.every(control=>interactionControls.includes(control))) return false;
    }
  }
  if (['answered','declined'].includes(value.status)) {
    fields.push('input_ref');
    if (!id(value.input_ref)) return false;
  }
  return Object.keys(value).every(key=>fields.includes(key));
}

function interactionRecord(entries, event, now) {
  const input = event.interaction;
  const existing = entries.find(entry=>entry.question===input.question && entry.question_turn===input.question_turn);
  if (input.status === 'pending') {
    if (existing || input.question_turn !== event.turn || input.expires_at <= now) return null;
    const retained = entries.filter(entry=>entry.question_turn===event.turn ||
      (entry.channel==='next_turn' && entry.status==='pending' && entry.expires_at>now));
    if (retained.length >= interactionLimit) return null;
    const value = {...input,subject:event.subject};
    return {entry:value,entries:[...retained,value]};
  }
  if (!existing || existing.subject !== event.subject || existing.status !== 'pending') return null;
  if (input.status !== 'cancelled' && (existing.expires_at <= now ||
      (existing.channel==='in_turn' ? event.turn!==existing.question_turn : event.turn<=existing.question_turn))) return null;
  const value = {...existing,status:input.status,resolved_turn:event.turn,...(input.input_ref?{input_ref:input.input_ref}:{})};
  return {entry:value,entries:entries.map(entry=>entry===existing?value:entry)};
}
const knowledgeFields = ['work_item','domains','knowledge'];
// KP-14: governed records declare knowledge; other records carry no knowledge declaration.
const managedLevels = new Set(['G2','G3','G4']);
const managedWork = event => managedLevels.has(event.level)&&!event.facets.includes('technical_adoption');
const governedRecord = event => managedLevels.has(event.level) && ['planning','execution','verification'].includes(event.state) &&
  event.relation!=='cancellation'&&!event.facets.includes('technical_adoption');
// Field-level diagnostics never echo free text: strings outside a closed set report only type and length.
function describe(value, closed = []) {
  if (value === undefined) return 'absent';
  if (value === null) return 'null';
  if (typeof value === 'boolean' || Number.isSafeInteger(value)) return value;
  if (typeof value === 'number') return 'number';
  if (typeof value === 'string') return closed.includes(value) ? value : 'string(length '+value.length+')';
  if (Array.isArray(value)) return 'array(length '+value.length+')';
  return typeof value;
}
const identifierRule = '^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$';
const technicalExclusive = ['managed_change','ticket_mutation','knowledge_profiles','canonical_write','organizational_change'];
function validateEvent(event, routing, native) {
  const item = (field,rule,expected,received)=>({field,rule,expected,received});
  if (!event || typeof event !== 'object' || Array.isArray(event) || typeof event.event!=='string' || !Object.hasOwn(eventFields,event.event))
    return {code:'unsupported_event',items:[item('event','enum',Object.keys(eventFields),describe(event?.event,Object.keys(eventFields)))]};
  const items = Object.keys(event).filter(key=>!eventFields[event.event].includes(key)).map(key=>item(key.length<=64&&/^[A-Za-z0-9_]+$/.test(key)?key:'(unknown field)','unknown_field','absent','present'));
  if (!id(event.chat)) items.push(item('chat','identifier',identifierRule,describe(event.chat)));
  if(['finalize','replace_request','continuity','handoff'].includes(event.event)&&!native&&
      (!Number.isSafeInteger(event.request)||event.request<1||!Number.isSafeInteger(event.expected_version)||event.expected_version<1))
    items.push(item('request','current_request_revision','positive request and expected_version','missing or invalid'));
  if(event.event==='continuity'&&([event.budget,event.delivery,event.transfer].filter(value=>value!==undefined).length!==1||
      event.budget?.basis==='continuity_notice'||event.delivery!==undefined&&
      (!validDelivery(event.delivery)||!['warning','decision_requested','decision','prepared','accessible','delivered'].includes(event.delivery.phase)||
        event.delivery.choice==='move')||event.transfer!==undefined&&
      (!fields(event.transfer,['input_ref','at','receipt'])||!id(event.transfer.input_ref)||
        !id(event.transfer.receipt)||!time(event.transfer.at))))
    items.push(item('continuity','attributable_continuation','one reserve observation, delivery receipt or explicit transfer request','invalid'));
  if(event.event==='handoff'&&(!/^[a-f0-9]{64}$/.test(event.obligation??'')||!handoffFilename(event.transcript,'.json')))
    items.push(item('handoff','owned_transcript','obligation and JSON filename in the owned handoffs directory','invalid'));
  if(event.event==='replace_request'&&(!id(event.input_ref)||typeof event.reason!=='string'||
      !event.reason.trim()||event.reason.length>512||!event.reason.isWellFormed()))
    items.push(item('replacement','queued_input_and_reason','current input_ref and a reason of 1–512 characters','missing or invalid'));
  if (event.admission_context!==undefined&&event.admission_context!==true)
    items.push(item('admission_context','explicit_acquisition','true',describe(event.admission_context)));
  if (event.context_generation!==undefined&&!id(event.context_generation))
    items.push(item('context_generation','identifier',identifierRule,describe(event.context_generation)));
  if (event.submission_ref!==undefined&&!id(event.submission_ref))
    items.push(item('submission_ref','identifier',identifierRule,describe(event.submission_ref)));
  if(event.prompt_text!==undefined&&(typeof event.prompt_text!=='string'||!event.prompt_text.isWellFormed()||
      Buffer.byteLength(event.prompt_text)>65536))
    items.push(item('prompt_text','bounded_text','well-formed UTF-8 prompt text','invalid'));
  if(event.turn_ref!==undefined&&!id(event.turn_ref))
    items.push(item('turn_ref','attributable_prompt_turn',identifierRule,describe(event.turn_ref)));
  if(event.input_identity!==undefined&&!exactIdentity(event.input_identity))
    items.push(item('input_identity','material_input_identity','observed digest','invalid'));
  if(event.event_order!==undefined&&!eventOrder(event.event_order))
    items.push(item('event_order','native_event_order','bounded position in a verified event stream','invalid'));
  if(event.terminal!==undefined&&!terminalObservation(event))
    items.push(item('terminal','native_terminal_observation','referenced finality and exact ordered target for definitive closure','invalid'));
  if(event.stop_check!==undefined&&(!validStopCheck(event.stop_check)||event.origin!=='model'||
      !id(event.turn_ref)||!eventOrder(event.event_order)||event.terminal!==undefined||event.response_delivery!==undefined))
    items.push(item('stop_check','attributable_stop_attempt','exact native attempt, revision and ordered dispatch','invalid'));
  if(event.event==='turn_interrupted'&&(!id(event.interruption_ref)||!id(event.turn_ref)||!eventOrder(event.event_order)))
    items.push(item('interruption_ref','attributable_user_interruption','exact native attempt and ordered observation','invalid'));
  if(event.event==='session_end'&&!id(event.end_ref))
    items.push(item('end_ref','attributable_session_end',identifierRule,describe(event.end_ref)));
  if(event.resumption!==undefined&&(!fields(event.resumption,['end_ref','observation_ref'])||
      ![event.resumption.end_ref,event.resumption.observation_ref].every(id)))
    items.push(item('resumption','attributable_session_resumption','exact terminal reference and observed relation','invalid'));
  if(event.event==='assertions'&&!validAssertionEvent(event))
    items.push(item('assertions','structured_semantic_evidence','current subject, revision, complete definitions or evaluations','invalid'));
  if (event.budget!==undefined&&!continuityObservation(event.budget))
    items.push(item('budget','budget_observation','bounded active-session budget or imminent-exhaustion observation',describe(event.budget)));
  if(event.continuity_destination!==undefined){
    const target=event.continuity_destination;
    if(!event.budget||!fields(target,['source_fork','independent_chat','observation_ref'])||
        target.source_fork!==false||target.independent_chat!==true||!id(target.observation_ref))
      items.push(item('continuity_destination','independent_non_fork_evidence','verified source and destination scope','invalid'));
  }
  if (event.cwd !== undefined && (typeof event.cwd !== 'string' || event.cwd.length>1024)) items.push(item('cwd','path','string of at most 1024 characters',describe(event.cwd)));
  if (event.event === 'turn_stop' && !stopOrigins.includes(event.origin)) items.push(item('origin','enum',stopOrigins,describe(event.origin,stopOrigins)));
  if (stopEvents.includes(event.event) && event.turn !== undefined && (!Number.isSafeInteger(event.turn)||event.turn<1))
    items.push(item('turn','positive_integer','JSON integer >= 1',describe(event.turn)));
  if (event.event === 'turn_stop' && event.response_delivery !== undefined && event.response_delivery!=='observed')
    items.push(item('response_delivery','enum',['observed'],describe(event.response_delivery)));
  if (event.event==='admission'&&(!Number.isSafeInteger(event.turn)||event.turn<1))
    items.push(item('turn','positive_integer','JSON integer >= 1',describe(event.turn)));
  if (event.event==='continuity_delivery'&&(!Number.isSafeInteger(event.turn)||event.turn<0||
      event.turn===0&&!openingWarning(event.delivery)))
    items.push(item('turn','continuity_turn','positive turn, or 0 for an opening warning',describe(event.turn)));
  if (event.outcome!==undefined&&(!fields(event.outcome,['attempt','status','receipt',...(Object.hasOwn(event.outcome??{},'effect_identity')?['effect_identity']:[])])||
      (event.outcome.effect_identity!==undefined&&!/^sha256:[a-f0-9]{64}$/.test(event.outcome.effect_identity))||
      ![event.outcome.attempt,event.outcome.receipt].every(id)||!['observed','attempted','applied','denied','partial','failed','blocked','unknown','uncertain','verified'].includes(event.outcome.status)))
    items.push(item('outcome','native_action_outcome','bounded outcome attributed to an admitted attempt',describe(event.outcome)));
  if (event.event==='admission'&&!validGate(event.gate)) items.push(item('gate','native_admission','bounded scope and announcement observations',describe(event.gate)));
  if(event.event==='admission'&&Array.isArray(event.gate?.effect_scope?.facets)&&event.gate.effect_scope.facets.some(facet=>!routing.includes(facet)))
    items.push(item('gate.effect_scope.facets','known_action_facets','known conservative applicable facets','unknown facet'));
  if (event.event==='continuity_delivery'&&!validDelivery(event.delivery)) items.push(item('delivery','native_delivery','bounded phase and observed receipt',describe(event.delivery)));
  if(event.event==='notice_delivery'&&(!validNoticeObservation(event.notice)||!Number.isSafeInteger(event.turn)||event.turn<0))
    items.push(item('notice','scoped_message_observation','bounded identity, phase, channel and language','invalid'));
  if((event.event==='input_assessment'||event.input_assessment!==undefined)&&!validInputAssessment(event.input_assessment))
    items.push(item('input_assessment','scoped_input_assessment','current input, classified acts and unchanged request revisions','invalid'));
  if(event.event==='input_assessment'&&![event.turn,event.expected_version].every(time))
    items.push(item('expected_version','current_turn_revision','positive turn and version','invalid'));
  if (items.length) return {code:'invalid_event',items};
  if (event.event !== 'record') return;
  if (Object.hasOwn(event,'interaction') && !validInteraction(event.interaction))
    items.push(item('interaction','interaction_shape','bounded question correlation described in the current brief',describe(event.interaction)));
  for (const key of eventFields.record.filter(key=>!optionalRecordFields.includes(key)))
    if (!Object.hasOwn(event,key)) items.push(item(key,'required','present','absent'));
  for (const key of ['request_id','subject','act_ref','replaces']) if (Object.hasOwn(event,key) && !id(event[key])) items.push(item(key,'identifier',identifierRule,describe(event[key])));
  if(event.phase!==undefined&&!['requirements','impact_analysis','meeting','design','approval','approved','revision','implementation','verification','transition','reconciliation'].includes(event.phase))
    items.push(item('phase','waterfall_phase','supported request phase',describe(event.phase)));
  for (const key of ['turn','expected_version'])
    if (Object.hasOwn(event,key) && (!Number.isSafeInteger(event[key]) || event[key]<1)) items.push(item(key,'positive_integer','JSON integer >= 1',describe(event[key])));
  const enums = {state:Object.keys(states),level:['G0','G1','G2','G3','G4'],relation:relations};
  for (const [key,values] of Object.entries(enums))
    if (Object.hasOwn(event,key) && !values.includes(event[key])) items.push(item(key,'enum',values,describe(event[key],values)));
  if (Object.hasOwn(event,'related_ticket') && typeof event.related_ticket!=='boolean') items.push(item('related_ticket','type','boolean',typeof event.related_ticket === 'string' ? 'string' : describe(event.related_ticket)));
  const facetsValid = Array.isArray(event.facets) && event.facets.length<=8 && new Set(event.facets).size===event.facets.length && event.facets.every(facet=>typeof facet==='string');
  if (Object.hasOwn(event,'facets') && !facetsValid) items.push(item('facets','array','unique strings from allowed_facets, at most 8',describe(event.facets)));
  if (items.length) return {code:'invalid_record',items};
  if (event.facets.includes('technical_adoption') && (event.related_ticket || event.facets.some(facet=>technicalExclusive.includes(facet))))
    return {code:'invalid_record',items:[item('facets','technical_adoption_exclusive','technical_adoption without related_ticket and without '+technicalExclusive.join(', '),'conflicting combination')]};
  const unknown = event.facets.map((facet,index)=>({facet,index})).filter(({facet})=>!routing.includes(facet));
  if (unknown.length) return {code:'unresolved_facets',items:unknown.map(({facet,index})=>item('facets['+index+']','known_facet','one of allowed_facets',describe(facet)))};
  if(event.state==='inquiry'&&event.relation!=='cancellation'&&managedWork(event))
    return {code:'managed_planning_required',items:[item('state','managed_work_requires_planning','planning','inquiry')]};
  if(event.plan_decision!==undefined&&(!evidenceObject(event.plan_decision)||!Object.keys(event.plan_decision).every(key=>['input_ref','plan_identity','outcome','feedback'].includes(key))||
      !id(event.plan_decision.input_ref)||!/^sha256:[a-f0-9]{64}$/.test(event.plan_decision.plan_identity)||
      !['approved','revise'].includes(event.plan_decision.outcome)||
      (event.plan_decision.outcome==='revise'||event.plan_decision.feedback!==undefined)&&
        (typeof event.plan_decision.feedback!=='string'||!event.plan_decision.feedback.trim()||event.plan_decision.feedback.length>2048)))
    return {code:'invalid_record',items:[item('plan_decision','attributed_plan_decision','exact plan, current input and decision','invalid')]};
  const declared = knowledgeFields.filter(key=>Object.hasOwn(event,key));
  if (!governedRecord(event)) return declared.length ? {code:'invalid_record',items:declared.map(key=>item(key,'governed_only','omit unless level G2-G4 in planning, execution or verification without technical_adoption',describe(event[key])))} : undefined;
  if (!declared.length) return {code:'knowledge_declaration_missing',items:knowledgeFields.map(key=>item(key,'required_when_governed','present','absent'))};
  const governed = [];
  for (const key of knowledgeFields) if (!Object.hasOwn(event,key)) governed.push(item(key,'required_when_governed','present','absent'));
  if (Object.hasOwn(event,'work_item') && !id(event.work_item)) governed.push(item('work_item','identifier',identifierRule,describe(event.work_item)));
  if (Object.hasOwn(event,'domains') && (!Array.isArray(event.domains) || !event.domains.length || event.domains.length>16 ||
      new Set(event.domains).size!==event.domains.length || !event.domains.every(id))) governed.push(item('domains','array','1 to 16 unique identifiers',describe(event.domains)));
  if (Object.hasOwn(event,'knowledge') && !knowledgeChecks.declarationShape(event.knowledge)) governed.push(item('knowledge','declaration_shape','contract_locator knowledge declaration',describe(event.knowledge)));
  if (governed.length) return {code:'invalid_record',items:governed};
}
const id = value => typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/.test(value);
const revision = value => typeof value === 'string' && /^[a-f0-9]{40}(?:[a-f0-9]{24})?$/.test(value);
const hash = value => createHash('sha256').update(value).digest('hex');
const {equal:samePath,inside}=pathPolicy;
function directory(target, create = false, field = 'path', mappings = []) {
  target = pathPolicy.resolve(target,field,mappings);
  if (target !== path.dirname(target)) directory(path.dirname(target),create,field);
  if (create && !fs.existsSync(target)) {
    try { fs.mkdirSync(target); } catch (error) { if(error.code !== 'EEXIST') throw error; }
  }
  pathPolicy.inspect(target,field,'directory');
  return target;
}
function read(target,limit=65536) {
  try {
    const stat = fs.lstatSync(target);
    if (!stat.isFile() || stat.nlink !== 1 || stat.size > limit) throw Error('unsafe_state');
    const value=JSON.parse(fs.readFileSync(target,'utf8'));
    if(value?.revision_format!==1){
      if(/^R[1-9]\d*\.json$/.test(path.basename(target)))throw Error('request_checkpoint_unverified');
      return value;
    }
    const {revision_format,revisions,...shared}=value;
    const current=Array.isArray(revisions)?revisions.at(-1):undefined;
    if(!current||current.index!==revisions.length-1||current.revision!==shared.revision||
        current.request!==shared.request)throw Error('request_checkpoint_unverified');
    return {...shared,...current,revisions:revisions.slice(0,-1)};
  } catch (error) { if (error.code !== 'ENOENT') throw error; }
}
function save(target, value) {
  writeAtomic(target,serialize(value));
}
function formattedState(value,limit=acquisition.bounds.extent) {
  if(['oop_request_checkpoint','oop_request_context'].includes(value.type))value=requestDocument(value);
  const text=JSON.stringify(value,null,2)+'\n';
  if(Buffer.byteLength(text)>limit)throw Error('output_invalid');
  return text;
}
function requestDocument(view){
  const {revisions=[],retained_responses=[],session_state,diagnostics,assertion_history,assertion_reviews,submission_replay,
    durable_transcript,opening_context,request_disposition,...current}=view;
  const history=[],retained=[...retained_responses];
  for(const entry of [...revisions,current]){
    const previous=history.at(-1);
    if(previous?.revision===entry.revision){
      if(previous.response_id&&previous.response_id!==entry.response_id)retained.push(previous);
      history.pop();
    }
    const event=entry.event??(entry.context?.receipt?'record':'checkpoint');
    const receipt=entry.context?.receipt;
    const state=entry.context?.current?.state;
    history.push({...entry,index:history.length,request:entry.request??entry.turn,event,state,
      lifecycle:(entry===current?request_disposition?.state:undefined)??entry.termination?.state??entry.lifecycle??'active',
      reason:entry.reason??{event,...(state&&{state}),...(receipt?.relation&&{relation:receipt.relation}),
        ...(receipt?.phase&&{phase:receipt.phase}),...(receipt?.phase_status&&{phase_status:receipt.phase_status})}});
  }
  const last=history.at(-1);
  return {format:view.format,revision_format:1,type:view.type,session:view.session,writer:view.writer,
    request:last.request,revision:last.revision,revisions:history,
    ...(retained.length&&{retained_responses:retained}),session_state,diagnostics,assertion_history,
    assertion_reviews,submission_replay,durable_transcript,opening_context,request_disposition};
}
function findRequestResponse(view,target){
  return view?.response_id===target?view:
    view?.revisions?.find(entry=>entry.response_id===target)??view?.retained_responses?.find(entry=>entry.response_id===target);
}
function writeAtomic(target, bytes, mode) {
  const temporary = target+'.'+randomUUID()+'.tmp';
  const fd=fs.openSync(temporary,'wx',mode??0o600);
  try {
    try { fs.writeFileSync(fd,bytes);fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    if(!fs.readFileSync(temporary).equals(Buffer.from(bytes)))throw Error('unsafe_state');
    fs.renameSync(temporary,target);
  } finally { fs.rmSync(temporary,{force:true}); }
}
function locked(target, work, delays = []) {
  let fd;
  for(let attempt=0;;attempt++)try { fd=fs.openSync(target,'wx'); break; }
  catch(error) {
    if(error.code!=='EEXIST')throw error;
    if(attempt===delays.length)return {status:'busy'};
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,delays[attempt]);
  }
  const token = JSON.stringify({pid:process.pid,owner:randomUUID(),started_at:new Date().toISOString()});
  try {
    fs.writeFileSync(fd,token);
    return work();
  } finally {
    fs.closeSync(fd);
    if (fs.readFileSync(target,'utf8') === token) fs.unlinkSync(target);
  }
}
// Each dated session owns its checkpoints and immutable recovery targets.
const retention = {idle_expiry_days:30,minimum_retention_hours:24,session_soft_limit:128,total_bytes:32*1024*1024,
  response_index:16,errors:16,unbound_responses:16,line_bytes:4096,file_bytes:acquisition.bounds.extent,orphan_temporary_minutes:60};
const reservedKeys = /^(?:con|prn|aux|nul|com[0-9]|lpt[0-9]|unbound|history\.lock)(?:\.|$)|^h-[a-f0-9]{64}$/i;
function sessionKey(chat) {
  if(/^[a-z0-9][a-z0-9_.-]{0,127}$/.test(chat)&&!chat.endsWith('.')&&!reservedKeys.test(chat)&&!chat.startsWith('encoded-'))
    return chat;
  const alphabet='abcdefghijklmnopqrstuvwxyz234567';
  let key='encoded-',buffer=0,bits=0;
  for(const byte of Buffer.from(chat,'utf8')){
    buffer=(buffer<<8)|byte;
    bits+=8;
    while(bits>=5){bits-=5;key+=alphabet[(buffer>>bits)&31];}
  }
  return bits?key+alphabet[(buffer<<(5-bits))&31]:key;

}
const datePrefix = /^[0-9]{4}_[0-9]{2}_[0-9]{2}_[0-9]{2}_[0-9]{2}_[0-9]{2}_/;
function sessionDate(now) {
  const iso=now.toISOString();
  return iso.slice(0,10).replaceAll('-','_')+'_'+iso.slice(11,19).replaceAll(':','_')+'_';
}
const requestStore = file=>Boolean(file&&path.basename(file)==='.requests');
function latestRequest(file){
  let latest=0;
  for(const entry of fs.readdirSync(path.dirname(file),{withFileTypes:true})){
    const match=/^R([1-9]\d*)\.json$/.exec(entry.name);
    if(!match)continue;
    const number=Number(match[1]);
    if(!Number.isSafeInteger(number)||!entry.isFile())throw Error('request_locator_conflict');
    latest=Math.max(latest,number);
  }
  return latest;
}
function queuedFollowup(state){
  const head=state.request_queue?.[0];
  return Boolean(head&&head.input===state.current_input_ref&&
    (head.arrived_during_request===true||state.subjects.some(subject=>
      subject.turn===state.sequence&&subject.input!==head.input)));
}
function closeReplacedRequest(file,state,readOnly){
  const replacement=state.request_replacement;
  if(!replacement||replacement.request!==state.sequence)return;
  const {source_request,source_version,closing_revision,input,reason,request}=replacement;
  const target=turnPath(file,source_request),view=readTurn(file,source_request);
  if(!view||view.writer!==state.layout_writer||view.session!==state.session_identity)
    throw Error('request_checkpoint_unverified');
  if(view.revision===closing_revision&&view.request_disposition?.state==='deprecated'&&
      view.request_disposition.by===request&&view.reason?.input===input)return;
  if(readOnly||view.revision!==source_version||view.session_state?.current_input_ref!==input||
      view.session_state?.request_queue?.[0]?.input!==input)throw Error('request_checkpoint_unverified');
  const termination={...view.session_state.turn_state,state:'closed',origin:'model',continuation_permitted:false};
  const closed={...view.session_state,version:closing_revision,request_queue:[],turn_state:termination,
    current_turn:{turn:source_request,revision:closing_revision,locator:path.basename(target)}};
  writeAtomic(target,formattedState({
    format:view.format,type:'oop_request_checkpoint',session:view.session,writer:view.writer,
    request:source_request,turn:source_request,revision:closing_revision,event:'replace_request',status:'closed',
    written_at:new Date().toISOString(),context:{current:{turn:source_request,version:closing_revision,state:closed.state}},
    reason:{event:'replace_request',disposition:'deprecated',replacement_request:request,input,detail:reason},
    ...retainTurn(view),request_disposition:{state:'deprecated',by:request},termination,session_state:compactState(closed)
  }));
}
function sessionStateFile(location,key,create=false,now=new Date()) {
  if(!create&&!fs.existsSync(location))return undefined;
  const root=directory(location,create);
  let chosen;
  const entries=fs.opendirSync(root);
  try{
    for(let entry;(entry=entries.readSync());){
      if(!datePrefix.test(entry.name)||entry.name.slice(20).toLowerCase()!==key)continue;
      if(chosen||entry.name.slice(20)!==key||!entry.isDirectory())throw Error('session_locator_conflict');
      chosen=directory(path.join(root,entry.name));
    }
  }finally{entries.closeSync();}
  if(!chosen&&!create)return undefined;
  const folder=chosen??directory(path.join(root,sessionDate(now)+key),true);
  const requestsFile=path.join(folder,'.requests');
  return requestsFile;
}
function historyLock(location) {
  return path.join(directory(location,true),'.history.lock');
}
function sessionFolder(location,key) {
  if(!key)return undefined;
  const file=sessionStateFile(location,key);
  return file&&path.dirname(file);
}
function serialize(value, limit = retention.file_bytes) {
  const text=acquisition.encode(value).split('\n').map(line=>{
    if(Buffer.byteLength(line)<=retention.line_bytes)return line;
    // Whitespace between JSON tokens preserves the record and keeps the existing line limit.
    const parts=[];
    let column=0;
    for(const [token] of line.matchAll(/"(?:[^"\\]|\\.)*"|[{}\[\],:]|[^"{}\[\],:\s]+|\s+/gs)){
      const bytes=Buffer.byteLength(token);
      if(bytes>retention.line_bytes)throw Error('output_invalid');
      if(column+bytes>retention.line_bytes){parts.push('\n');column=0;}
      parts.push(token);
      column+=bytes;
    }
    return parts.join('');
  }).join('\n');
  if(Buffer.byteLength(text)>limit)throw Error('output_invalid');
  return text;
}
// Session state: one byte limit governs reading and writing. Every save compacts to the threshold, so a written
// state is always readable; an oversized state found on read is repaired under the session lock or quarantined.
const sessionLimits = {state_bytes:65536,compaction_bytes:49152,repair_ceiling_bytes:262144+65536};
function sessionFailure(code, detail) { const error = Error(code); error.session = {code,...detail}; return error; }
const continuationRemedies = {
  record_unreadable:'Declare the safe operations-relative locator of the current readable work item in knowledge.record_ref.',
  record_work_item_mismatch:'Declare the work item whose knowledge record is referenced.',
  record_installation_mismatch:'Another installation last wrote the work item. Record its update under this installation_uid (R04), publish it, declare the new record identity and resubmit.',
  record_identity_mismatch:'Recompute knowledge.record_identity from the current canonical record and resubmit.',
  plan_not_validated:'Submit planning first: direct entry requires a current validated plan.',
  plan_invalid:'Submit planning first and correct the plan errors reported there.',
  work_state_not_executed:'Direct verification requires a canonical work item in state in_progress, executed or verification; submit execution first.',
  steps_planned:'Direct verification requires no planned step dispositions; submit execution first.'};
// Known session-store failures keep their own code, the file, observed and expected values and the next action.
function sessionDiagnostic(error) {
  if (error?.session) return {...error.session,remedy:error.session.action ?? 'Preserve the checkpoint. Inspect projected state, retained dependencies and recovery reserve. Reconcile under repair authority before retry. Never edit controller-owned session files.'};
  if (error?.message === 'unsafe_state') return {code:'unsafe_state',expected:'a regular session state file with one link',
    remedy:'Restore the owned session store location to regular files under current repair authority. Never edit controller-owned session contents.'};
  if(['session_opening_unavailable','session_locator_conflict'].includes(error?.message))
    return {code:'turn_checkpoint_unavailable',reason:error.message,
      remedy:'Reconcile the exact owned opening checkpoint and directory before assigning a turn. Preserve prior evidence.'};
  return undefined;
}
function compactReceipt(entry) {
  const knowledge = entry?.receipt?.knowledge;
  if (!knowledge || !Object.hasOwn(knowledge,'profiles') && !Object.hasOwn(knowledge,'pending') && !Object.hasOwn(knowledge,'plan')) return entry;
  // The canonical work item and the immutable response file retain the complete declaration.
  return {...entry,receipt:{...entry.receipt,knowledge:{status:knowledge.status,...(knowledge.record_ref?{record_ref:knowledge.record_ref,
    record_identity:knowledge.record_identity,plan_identity:knowledge.plan?.identity ?? null}:{}),
    ...(knowledge.plan_readiness?{plan_readiness:{plan_identity:knowledge.plan_readiness.plan_identity,status:knowledge.plan_readiness.status}}:{})}}};
}
function compactState(state) {
  const value = {...state,receipts:(Array.isArray(state.receipts)?state.receipts:[]).map(compactReceipt)};
  const size = () => Buffer.byteLength(JSON.stringify(value,null,2)+'\n');
  const projected_bytes=size();
  delete value.acquisition;
  delete value.evidence_acquisition;
  delete value.component_acquisitions;
  const subjects = () => Array.isArray(value.subjects) ? value.subjects : [];
  const newest = entry => subjects().some(item=>item.subject===entry.receipt?.subject) &&
    value.receipts.findLast(other=>other.receipt?.subject===entry.receipt?.subject) === entry;
  // Oldest first: receipts, response index, errors, history, then subjects of earlier turns.
  while (size() > sessionLimits.compaction_bytes) {
    const receipt = value.receipts.findIndex(entry=>!newest(entry));
    if (receipt >= 0) { value.receipts = value.receipts.filter((_,n)=>n!==receipt); continue; }
    if (Array.isArray(value.responses) && value.responses.length > 1) { value.responses = value.responses.slice(1); continue; }
    if (Array.isArray(value.errors) && value.errors.length) { value.errors = value.errors.slice(1); continue; }
    if (Array.isArray(value.history) && value.history.length > 1) { value.history = value.history.slice(1); continue; }
    const subject = subjects().findIndex(item=>item.turn !== value.sequence);
    if (subject >= 0) { value.subjects = subjects().filter((_,n)=>n!==subject); continue; }
    const historicalAssertion=value.assertion_reviews?.findIndex(item=>item.turn!==value.sequence)??-1;
    if(historicalAssertion>=0){value.assertion_reviews=value.assertion_reviews.filter((_,n)=>n!==historicalAssertion);continue;}
    throw sessionFailure('session_state_oversized',{projected_bytes,observed_bytes:size(),limit_bytes:sessionLimits.state_bytes,
      active_limit_bytes:sessionLimits.compaction_bytes,reserve_bytes:sessionLimits.state_bytes-sessionLimits.compaction_bytes,
      reason:size()>sessionLimits.state_bytes?'physical_limit':'recovery_reserve'});
  }
  return value;
}
function saveSession(target, value) {
  if(requestStore(target)){
    if(!value.sequence)throw Error('request_not_open');
    const request=turnPath(target,value.sequence),view=read(request,acquisition.bounds.extent);
    if(view?.session!==value.session_identity||view.writer!==value.layout_writer||view.turn!==value.sequence)
      throw Error('request_locator_conflict');
    const state=compactState(value);
    writeAtomic(request,formattedState({...view,session_state:state}));
    return state;
  }
  throw Error('request_locator_conflict');
}
function readSession(target, repair = true, repairAuthorized) {
  if(!target)return undefined;
  if(requestStore(target)){
    const latest=latestRequest(target);
    if(!latest)return undefined;
    const file=turnPath(target,latest);
    pathPolicy.inspect(file,'request','file');
    const view=read(file,acquisition.bounds.extent),state=view?.session_state;
    if(!state||state.sequence!==latest||view.turn!==latest||view.revision!==state.version||
        view.session!==state.session_identity||view.writer!==state.layout_writer)throw Error('request_checkpoint_unverified');
    const size=value=>Buffer.byteLength(JSON.stringify(value,null,2)+'\n');
    const before_bytes=size(state);
    if(before_bytes<=sessionLimits.state_bytes)return state;
    if(!repair)throw Error('session_read_requires_lock');
    if(!repairAuthorized?.(state))throw sessionFailure('session_binding_required',{reason:'repair_writer_unverified'});
    const notice={response_id:null,code:'session_state_compacted',created_at:new Date().toISOString(),
      locator:file,before_bytes,after_bytes:0,limit_bytes:sessionLimits.state_bytes,
      message:'The controller compacted the current request state and verified its readback.'};
    const candidate={...state,errors:[...(Array.isArray(state.errors)?state.errors:[]),notice].slice(-retention.errors)};
    const compacted=compactState(candidate);
    for(let i=0;i<4;i++){
      const after=size(compacted);
      if(notice.after_bytes===after)break;
      notice.after_bytes=after;
    }
    if(!compacted.errors.includes(notice))throw Error('unsafe_state');
    const bytes=formattedState({...view,session_state:compacted});
    writeAtomic(file,bytes);
    if(fs.readFileSync(file,'utf8')!==bytes)throw Error('unsafe_state');
    const verified=read(file,acquisition.bounds.extent).session_state;
    if(size(verified)!==notice.after_bytes||verified.sequence!==state.sequence||verified.version!==state.version)
      throw Error('unsafe_state');
    return verified;
  }
  throw Error('request_locator_conflict');
}
// Inventory is read-only. Applying its bounded plan requires fresh owned state.
function workspace(registration) {
  if(Object.hasOwn(registration,'source')||Object.hasOwn(registration,'timezone')||
    registration.instruction_sources&&Object.hasOwn(registration.instruction_sources,'workspace'))throw Error('registration_invalid');
  const mappings=pathPolicy.mappings(registration.path_mappings);
  const root = directory(registration.project_root,false,'registration.project_root',mappings);
  const priv = directory(path.join(root,'.priv'));
  const common = directory(path.join(priv,'common'));
  const owned = directory(registration.owned_scope,false,'registration.owned_scope',mappings);
  if (!id(registration.installation_uid)||!pathPolicy.runtimeLocation(root,owned,registration.runtime_name)) throw Error('invalid_owner');
  const checkout = directory(path.join(common,'oop'));
  const operations = directory(path.join(root,'operations'));
  return {root,common,owned,checkout,operations,mappings,installation_uid:registration.installation_uid};
}
function workspaceTools(common, profile) {
  const host = `${process.platform}-${process.arch}`;
  const evidence = value=>typeof value==='string' && value.length<=2048 && value.trim().length>0 && !/[\x00-\x1f\x7f]/.test(value);
  return Object.fromEntries(Object.entries(profile?.tools??{}).map(([tool, targetVersion])=>{
    const location = path.join(common,'tools',tool,host,targetVersion);
    const receiptPath = path.join(location,profile.receipt);
    try {
      pathPolicy.inspect(receiptPath,'workspace_tool.receipt','file');
      const actual = read(receiptPath);
      if (actual?.format!==profile.receipt_format || actual.tool!==tool || actual.host!==host || actual.target_version!==targetVersion ||
          ![actual.resolved_version,actual.version_output,actual.source_ref,actual.release_evidence].every(evidence) ||
          typeof actual.artifact_digest!=='string' || !/^sha256:[a-f0-9]{64}$/.test(actual.artifact_digest) ||
          !['official','de_facto'].includes(actual.origin) ||
          (actual.origin==='de_facto' && ![actual.official_unavailable_evidence,actual.de_facto_evidence].every(evidence))) throw Error('receipt_mismatch');
      if (typeof actual.executable!=='string' || actual.executable.length>1024 ||
          !actual.executable.split('/').every(part=>part && part!=='.' && part!=='..' && !/[\\:\x00-\x1f\x7f]/.test(part))) throw Error('invalid_tool_path');
      const executable = path.join(location,actual.executable);
      if (!inside(location,executable) || samePath(receiptPath,executable)) throw Error('invalid_tool_path');
      pathPolicy.inspect(executable,'workspace_tool.executable','file');
      fs.accessSync(executable,fs.constants.X_OK);
      return [tool,{status:'available',target_version:targetVersion,version:actual.resolved_version,executable,version_output:actual.version_output}];
    } catch { return [tool,{status:'repair_required',target_version:targetVersion}]; }
  }));
}
const {verifiedGit,gitSynchronize,observeOperations}=checkoutBackend({fs,path,spawnSync,directory,id,revision});
function freshnessView(daily, fallback) {
  if(!daily||!['attempting','synchronized','failed','tool_unavailable','historical','local_changes'].includes(daily.status))return {status:fallback};
  const success=daily.status==='synchronized'?{target:daily.revision,at:daily.completed_at}:daily.last_success;
  if(daily.status==='synchronized'&&(!revision(daily.revision)||!Number.isFinite(Date.parse(daily.completed_at))))return {status:'unavailable'};
  return {status:daily.status,day:daily.day,attempt_at:daily.started_at,observed_target:daily.observed_revision,
    ...(daily.status==='synchronized'?{target:daily.revision}:{}),last_success:success??null};
}
function freshness(scope, now, synchronize, tool) {
  const configuration=workspaceConfiguration();
  const file=configuration.file(scope.root),lock=path.join(scope.common,'configuration.lock');
  return locked(path.join(scope.common,'oop-checkout.lock'),()=>{
    const initial=configuration.read(scope.root),selection=configuration.selectedSource(initial.record);
    if(!selection)return {status:initial.state==='found'&&!initial.record.source?'unsupported':'unavailable'};
    if(synchronize===gitSynchronize&&tool?.status!=='available')return {status:'tool_unavailable',tool:'git'};
    const {zone,...source}=selection;
    const day=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
    const previous=initial.record.source.daily;
    if(previous?.day===day&&previous.tool_version===tool?.version&&!['attempting','historical','local_changes'].includes(previous.status))return freshnessView(previous,'unavailable');
    const writeDaily=next=>locked(lock,()=>{
      const latest=configuration.read(scope.root);
      if(latest.record?.workspace.id!==initial.record.workspace.id||JSON.stringify(configuration.selectedSource(latest.record))!==JSON.stringify(selection))return false;
      const bytes=serialize({...latest.record,source:{...latest.record.source,daily:next}});
      if(Buffer.byteLength(bytes)>262144)throw Error('configuration_limit');
      writeAtomic(file,bytes);
      return true;
    },[10,20,40]);
    const lastSuccess=freshnessView(previous,'unavailable').last_success;
    const attempt={day,status:'attempting',started_at:now.toISOString(),tool_version:tool?.version,last_success:lastSuccess??undefined};
    const started=writeDaily(attempt);
    if(started!==true)return started||{status:'source_conflict'};
    let result;
    try {
      const target=synchronize(scope.checkout,source,observed=>{
        attempt.observed_revision=observed;
        if(writeDaily(attempt)!==true)throw Error('configuration_changed');
      },tool);
      if(!revision(target))throw Error('revision_unobserved');
      result={day,status:'synchronized',started_at:attempt.started_at,completed_at:new Date().toISOString(),revision:target,tool_version:tool?.version};
    } catch(error) {
      result={...attempt,status:error.message==='workspace_git_unavailable'?'tool_unavailable':error.message==='checkout_local_changes'?'local_changes':'failed'};
    }
    const saved=writeDaily(result);
    return saved===true?freshnessView(result,'unavailable'):saved||{status:'source_conflict'};
  });
}
function readKnowledgeResource(operations,locator){
  if(!knowledgeChecks.validLocator(locator))throw Error('unsafe_locator');
  const target=path.resolve(operations,locator);
  if(!inside(operations,target))throw Error('unsafe_locator');
  directory(path.dirname(target));
  const stat=fs.lstatSync(target);
  if(!stat.isFile()||stat.nlink!==1||stat.size>1048576||!pathPolicy.aliasFree(target))throw Error('unsafe_resource');
  return fs.readFileSync(target,'utf8');
}
function verifyKnowledge(scope, event, interactionInputs, expectedInput, session) {
  const meetingRequired=Boolean(session.session_identity);
  const declared = event.knowledge.profiles.map(item=>({id:item.id,revision:item.revision,content_identity:item.content_identity,disposition:item.disposition})).slice(0,16);
  let index;
  try {
    index = read(path.join(scope.operations,knowledgeChecks.INDEX)) ?? knowledgeChecks.emptyIndex();
    if (!knowledgeChecks.validateIndex(index)) return {status:'rejected',code:'knowledge_index_incompatible',items:['knowledge_index'],remedy:knowledgeChecks.remedy('knowledge_index_incompatible'),profiles:declared,pending:[]};
  } catch(error) {
    if(error instanceof SyntaxError)return {status:'rejected',code:'knowledge_index_incompatible',items:['knowledge_index_json'],remedy:knowledgeChecks.remedy('knowledge_index_incompatible'),profiles:declared,pending:[]};
    return {status:'unverified_store_unavailable',profiles:declared,pending:['Store access unavailable; knowledge readiness remains unverified.']};
  }
  const readProfile=locator=>readKnowledgeResource(scope.operations,locator);
  let record;
  try{const extracted=knowledgeChecks.extractRecord(readProfile(event.knowledge.record_ref));if(extracted.error)throw Error('invalid_record');record=extracted.record;}
  catch{return {status:'rejected',code:'knowledge_record_mismatch',items:['record_ref'],details:[{field:'record_ref',rule:'safe operations-relative locator of a readable work item containing exactly one knowledge record',expected:'readable work item',received:event.knowledge.record_ref}],remedy:knowledgeChecks.remedy('knowledge_record_mismatch'),profiles:declared,pending:[]};}
  const result = knowledgeChecks.verifyDeclaration({index,knowledge:event.knowledge,ctx:{level:event.level,facets:event.facets,domains:event.domains},state:event.state,readProfile,record,expectedInput,installation:scope.installation_uid,workItem:event.work_item});
  if(result.status==='verified'&&meetingRequired&&
      (['execution','verification'].includes(event.state)||['validated'].includes(record.plan?.state))){
    const pending=knowledgeChecks.meetingErrors(record,index,readProfile);
    if(pending.length)return {status:'rejected',code:'knowledge_plan_invalid',items:pending,
      remedy:'Reconcile the current Super KP, meeting, full index and assertion evidence for the exact plan.',profiles:declared,pending};
  }
  if(result.status==='verified'){
    if(meetingRequired&&event.state==='planning'){
      const pending=knowledgeChecks.meetingErrors(record,index,readProfile,{requireAssertions:false});
      result.meeting_complete=!pending.length;
      if(pending.length&&result.plan_readiness?.status==='ready')result.plan_readiness={...result.plan_readiness,status:'blocked',
        errors:pending.map(item=>({code:'knowledge_plan_invalid',item}))};
    }
    const missing = interactionInputs.filter(input=>!record.input_coverage.some(item=>item.id===input && item.status==='classified'));
    if(missing.length)return {status:'rejected',code:'knowledge_input_missing',items:missing,
      remedy:'Classify the correlated human input in the work item before relying on its substance.',profiles:declared,pending:[]};
  }
  if(result.status==='verified'){
    const revised=session.subjects?.find(row=>row.subject===event.subject)?.plan_decision;
    if(revised?.outcome==='revise'&&record.plan.version>revised.version){
      try {
        const previous=record.plan_history.find(row=>row.version===revised.version&&row.identity===revised.plan_identity);
        const archived=JSON.parse(readProfile(previous.reference));
        if(archived.work_item!==record.work_item||archived.version!==revised.version||
            knowledgeChecks.workflow.planIdentity(archived)!==revised.plan_identity)throw Error('plan_history');
      } catch {
        return {status:'rejected',code:'knowledge_plan_invalid',items:['plan_history'],
          remedy:'Preserve the previous exact plan and reference it from the revised work item.'};
      }
    }
    result.record_ref=event.knowledge.record_ref;
    result.record_identity=event.knowledge.record_identity;
    result.plan={id:record.plan.id,version:record.plan.version,state:record.plan.state,identity:knowledgeChecks.workflow.planIdentity(record.plan),
      validation_ref:record.plan.validation?.source_ref??null,validation_input:record.plan.validation?.original_ref??null,
      ...(record.plan.meeting&&{meeting_version:record.plan.meeting.reviewed_version??record.plan.version})};
  }
  const located = new Map(index.profiles.map(item=>[item.id,item.locator]));
  result.profiles = declared.map(item=>({...item,...(located.has(item.id)?{locator:located.get(item.id)}:{})}));
  return result;
}
const knowledgeSummary = value => value && typeof value === 'object' && ['verified','unverified_store_unavailable'].includes(value.status) &&
  Array.isArray(value.profiles) && value.profiles.length<=16 && Array.isArray(value.pending) && value.pending.length<=16 &&
  (value.record_ref===undefined||knowledgeChecks.validLocator(value.record_ref)) && (value.record_identity===undefined||/^sha256:[a-f0-9]{64}$/.test(value.record_identity));
function knowledgeObligation(subject,workspace){
  const summary={subject:subject.subject,state:subject.state,work_item:subject.work_item??null,status:'undeclared',profiles:[],pending:[]};
  if(!workspace||!subject.knowledge?.record_ref)return summary;
  const readOwned=locator=>readKnowledgeResource(workspace.operations,locator);
  try{
    const document=readOwned(subject.knowledge.record_ref);
    if(/^\s*\{/.test(document)&&['closed','cancelled'].includes(JSON.parse(document).state))return null;
    const extracted=knowledgeChecks.extractRecord(document);if(extracted.error)throw Error('record_unavailable');
    const record=extracted.record,index=JSON.parse(readOwned(knowledgeChecks.INDEX));
    if(!knowledgeChecks.validateIndex(index))throw Error('index_unavailable');
    const errors=knowledgeChecks.validateRecord(record,index,'planning',readOwned);
    return {...summary,status:errors.length?'record_invalid':'current_record',record_ref:subject.knowledge.record_ref,
      record_identity:knowledgeChecks.identity(knowledgeChecks.canonical(record)),
      profiles:(record.profiles??[]).slice(0,16).map(p=>({id:p.id,revision:p.revision,content_identity:p.content_identity,publication:index.profiles.find(e=>e.id===p.id&&e.revision===p.revision)?.publication??'unverified',provenance:index.profiles.find(e=>e.id===p.id)?.provenance?.kind??'unknown'})),
      scoped_entries:record.plan?.scoped_entries??[],draft_profiles:record.plan?.draft_profiles??[],schema_ref:record.schema_ref,
      plan:record.plan?{id:record.plan.id,version:record.plan.version,state:record.plan.state,identity:knowledgeChecks.workflow.planIdentity(record.plan)}:null,
      continuation:record.plan?.state==='validated'?{execution:'A first record of a later turn may enter execution directly only when the referenced record has this work item, this installation_uid, the declared record identity and a valid validated plan; current input, version and authority remain required. A failed condition is named in diagnostic.current.continuation.',verification:'Direct verification additionally requires canonical work in in_progress, executed or verification and no planned step disposition; no fictitious replay.'}:null,
      candidate_concepts:(record.plan?.candidate_concepts??[]).filter(c=>!record.incorporations?.some(i=>i.concept_id===c.id&&i.plan_identity===knowledgeChecks.workflow.planIdentity(record.plan))).map(c=>c.id),publications:record.publications??[],
      pending:errors.slice(0,16).map(e=>({code:e.code,item:e.item})),open_gaps:(record.gaps??[]).filter(g=>g.status==='open').map(g=>g.id).slice(0,16)};
  }catch{return {...summary,status:'unverified_store_unavailable',record_ref:subject.knowledge.record_ref,pending:['Resolve current canonical work-item knowledge before dependent work.']};}
}
function pendingEndPath(location,key) {
  const folder=sessionFolder(location,key);
  if(!folder)return;
  const interruption=path.join(folder,'pending-interruption.json');
  if(fs.existsSync(interruption))return interruption;
  const definitive=path.join(folder,'pending-end-final.json');
  return fs.existsSync(definitive)?definitive:path.join(folder,'pending-end.json');
}
function pendingSessionEnd(location,key) {
  const folder=sessionFolder(location,key);
  return folder&&path.join(folder,'pending-session-end.json');
}
function pendingStop(location,key) {
  return fs.existsSync(pendingEndPath(location,key))||fs.existsSync(pendingSessionEnd(location,key));
}
function sessionWriter(state,registration) {
  return Boolean(state&&state.format===1&&state.session_contract===interfaceVersion&&
    state.installation_uid===registration.installation_uid&&state.layout_writer===registration.installation_uid);
}
function terminalBinding(state,chat) {
  return {session:chat,contract:state.session_contract,installation:state.installation_uid,writer:state.layout_writer??null};
}
function terminalAttribution(observation,state,chat) {
  if(!observation)return 'unverified';
  const expected=terminalBinding(state,chat),binding=observation.binding;
  if(!fields(binding,Object.keys(expected)))return 'unverified';
  return Object.entries(expected).every(([key,value])=>binding[key]===value)?'current':'superseded';
}
function stoppedTurn(state,location,key){
  return Boolean(state?.session_ended||state?.turn_state?.continuation_permitted===false||
    ['closed','interrupted'].includes(state?.turn_state?.state)||key&&pendingStop(location,key));
}
function endedTurn(turn,origin,responseDelivery,terminal,event_order) {
  const final=terminal?.finality==='definitive';
  return {turn,state:origin==='user'||terminal?.finality==='preliminary'||origin==='unknown'&&!final?'interrupted':'closed',origin,
    response_delivery:responseDelivery??'unknown',continuation_permitted:false,...(terminal&&{terminal}),...(event_order&&{event_order})};
}
function mergeTurnEnd(turn,...evidence) {
  const observations=evidence.filter(item=>item?.origin);
  const selected=observations.find(item=>item.terminal?.finality==='definitive')??
    observations.find(item=>!item.terminal&&item.origin!=='unknown')??observations.find(item=>item.terminal);
  const origin=stopOrigins.find(candidate=>observations.some(item=>item.origin===candidate))??'unknown';
  const end=endedTurn(turn,origin,observations.some(item=>item.response_delivery==='observed')?'observed':undefined,
    selected?.terminal,selected?.event_order);
  const checks=evidence.filter(item=>item?.stop_check).map(item=>item.stop_check);
  const check=checks.find(item=>item.finality==='definitive')??checks.at(-1);
  const interruption=evidence.find(item=>item?.interruption)?.interruption;
  if(interruption)end.interruption=interruption;
  if(check){
    end.stop_check=check.finality==='preliminary'&&(origin==='user'||selected?.terminal?.finality==='definitive')?
      {...check,disposition:'superseded'}:check;
    if(check.finality==='definitive'&&origin!=='user')end.state='closed';
  }
  return end;
}
function stopCheckState(file,state,event,scope,registration,location,key){
  const stop=event.stop_check,previous=state.turn_state.stop_check;
  const diagnostic=reason=>({...state,diagnostic:{code:'stop_check_unverified',reason,
    remedy:'Reconcile the current assertion evidence, stop capability and exact dispatch before dependent continuation.'}});
  const project=next=>{
    if(!annotateTurnEnd(file,event.chat,next.turn_state))throw Error('terminal_checkpoint_unverified');
  };
  const claim=prepared=>{
    project(prepared);
    if(pendingStop(location,key))return diagnostic('attempt_stopped');
    const turn_state={...prepared.turn_state,stop_check:{...prepared.turn_state.stop_check,disposition:'emission_unconfirmed'}};
    const updated=saveSession(file,{...prepared,turn_state});
    project(updated);
    const verified=readSession(file,false);
    if(verified?.turn_state?.stop_check?.first!==stop.dispatch_ref||pendingStop(location,key))
      return diagnostic('commit_or_stop_unverified');
    return {...updated,response_event:'assertions_check'};
  };
  if(state.turn_state.state==='interrupted'||state.session_ended||pendingStop(location,key))return diagnostic('attempt_stopped');
  const pointer=state.current_turn;
  if(pointer?.turn!==state.sequence||pointer.revision!==state.version||
      terminalTurn(event,state)!==state.sequence||event.turn_ref!==state.turn_ref||
      stop.input_ref!==state.current_input_ref||!orderedBefore(state.input_order,event.event_order))
    return diagnostic('attempt_or_revision_unverified');
  const view=readTurn(file,state.sequence);
  if(view?.session!==event.chat||view.response_id!==pointer.target||view.writer!==state.layout_writer||
      view.context?.current?.turn!==state.sequence||
      (view.context.current.revision??view.context.current.version)!==state.version)
    return diagnostic('turn_projection_unverified');
  const hold=reason=>{
    if(state.turn_state.state==='active'&&!previous&&state.turn_state.stop_check_hold!==reason){
      state=saveSession(file,{...state,turn_state:{...state.turn_state,stop_check_hold:reason}});
      project(state);
    }
    return diagnostic(reason);
  };
  if(!registration.assertions_check)return hold('continuation_unavailable');
  if(previous&&(stop.dispatch_ref===previous.first||stop.dispatch_ref===previous.second)){
    const order=stop.dispatch_ref===previous.first?previous.first_order:previous.second_order;
    if(JSON.stringify(order)!==JSON.stringify(event.event_order))return diagnostic('dispatch_conflict');
    if(previous.disposition==='prepared'){
      if(stop.continued_from!==undefined||previous.revision!==state.input_version||previous.prepared_version!==state.version)
        return diagnostic('prepared_disposition_stale');
      return claim(state);
    }
    project(state);
    return state;
  }
  if(state.turn_state.state!=='active')return diagnostic('attempt_closed');
  if(previous){
    if(previous.finality!=='preliminary'||previous.disposition!=='emission_unconfirmed'||
        previous.revision!==state.input_version||stop.continued_from!==previous.first||
        !orderedBefore(previous.first_order,event.event_order))return diagnostic('continuation_correlation_unverified');
    const turn_state={...state.turn_state,state:'closed',origin:'model',continuation_permitted:false,
      stop_check:{...previous,finality:'definitive',disposition:'released',
        acceptance:'observed_by_correlated_continuation',second:stop.dispatch_ref,second_order:event.event_order}};
    const updated=saveSession(file,{...state,turn_state});
    project(updated);
    return {...updated,...g1ClosureDiagnostic(state,scope)};
  }
  if(stop.continued_from!==undefined)return diagnostic('first_dispatch_unverified');
  const subjects=state.subjects.filter(subject=>subjectCurrent(state,subject));
  if(!subjects.length){
    const assessment=state.input_assessment;
    const cancelled=assessment?.input===state.current_input_ref&&assessment.acts.length>0&&
      !assessment.unchanged.length&&assessment.acts.every(ref=>state.receipts.some(({receipt})=>
        (receipt.act_ref??receipt.request_id)===ref&&receipt.input===state.current_input_ref&&
        receipt.request_disposition==='cancelled'));
    if(!cancelled)return hold('assertion_applicability_unverified');
    const {stop_check_hold,...active}=state.turn_state;
    const turn_state={...active,state:'closed',origin:'model',continuation_permitted:false,
      stop_check:{finality:'definitive',disposition:'not_applicable',revision:state.input_version,
        second:stop.dispatch_ref,second_order:event.event_order}};
    const updated=saveSession(file,{...state,turn_state});
    project(updated);
    return updated;
  }
  const missing=subjects.some(subject=>{
    const review=state.assertion_reviews?.find(item=>item.subject===subject.subject);
    if(!review||review.input!==state.current_input_ref||review.scope_identity!==assertionScope(subject)||
        !review.definitions?.length)return true;
    try {return resolveAssertionPlan(scope,subject).plan!==review.plan;}
    catch {return true;}
  });
  if(missing)return hold('current_assertions_unverified');
  if(capacityExhausted(state)||state.continuity_obligations?.some(entry=>!continuityClosed(entry))||
      registration.lifecycle!=='active')return hold('continuation_prerequisite_unverified');
  const {stop_check_hold,...active}=state.turn_state;
  const turn_state={...active,stop_check:{finality:'preliminary',disposition:'prepared',
    revision:state.input_version,prepared_version:state.version,first:stop.dispatch_ref,first_order:event.event_order}};
  return claim(saveSession(file,{...state,turn_state}));
}
function hasPendingTurnAssertions(state,view,scope){
  const projected=view.assertion_reviews??view.context.assertion_reviews;
  if(!Array.isArray(projected))return false;
  return state.assertion_reviews?.some(review=>{
    if(review.turn!==state.sequence||review.input!==state.current_input_ref||!review.definitions?.length)return false;
    const subject=state.subjects.find(item=>item.subject===review.subject);
    if(!subjectCurrent(state,subject)||review.scope_identity!==assertionScope(subject))return false;
    const projection=projected.find(item=>item?.subject===review.subject&&item.turn===review.turn&&item.input===review.input&&
        item.identity===review.identity&&Array.isArray(item.assertions)&&item.assertions.length===review.definitions.length&&
        review.definitions.every((definition,index)=>definition.id===item.assertions[index]));
    if(!projection)return false;
    if(projection.outcome==='eligible_to_propose_completion'&&review.outcome===projection.outcome&&
        (review.evaluated_request_revision??review.evaluated_version)===(subject.request_revision??state.version)&&
        review.evaluations?.every(item=>!item.resources||exactResources(scope,item.resources)))return false;
    try {return resolveAssertionPlan(scope,subject).plan===review.plan;}
    catch {return false;}
  })??false;
}
function checkpointTurnResponse(file,state,event,scope,location,key){
  if(stoppedTurn(state,location,key))return {};
  const diagnostic=reason=>({result:{...state,diagnostic:{code:'stop_check_unverified',reason}}});
  const pointer=state.current_turn;
  if(pointer?.turn!==state.sequence||pointer.revision!==state.version||
      terminalTurn(event,state)!==state.sequence||event.turn_ref!==state.turn_ref)
    return diagnostic('attempt_or_revision_unverified');
  const view=readTurn(file,state.sequence);
  if(view?.session!==event.chat||view.response_id!==pointer.target||view.writer!==state.layout_writer||
      view.context?.current?.turn!==state.sequence||
      (view.context.current.revision??view.context.current.version)!==state.version)
    return diagnostic('turn_projection_unverified');
  const checkpoint=view.termination?.stop_check;
  if(JSON.stringify(checkpoint)!==JSON.stringify(state.turn_state.stop_check))
    return diagnostic('turn_projection_unverified');
  if(view.termination?.terminal?.finality!==undefined)return {};
  if(checkpoint?.finality!==undefined){
    if(checkpoint.finality==='preliminary'&&checkpoint.basis==='turn_checkpoint'&&checkpoint.revision===state.input_version)
      return {release:{...checkpoint,finality:'definitive',disposition:'released'}};
    return {};
  }
  if(!hasPendingTurnAssertions(state,view,scope))return {};

  const {stop_check_hold,...active}=state.turn_state;
  const turn_state={...active,stop_check:{basis:'turn_checkpoint',revision:state.input_version,
    finality:'preliminary',disposition:'emission_unconfirmed'}};
  const updated=saveSession(file,{...state,turn_state});
  if(!annotateTurnEnd(file,event.chat,turn_state))throw Error('terminal_checkpoint_unverified');
  const result=pendingStop(location,key)?updated:{...updated,response_event:'assertions_check'};
  return {result};
}
function annotateTurnEnd(sessionFile,chat,ended) {
  const target=turnPath(sessionFile,ended.turn);
  if(!fs.existsSync(target))return false;
  pathPolicy.inspect(target,'turn','file');
  const view=read(target,acquisition.bounds.extent);
  if(view.session!==chat||view.context?.current?.turn!==ended.turn)throw Error('session_locator_conflict');
  const observed=view.termination;
  if(ended.interruption&&(view.input_order&&!orderedBefore(view.input_order,ended.interruption.order)||
      observed?.interruption&&JSON.stringify(observed.interruption)!==JSON.stringify(ended.interruption)))return false;
  if(ended.terminal?.finality==='definitive'&&(view.input_order&&!orderedBefore(view.input_order,ended.event_order)||
    observed?.terminal?.finality==='definitive'&&JSON.stringify(observed.event_order)!==JSON.stringify(ended.event_order)))return false;
  ended=ended.state==='active'&&(ended.stop_check||ended.stop_check_hold)?ended:mergeTurnEnd(ended.turn,observed,ended);
  const termination=view.context.brief&&ended.state!=='active'?{...ended,brief:{text:
    (ended.state==='interrupted'?'The turn was interrupted. ':'The turn was closed. ')+
    'Wait for a new request. When new input arrives, read the new turn brief and classify the request before resuming work.'}}:ended;
  if(JSON.stringify(observed)!==JSON.stringify(termination)){
    const bytes=formattedState({...view,termination});
    writeAtomic(target,bytes);
    if(fs.readFileSync(target,'utf8')!==bytes)throw Error('unsafe_state');
  }
  return ended;
}
function terminalTurn(event,state){
  const mapped=event.turn_ref===undefined?undefined:state.native_turn_bindings?.find(entry=>entry.ref===event.turn_ref);
  if(event.turn!==undefined)return event.turn_ref!==undefined&&mapped?.turn!==event.turn?undefined:event.turn;
  return mapped?.turn??undefined;
}
function pendingClosure(location,key,turn,state,chat) {
  if (!pendingStop(location,key)||!turn) return;
  try {
    const file=pendingEndPath(location,key),stat=fs.lstatSync(file);
    if (stat.isFile()&&stat.nlink===1&&stat.size<=1024&&pathPolicy.aliasFree(file)) {
      const evidence=JSON.parse(fs.readFileSync(file,'utf8'));
      if (terminalAttribution(evidence,state,chat)==='current'&&evidence.turn===turn&&stopOrigins.includes(evidence.origin))
        return mergeTurnEnd(turn,evidence);
    }
  } catch { /* A partial or unreadable marker still blocks continuation. */ }
  return endedTurn(turn,'unknown');
}
function turnPath(file,turn){
  if(!Number.isSafeInteger(turn)||turn<1)throw Error('invalid_turn_reference');
  return path.join(path.dirname(file),'R'+turn+'.json');
}
function readTurn(file,turn){
  const target=turnPath(file,turn);
  if(!fs.existsSync(target))return undefined;
  pathPolicy.inspect(target,'turn','file');
  return read(target,acquisition.bounds.extent);
}
function retainTurn(previous,entries=[]){
  const {revisions=[],retained_responses,assertion_history,assertion_reviews,submission_replay,prompts_list,durable_transcript,
    opening_context,session_state,diagnostics=[],...record}=previous;
  return {revisions:[...revisions,...(record.response_id||record.type==='oop_request_checkpoint'?[record]:[])],
    ...(retained_responses&&{retained_responses}),
    ...(session_state&&{session_state}),
    ...(assertion_history&&{assertion_history}),...(submission_replay&&{submission_replay}),
    ...(prompts_list&&{prompts_list}),
    ...(durable_transcript===true&&{durable_transcript}),
    ...(opening_context&&{opening_context}),...(assertion_reviews&&{assertion_reviews}),
    diagnostics:[...diagnostics,...entries]};
}
function turnWriteJournal(file){
  return path.join(path.dirname(file),'.turn-write.json');
}
function reconcileTurnWrite(file,state,chat){
  const journal=turnWriteJournal(file);
  if(!fs.existsSync(journal))return;
  const backup=journal+'.backup';
  const entry=read(journal);
  const fail=reason=>{throw sessionFailure('turn_checkpoint_unavailable',{reason});};
  if(!entry||terminalAttribution(entry,state,chat)!=='current'||!Number.isSafeInteger(entry.turn)||
      !Number.isSafeInteger(entry.revision)||!Number.isSafeInteger(entry.previous_revision)||
      entry.turn<1||entry.turn>state.sequence+1||!/^[a-f0-9-]{36}$/.test(entry.candidate))
    fail('turn_write_journal_unverified');
  const target=turnPath(file,entry.turn);
  const view=read(target,acquisition.bounds.extent);
  if(state.current_turn?.revision===entry.revision&&state.sequence===entry.turn&&state.version===entry.revision){
    if(view?.write_token!==entry.candidate||view.session!==chat)fail('committed_view_unverified');
  }else if(state.version===entry.previous_revision){
    if(view?.write_token===entry.candidate&&view.session===chat){
      if(entry.before===null)fs.unlinkSync(target);
      else{
        const previous=read(backup,acquisition.bounds.extent);
        if(previous?.session!==chat||previous.context?.current?.turn!==entry.turn||
            previous.context.current.version!==entry.previous_revision)fail('rollback_view_unverified');
        writeAtomic(target,formattedState(previous));
      }
    }else if((view?.write_token??null)!==entry.before)fail('turn_write_conflict');
  }else fail('turn_write_pointer_conflict');
  fs.unlinkSync(journal);
  fs.rmSync(backup,{force:true});
}
function commitTurn(file,state,chat,promptText,durableTranscript,cause){
  const target=turnPath(file,state.sequence),locator=path.basename(target);
  const journal=turnWriteJournal(file);
  try {
    directory(path.dirname(journal),true);
    let before=null,existing;
    if(fs.existsSync(target)){
      if(state.current_turn?.turn!==state.sequence)throw Error('turn_write_conflict');
      pathPolicy.inspect(target,'turn','file');
      existing=read(target,acquisition.bounds.extent);
      if(existing.session!==chat||existing.context?.current?.turn!==state.sequence)throw Error('session_locator_conflict');
      before=fs.readFileSync(target,'utf8');
    }
    const current={turn:state.sequence,version:state.version,state:state.state};
    const write_token=randomUUID();
    const prompts=!requestStore(file)&&typeof promptText==='string'?
      [...(existing?.prompts_list??[]),{text:promptText,received_at:new Date(Date.now()).toISOString()}]:undefined;
    const view={format:1,type:requestStore(file)?'oop_request_checkpoint':'oop_turn_checkpoint',session:chat,writer:state.layout_writer,turn:state.sequence,revision:state.version,write_token,context:{current},
      ...(requestStore(file)&&cause&&{event:cause.event,reason:{...cause,state:current.state}}),
      ...(existing&&retainTurn(existing)),
      ...(prompts&&{prompts_list:prompts}),
      ...(durableTranscript===true&&{durable_transcript:true}),
      ...(state.sequence===1&&state.opening_context&&{opening_context:state.opening_context}),
      ...(state.input_order&&{input_order:state.input_order}),
      ...((state.turn_state?.stop_check||state.turn_state?.stop_check_hold||
        requestStore(file)&&state.turn_state?.state!=='active')&&{termination:state.turn_state}),status:'pending_delivery'};
    if(requestStore(file)){
      const maximum=latestRequest(file);
      if(existing?maximum!==state.sequence:maximum+1!==state.sequence)throw Error('request_locator_conflict');
      state.current_turn={turn:state.sequence,revision:state.version,locator,pending:true};
      writeAtomic(target,formattedState({...view,session_state:compactState(state)}));
      closeReplacedRequest(file,state,false);
      return;
    }
    const bytes=formattedState(view);
    if(fs.existsSync(journal))throw Error('turn_write_journal_exists');
    const backup=journal+'.backup';
    if(before!==null)writeAtomic(backup,before,0o600);
    const entry={binding:terminalBinding(state,chat),turn:state.sequence,revision:state.version,
      previous_revision:state.version-1,before:before===null?null:existing.write_token,candidate:write_token};
    writeAtomic(journal,serialize(entry),0o600);
    writeAtomic(target,bytes);
    if(fs.readFileSync(target,'utf8')!==bytes)throw Error('unsafe_state');
    state.current_turn={turn:state.sequence,revision:state.version,locator,pending:true};
    if(state.sequence===1&&state.opening_context)delete state.opening_context;
    saveSession(file,state);
    fs.unlinkSync(journal);
    fs.rmSync(backup,{force:true});
  }catch(error){throw sessionFailure('turn_checkpoint_unavailable',{reason:error.code??error.message});}
}
function initialSession(chat,registration,now,nativeRef){
  return {sequence:0,version:0,state:'intake',history:[],subjects:[],receipts:[],format:1,
    session_identity:chat,session_contract:interfaceVersion,installation_uid:registration.installation_uid,
    layout_writer:registration.installation_uid,opening:{at:now.toISOString(),basis:'controller_clock'},
    conversation_binding:{native_ref:nativeRef}};
}
function handoffFilename(name,extension) {
  return typeof name==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,159}\.(?:json|md)$/.test(name)&&name.endsWith(extension)&&
    !reservedKeys.test(name.slice(0,-extension.length).toLowerCase());
}
function conversation(scope, event, routing, native, registration, validateReceipt, now, sourceIdentity) {
  if (!id(event.chat)) return {state:'intake',history:[],status:'chat_unavailable'};
  const targetLocation = path.join(scope.owned,'sessions');
  if(['snapshot','continuity','handoff'].includes(event.event)&&!fs.existsSync(targetLocation))return {state:'intake',history:[],status:'chat_unavailable'};
  if(event.event==='finalize'&&!fs.existsSync(targetLocation))
    return {state:'intake',history:[],status:'finalization_blocked',finalization:{decision:'block',reason:'request_unavailable'}};
  const location = directory(targetLocation,!['snapshot','continuity','handoff'].includes(event.event));
  const key=sessionKey(event.chat);
  const observeOnly=['snapshot','operation_entry','operation_completion'].includes(event.event)||
    event.event==='assertions'&&event.phase==='history';
  const observe = (readOnly=false)=>{
    if((['session_open','prompt',...stopEvents].includes(event.event)||event.resumption)&&!native)
      return {state:'intake',status:'invalid_event'};
    const observed=registration.session_event;
    const unverified=reason=>({state:'intake',status:'session_binding_required',diagnostic:{code:'session_binding_required',reason,
      remedy:'Verify the registered session and the adapter mapping before relying on its state.'}});
    if(observed?.identityConflict)return unverified(observed.status);
    const nativeRef=observed?.native;
    let file=sessionStateFile(location,key,false,now);
    let stored=readSession(file,!readOnly,state=>sessionWriter(state,registration)&&state.session_identity===event.chat);
    if(event.event==='finalize'&&!stored)
      return {state:'intake',status:'finalization_blocked',finalization:{decision:'block',reason:'request_unavailable'}};
    if(event.event==='replace_request'&&!stored)return {state:'intake',status:'chat_unavailable'};
    if(stored&&(!sessionWriter(stored,registration)||stored.session_identity!==event.chat))
      return unverified('session_writer_unverified');
    if(native&&nativeRef&&stored?.conversation_binding?.native_ref&&stored.conversation_binding.native_ref!==nativeRef)
      return unverified('conversation_mapping_conflict');
    if(readOnly&&(!stored||fs.existsSync(turnWriteJournal(file))))
      throw Error('session_read_requires_lock');
    if(stored&&!readOnly)reconcileTurnWrite(file,stored,event.chat);
    if(stored&&requestStore(file))closeReplacedRequest(file,stored,readOnly);
    const opens=!readOnly&&native&&!stored;
    if(opens)file=sessionStateFile(location,key,true,now);
    if(!stored&&!opens)return {state:'intake',history:[],status:'chat_unavailable'};
    const pending=pendingEndPath(location,key);
    let prior=stored??initialSession(event.chat,registration,now,nativeRef??event.chat);
    if(prior.continuity_obligations?.some(entry=>entry.reason==='exchange'&&!entry.decision&&!continuityClosed(entry))){
      prior={...prior,continuity_obligations:prior.continuity_obligations.map(entry=>
        entry.reason==='exchange'&&!entry.decision&&!continuityClosed(entry)?
          {...entry,retired:{reason:'periodic_trigger_removed',at:now.toISOString()}}:entry)};
      if(stored&&!readOnly)saveSession(file,prior);
    }
    if(opens&&!requestStore(file))saveSession(file,prior);
    if(prior.session_identity!==undefined&&prior.session_identity!==event.chat)throw Error('session_locator_conflict');
    const endMarker=pendingSessionEnd(location,key);
    if(stored&&!readOnly)for(const marker of [pending,endMarker])if(fs.existsSync(marker)){
      if(terminalAttribution(read(marker),prior,event.chat)==='superseded')fs.unlinkSync(marker);
    }
    if(stored&&!readOnly&&(event.event==='session_end'||fs.existsSync(endMarker)||prior.session_ended&&fs.existsSync(pending))){
      const evidence=read(endMarker);
      const queued=terminalAttribution(evidence,prior,event.chat)==='current'?evidence.end_ref:undefined;
      const observed=queued&&!prior.session_ends?.includes(queued)?queued:
        event.event==='session_end'?event.end_ref:queued??(prior.session_ended?prior.session_end?.ref:undefined);
      if(!id(observed))return {...prior,status:'turn_interrupted'};
      const stop=read(pending);
      const attributed=terminalAttribution(stop,prior,event.chat)==='current'&&stopOrigins.includes(stop?.origin)&&
        (stop.turn===undefined||Number.isSafeInteger(stop.turn)&&stop.turn>0&&stop.turn<=prior.sequence);
      const currentStop=attributed&&(stop.turn===prior.sequence?stop:
        stop.turn===undefined&&prior.sequence?endedTurn(prior.sequence,'unknown'):undefined);
      if(prior.session_end?.ref!==observed&&!prior.session_ended&&!prior.session_ends?.includes(observed)){
        const check=prior.turn_state?.stop_check;
        const sealed=check?.finality==='preliminary'?
          {...prior.turn_state,stop_check:{...check,disposition:'superseded'}}:prior.turn_state;
        const turn_state=prior.sequence?mergeTurnEnd(prior.sequence,sealed,currentStop):undefined;
        const ends=prior.session_ends??[];
        prior={...prior,session_ended:true,session_end:{ref:observed},session_ends:[...ends,observed].slice(-32),turn_state};
        saveSession(file,prior);
      }else if(prior.session_ended){
        const turn_state=currentStop?mergeTurnEnd(prior.sequence,prior.turn_state,currentStop):prior.turn_state;
        const ends=prior.session_ends??[];
        const observedEnds=[observed,...(event.event==='session_end'?[event.end_ref]:[])].filter(ref=>!ends.includes(ref));
        if(observedEnds.length||JSON.stringify(turn_state)!==JSON.stringify(prior.turn_state)){
          prior={...prior,turn_state,session_ends:[...new Set([...ends,...observedEnds])].slice(-32)};
          saveSession(file,prior);
        }
      }
      const closed=prior.session_ended&&prior.turn_state&&annotateTurnEnd(file,event.chat,prior.turn_state);
      if(attributed){
        const represented=stop.turn!==undefined&&stop.turn<prior.sequence?
          annotateTurnEnd(file,event.chat,mergeTurnEnd(stop.turn,stop)):closed||!prior.sequence&&prior.session_ended;
        if(represented)fs.unlinkSync(pending);
      }
      if(queued&&prior.session_ends?.includes(queued))fs.unlinkSync(endMarker);
      if(event.event==='session_end')return prior;
    }
    if(event.event==='session_end')return prior;
    if(event.resumption){
      const exact=prior.session_end?.ref===event.resumption.end_ref;
      const replay=!prior.session_ended&&exact&&prior.session_end.resumption===event.resumption.observation_ref;
      if(replay)return prior;
      if(!exact||!prior.session_ended||pendingStop(location,key))
        return {...prior,status:'turn_interrupted'};
      // The durable terminal state remains the obligation to project the end
      // even when the direct terminal event never left a contention marker.
      const closure=prior.turn_state;
      const observed=closure&&closure.state!=='active'&&annotateTurnEnd(file,event.chat,closure);
      if(prior.sequence&&!observed)
        return {...prior,status:'turn_checkpoint_unavailable'};
      prior={...prior,...(observed&&{turn_state:observed}),session_ended:false,
        session_end:{...prior.session_end,resumption:event.resumption.observation_ref,resumed_turn:prior.sequence}};
      rememberNotices(prior,prior,event,registration);
      saveSession(file,prior);
    }else if(prior.session_ended&&!['snapshot','operation_completion','turn_stop','turn_interrupted'].includes(event.event))return {...prior,status:'turn_interrupted'};
    if(opens&&['session_open','prompt'].includes(event.event)){
      rememberNotices(prior,prior,{...event,event:'session_open'},registration);
      if(!requestStore(file))saveSession(file,prior);
    }
    if (!Number.isSafeInteger(prior.sequence) || !Number.isSafeInteger(prior.version) ||
        prior.sequence < 0 || prior.version < prior.sequence || !Object.hasOwn(states,prior.state) ||
        !Array.isArray(prior.history) || prior.history.length > 16) throw Error('invalid_chat_state');
    if(!readOnly&&stored){
      const folder=sessionFolder(location,key);
      if(fs.existsSync(folder))for(const entry of fs.readdirSync(directory(folder)).filter(name=>/^late-end-[1-9][0-9]*(?:-final)?\.json$/.test(name)).slice(0,8)){
        const marker=path.join(folder,entry),evidence=read(marker);
        const turn=Number(/^late-end-(\d+)/.exec(entry)[1]);
        const attribution=terminalAttribution(evidence,prior,event.chat);
        if(attribution==='superseded'){fs.unlinkSync(marker);continue;}
        if(attribution==='current'&&turn<prior.sequence&&evidence?.turn===turn&&stopOrigins.includes(evidence.origin)&&
            annotateTurnEnd(file,event.chat,mergeTurnEnd(turn,evidence)))fs.unlinkSync(marker);
      }
    }
    if (prior.turn_state !== undefined && (!Number.isSafeInteger(prior.turn_state?.turn) || prior.turn_state.turn < 1 || prior.turn_state.turn > prior.sequence ||
        !turnStates.includes(prior.turn_state.state) || (prior.turn_state.origin !== undefined && !stopOrigins.includes(prior.turn_state.origin)))) throw Error('invalid_chat_state');
    const facets = value => {
      if (!Array.isArray(value) || value.length>8 || value.some(item=>!routing.includes(item))) throw Error('unresolved_retained_facets');
      return value;
    };
    prior.history = prior.history.map(entry=>{
      if (!Number.isSafeInteger(entry?.turn) || entry.turn < 1 || entry.turn > prior.sequence ||
          !Object.hasOwn(states,entry.state)) throw Error('invalid_history');
      return {turn:entry.turn,state:entry.state,...(id(entry.subject)?{subject:entry.subject}:{}),...(/^G[0-4]$/.test(entry.level) ?
        {level:entry.level,related_ticket:entry.related_ticket===true,facets:facets(entry.facets),
          ...(relations.includes(entry.relation)?{relation:entry.relation}:{})}: {})};
    });
    if (!Array.isArray(prior.subjects) || prior.subjects.length>16 || !Array.isArray(prior.receipts) || prior.receipts.length>32) throw Error('incompatible_chat_state');
    const interactions = prior.interactions ?? [];
    if (!Array.isArray(interactions) || interactions.length>interactionLimit || interactions.some(entry=>!entry || !id(entry.subject) ||
      !interactionStatuses.includes(entry.status) || entry.question_turn>prior.sequence ||
      !validInteraction({question:entry.question,question_turn:entry.question_turn,status:'pending',channel:entry.channel,
        expires_at:entry.expires_at,...(entry.controls?{controls:entry.controls}:{})}) ||
      (entry.status!=='pending' && (!Number.isSafeInteger(entry.resolved_turn) || entry.resolved_turn<entry.question_turn ||
        entry.resolved_turn>prior.sequence || (['answered','declined'].includes(entry.status) && !id(entry.input_ref)))))) throw Error('invalid_chat_state');
    for (const subject of prior.subjects) {
      if (!id(subject.subject) || !Object.hasOwn(states,subject.state) || !Number.isSafeInteger(subject.turn) ||
          subject.turn<1 || subject.turn>prior.sequence || !/^G[0-4]$/.test(subject.level) || typeof subject.related_ticket!=='boolean' ||
          !relations.includes(subject.relation) || (subject.work_item!==undefined && !id(subject.work_item)) ||
          (subject.knowledge!==undefined && !knowledgeSummary(subject.knowledge))) throw Error('invalid_subject_state');
      facets(subject.facets);
    }
    for (const entry of prior.receipts) if (!id(entry.request_id) || !/^[a-f0-9]{64}$/.test(entry.fingerprint) ||
        entry.receipt?.disposition!=='accepted' || !id(entry.receipt.subject) || entry.receipt.turn>prior.sequence ||
        !Number.isSafeInteger(entry.receipt.version) || entry.receipt.version>prior.version) throw Error('invalid_receipt_state');
    if(['continuity','handoff'].includes(event.event)){
      const reject=reason=>({...prior,status:'handoff_blocked',diagnostic:{code:'handoff_blocked',reason}});
      if(native||!requestStore(file)||stoppedTurn(prior,location,key))return reject('request_inactive');
      if(event.request!==prior.sequence||event.expected_version!==prior.version)return reject('request_revision_unverified');
      if(event.event==='continuity'){
        const evidence=event.delivery;
        if(evidence?.phase==='prepared'){
          if(!handoffFilename(evidence.artifact,'.md'))return reject('handoff_evidence_invalid');
          try{
            const artifact=path.join(directory(path.join(scope.owned,'handoffs'),false),evidence.artifact);
            pathPolicy.inspect(artifact,'handoff_artifact','file');
            const pack=handoffPackage(),{manifest}=pack.verify(pack.checkedText(pack.readFile(artifact)));
            const prepared=prior.continuity_obligations?.find(entry=>entry.id===evidence.obligation)?.prepared;
            if(manifest.transfer.id!==evidence.obligation||manifest.source.chat!==event.chat||
                manifest.source.installation_uid!==registration.installation_uid||manifest.source.workspace_path!==scope.root||
                manifest.source.source_identity!==sourceIdentity||manifest.source.request!==event.request||
                !prepared&&manifest.source.revision!==event.expected_version||
                manifest.source.input_ref!==evidence.request_ref||manifest.review_ref!==evidence.review_ref)
              return reject('handoff_evidence_invalid');
          }catch{return reject('handoff_evidence_invalid');}
        }
        const updated=event.transfer?observeTransfer(prior,event.transfer,registration,event.chat):
          event.budget?observeBudget(prior,event,registration):observeDelivery(prior,event.delivery,prior.sequence);
        if(!updated)return reject('continuity_receipt_unverified');
        if(updated!==prior){
          if(prior.version===Number.MAX_SAFE_INTEGER)return reject('revision_capacity_reached');
          updated.version=prior.version+1;
          commitTurn(file,updated,event.chat,undefined,undefined,{event:'continuity',phase:event.transfer?'decision':event.delivery?.phase??'observed'});
        }
        return {...updated,status:'available'};
      }
      const obligation=prior.continuity_obligations?.find(entry=>entry.id===event.obligation);
      if(!obligation||!['reserve','explicit_request'].includes(obligation.reason)||obligation.superseded_by||obligation.delivered||
          obligation.decision?.choice!=='handoff'||obligation.turn!==prior.sequence||!exactIdentity(obligation.trigger_input_identity)||
          obligation.reason==='reserve'&&!obligation.warning)return reject('authorized_transfer_unverified');
      if(!registration.product_identity)return reject('source_runtime_identity_unavailable');
      try{
        const folder=directory(path.join(scope.owned,'handoffs'),false);
        const transcript=path.join(folder,event.transcript);
        pathPolicy.inspect(transcript,'handoff_transcript','file');
        const pack=handoffPackage();
        const exported=JSON.parse(pack.checkedText(pack.readFile(transcript,pack.MAX_BYTES)));
        if(prior.sequence>pack.MAX_FILES)return reject('archive_capacity');
        // The history lock holds the numbered set and all controller writes stable.
        const names=fs.readdirSync(path.dirname(file)).filter(name=>/^R[1-9]\d*\.json$/.test(name));
        if(names.length!==prior.sequence)return reject('request_history_incomplete');
        const entries=[];
        let remaining=pack.MAX_BYTES;
        for(let index=1;index<=prior.sequence;index++){
          const name='R'+index+'.json',target=path.join(path.dirname(file),name);
          pathPolicy.inspect(target,'handoff_request','file');
          const data=pack.readFile(target,remaining);
          remaining-=data.length;
          entries.push({name,data});
        }
        const binding={chat:event.chat,installation_uid:registration.installation_uid,source_identity:sourceIdentity,
          runtime:{name:registration.runtime_name,...registration.product_identity},workspace_path:scope.root,
          request:prior.sequence,revision:prior.version,input_ref:obligation.trigger_request_ref,input_identity:obligation.trigger_input_identity};
        const resume_pending_prompt=obligation.reason==='reserve'&&prior.request_queue?.some(input=>
          input.input===binding.input_ref&&input.identity===binding.input_identity)&&prior.input_assessment?.input!==binding.input_ref;
        const transfer={id:obligation.id,reason:obligation.reason,resume_pending_prompt:Boolean(resume_pending_prompt),
          ...(obligation.reason==='reserve'&&{warning_ref:obligation.warning.receipt}),decision_ref:obligation.decision.receipt};
        const {text,manifest}=pack.prepare(binding,transfer,entries,exported);
        const artifact=path.join(folder,'R'+prior.sequence+'-v'+prior.version+'-'+obligation.id+'.md');
        if(fs.existsSync(artifact)){
          pathPolicy.inspect(artifact,'handoff_artifact','file');
          if(!pack.readFile(artifact).equals(Buffer.from(text)))return reject('artifact_conflict');
        }else writeAtomic(artifact,text);
        pack.verify(pack.checkedText(pack.readFile(artifact)));
        return {...prior,status:'available',handoff:{status:'ready',artifact,manifest,
          launcher_suffix:'Read the identified document and execute its embedded Continuation Prompt.'}};
      }catch(error){
        return reject(error.code==='ENOENT'?'handoff_input_unavailable':'handoff_evidence_invalid');
      }
    }
    if(event.event==='replace_request'){
      const current=prior.request_replacement;
      if(current?.request===prior.sequence&&current.source_request===event.request&&
          current.source_version===event.expected_version&&current.input===event.input_ref&&current.reason===event.reason)
        return {...prior,status:'available'};
      const block=reason=>({...prior,status:'request_replacement_blocked',
        diagnostic:{code:'request_replacement_blocked',reason}});
      if(!requestStore(file)||prior.turn_state?.state!=='active'||pendingStop(location,key))return block('request_inactive');
      if(event.request!==prior.sequence||event.expected_version!==prior.version)return block('request_revision_unverified');
      if(!queuedFollowup(prior)||event.input_ref!==prior.current_input_ref)return block('queued_followup_unverified');
      if(prior.version>Number.MAX_SAFE_INTEGER-2||prior.sequence===Number.MAX_SAFE_INTEGER)
        return block('revision_capacity_reached');
      const [head,...rest]=prior.request_queue;
      const request=prior.sequence+1,version=prior.version+2;
      const replacement={request,source_request:prior.sequence,source_version:prior.version,
        closing_revision:prior.version+1,opening_revision:version,input:head.input,reason:event.reason};
      const opened={...initialSession(event.chat,registration,now,prior.conversation_binding?.native_ref??event.chat),
        sequence:request,version,input_version:version,state:'intake',exchanges:1,
        current_input_ref:head.input,current_input_identity:head.identity,turn_ref:head.host_ref,turn_state:{turn:request,state:'active'},
        request_queue:[{...head,arrived_during_request:false},...rest],request_replacement:replacement,
        submissions:[head.input],submission_outcomes:{[head.input]:{turn:request,revision:version,accepted_inputs:1}},
        submission_turns:{[head.input]:head.host_ref},submission_material:{[head.input]:head.identity},
        history:[{turn:request,state:'intake'}]};
      commitTurn(file,opened,event.chat,undefined,undefined,
        {event:'prompt',disposition:'opened_by_replacement',source_request:prior.sequence,input:head.input,detail:event.reason});
      return {...opened,status:'available'};
    }
    if(event.event==='finalize'){
      const block=reason=>({...prior,status:'finalization_blocked',finalization:{decision:'block',reason}});
      if(!requestStore(file)||!stored)return block('request_unavailable');
      if(native&&prior.turn_state?.state==='closed')return {...prior,status:'available',finalization:{decision:'release'}};
      const replayedClosure=prior.turn_state?.state==='closed'&&event.expected_version===prior.turn_state.closed_from_version;
      if(native?!event.turn_ref||prior.turn_ref!==event.turn_ref:
          event.request!==prior.sequence||event.expected_version!==prior.version&&!replayedClosure)
        return block('request_revision_unverified');
      if(prior.turn_state?.state==='closed')return {...prior,status:'available',finalization:{decision:'release'}};
      if(prior.turn_state?.state!=='active'||pendingStop(location,key))return block('request_inactive');
      if(prior.continuity_reserve)return block('continuity_reserve');
      if(prior.request_queue?.length)return block('classify_pending_input');
      const subjects=prior.subjects.filter(subject=>subjectCurrent(prior,subject));
      const currentCancellation=prior.receipts.some(({receipt})=>receipt.input===prior.current_input_ref&&
        receipt.request_disposition==='cancelled'&&receipt.turn===prior.sequence);
      if(!subjects.length&&!currentCancellation)return block('classification_unverified');
      if(subjects.some(subject=>subject.phase_status==='blocked'||!['inquiry','verification'].includes(subject.state)||subject.state==='inquiry'&&managedWork(subject)))
        return block('work_or_verification_pending');
      if(subjects.some(subject=>isG1Implementation(subject)&&!g1AssertionsSatisfied(prior,scope,subject)))
        return block('evaluate_current_assertions');
      if(subjects.some(subject=>governedRecord(subject)&&!currentKnowledgeForAdmission(scope,subject,{kind:'completion'},false,prior)))
        return block('knowledge_unverified');
      if(subjects.some(subject=>governedRecord(subject)&&!prior.assertion_reviews?.some(review=>
        review.subject===subject.subject&&review.input===prior.current_input_ref&&review.scope_identity===assertionScope(subject)&&
        review.plan===subject.knowledge?.plan?.identity&&review.outcome==='eligible_to_propose_completion'&&
        (review.evaluated_request_revision??review.evaluated_version)===subject.request_revision&&
        review.evaluations?.every(item=>!item.resources||exactResources(scope,item.resources)))))
        return block('evaluate_current_assertions');
      if(prior.effect_bindings?.some(binding=>binding.turn===prior.sequence&&binding.kind!=='completion'&&
          !['failed','blocked','denied','verified'].includes(binding.outcome?.status)))return block('outcome_unresolved');
      const currentView=readTurn(file,prior.sequence);
      if(!currentView||currentView.revision!==prior.version)return block('request_checkpoint_unverified');
      if(hasPendingTurnAssertions(prior,currentView,scope))return block('evaluate_current_assertions');
      const ended={...prior.turn_state,state:'closed',origin:'model',continuation_permitted:false,closed_from_version:prior.version};
      if(prior.version===Number.MAX_SAFE_INTEGER)return block('revision_capacity_reached');
      const updated={...prior,version:prior.version+1,turn_state:ended};
      commitTurn(file,updated,event.chat,undefined,undefined,{event:'finalize',disposition:'closed'});
      return {...updated,status:'available',finalization:{decision:'release'}};
    }
    if(prior.effect_bindings!==undefined&&(!Array.isArray(prior.effect_bindings)||prior.effect_bindings.length>128||
      new Set(prior.effect_bindings.map(item=>item?.attempt)).size!==prior.effect_bindings.length||prior.effect_bindings.some(item=>
        !id(item?.attempt)||!Number.isSafeInteger(item.turn)||item.turn<1||item.turn>prior.sequence||!/^sha256:[a-f0-9]{64}$/.test(item.effect_identity))))throw Error('invalid_chat_state');
    if (event.event==='admission') {
      const currentNotice=(prior.message_notices??[]).findLast(item=>item.kind==='classification'&&
        item.subject===event.gate.classification?.subject&&item.reference===event.gate.classification?.request_id&&noticeCurrent(prior,item));
      const evaluated=registration.uncovered===true?'unsupported_path':
        evaluateAdmission(prior,event,pendingStop(location,key),scope,
          (state,input,subject)=>validateReceipt(state,input,file,subject,registration.surface_inventory));
      const noticeRequired=event.gate.classification&&['dependent','operations'].includes(event.gate.lane)&&registration.notice_observation_supported;
      const reason=evaluated??(noticeRequired&&!currentNotice?.observations?.presented?'announcement_unverified':undefined);
      if (reason){
        const admission=heldAdmission(event.gate,reason);
        if(rememberNotices(prior,{...prior,admission},event,registration))saveSession(file,prior);
        return {...prior,admission};
      }
      const effect_identity=admittedEffect(event.gate);
      const updated={...prior,admitted_attempts:[...(prior.admitted_attempts??[]),event.gate.attempt],
        effect_bindings:[...(prior.effect_bindings??[]),{attempt:event.gate.attempt,turn:prior.sequence,effect_identity,kind:event.gate.kind,subject:event.gate.classification?.subject,retry:retryIdentity(event.gate)}]};
      if (prior.continuity_reserve&&event.gate.stabilization)
        updated.reserve_attempts=(prior.reserve_attempts??[]).filter(attempt=>attempt!==event.gate.stabilization.attempt);
      saveSession(file,updated);
      return {...updated,admission:{decision:'proceed',outcome:'ALLOW',kind:event.gate.kind,turn:prior.sequence,version:prior.version,subject:event.gate.classification?.subject,attempt:event.gate.attempt,effect_identity,...(event.gate.classification&&{classification:event.gate.classification})}};
    }
    if (event.event==='continuity_delivery') {
      if (event.turn!==0&&event.turn!==prior.sequence) return {...prior,delivery_status:'stale_turn'};
      if (['decision_requested','decision'].includes(event.delivery.phase)&&pendingStop(location,key)) return {...prior,delivery_status:'unverified'};
      const updated=observeDelivery(prior,event.delivery,event.turn);
      if (!updated) return {...prior,delivery_status:'unverified'};
      if (updated!==prior) saveSession(file,updated);
      return {...updated,delivery_status:'recorded'};
    }
    if(event.event==='notice_delivery'){
      if(!native||event.turn!==prior.sequence||stoppedTurn(prior,location,key))return {...prior,notice_status:'unverified'};
      const observed=observeNotice(prior,event,registration);
      if(!observed)return {...prior,notice_status:'unverified'};
      if(observed!==prior)saveSession(file,observed);
      const observedNotice=observed.message_notices?.find(item=>item.id===event.notice.id);
      return {...observed,notice_status:noticeCurrent(observed,observedNotice)?'recorded':'historical'};
    }
    const acceptsBudget=native&&event.budget&&(!prior.turn_state||prior.turn_state.state==='active')&&!pendingStop(location,key);
    if (['session_open','operation_entry','operation_completion'].includes(event.event)&&
        (acceptsBudget||native&&event.outcome)) {
      let updated=acceptsBudget?observeBudget(prior,event,registration):prior;
      if (!event.outcome) {
        if (updated!==prior) saveSession(file,updated);
        return updated;
      }
      const outcome=event.outcome;
      const binding=(prior.effect_bindings??[]).find(item=>item.attempt===outcome.attempt);
      const previous=binding?.outcome??(prior.action_outcomes??[]).find(item=>item.attempt===outcome.attempt);
      const accepted=Boolean(binding&&binding.effect_identity===outcome.effect_identity&&
        (!previous||previous.status===outcome.status&&previous.receipt===outcome.receipt||['observed','attempted','applied','partial','unknown','uncertain'].includes(previous.status)));
      if (accepted&&(!previous||previous.status!==outcome.status||previous.receipt!==outcome.receipt)) updated={...updated,
        effect_bindings:(prior.effect_bindings??[]).map(item=>item.attempt===outcome.attempt?{...item,outcome}:item),
        action_outcomes:[...(prior.action_outcomes??[]).filter(item=>item.attempt!==outcome.attempt),outcome].slice(-128)};
      const observed={...updated,outcome_status:accepted?'recorded':'unverified'};
      if(rememberNotices(updated,observed,event,registration)||updated!==prior)saveSession(file,updated);
      return {...updated,outcome_status:observed.outcome_status};
    }
    if (['session_open','snapshot','operation_entry','operation_completion'].includes(event.event))
      return pendingStop(location,key)&&prior.sequence ? {...prior,turn_state:pendingClosure(location,key,prior.sequence,prior,event.chat)} : prior;
    if (event.event === 'prompt') {
      if(prior.sequence===Number.MAX_SAFE_INTEGER||prior.version===Number.MAX_SAFE_INTEGER)return {...prior,status:'revision_capacity_reached'};
      const stateProblem=reason=>({...prior,status:'turn_checkpoint_unavailable',diagnostic:{code:'turn_checkpoint_unavailable',
        reason,remedy:'Reconcile the owned opening checkpoint, committed turn and pending terminal evidence before assigning this input.'}});
      const folder=path.dirname(file);
      if(prior.sequence){
        const pointer=prior.current_turn,locator=path.basename(turnPath(file,prior.sequence));
        const view=read(path.join(folder,locator),acquisition.bounds.extent);
        const current=view?.context?.current;
        if(!pointer||pointer.turn!==prior.sequence||pointer.revision!==prior.version||pointer.locator!==locator||
            view?.session!==event.chat||current?.turn!==prior.sequence||
            (view.writer!==undefined&&view.writer!==prior.layout_writer)||
            (current.revision??current.version)!==prior.version)
          return stateProblem('current_turn_mismatch');
        if(!prior.turn_state||prior.turn_state.turn!==prior.sequence)return stateProblem('terminal_state_unverified');
      }
      const recent = Array.isArray(prior.submissions) ? prior.submissions : [];
      // Only already accepted input identities leave the hot replay window.
      // Publishing an eviction before the checkpoint is idempotent on a crash.
      const submitted=native&&event.submission_ref;
      if(requestStore(file)&&!submitted)return stateProblem('input_identity_required');
      const pendingInput=requestStore(file)&&prior.request_queue?.find(item=>item.input===submitted);
      if(pendingInput){
        if(pendingInput.identity!==event.input_identity||pendingInput.host_ref!==event.turn_ref)return {...prior,status:'correlation_conflict'};
        return {...prior,status:'available',replayed_submission:true};
      }
      const archived=submitted&&Object.hasOwn(prior.submission_lookup??{},submitted)?
        readTurn(file,prior.submission_lookup[submitted])?.submission_replay?.find(entry=>entry.input===submitted):undefined;
      if (submitted && (recent.includes(submitted)||archived)) {
        const recordedTurn=archived?.turn_ref??(Object.hasOwn(prior.submission_turns??{},submitted)?prior.submission_turns[submitted]:undefined);
        const recordedInput=archived?.material??prior.submission_material?.[submitted];
        if(recordedTurn!==undefined&&event.turn_ref!==undefined&&recordedTurn!==event.turn_ref)return {...prior,status:'correlation_conflict'};
        if(recordedInput!==undefined&&event.input_identity!==undefined&&recordedInput!==event.input_identity)
          return {...prior,status:'correlation_conflict'};
        const outcome=archived?.outcome??prior.submission_outcomes?.[submitted];
        const historical=stoppedTurn(prior,location,key)||!outcome||
          outcome.turn!==prior.sequence||outcome.revision!==prior.version;
        const updated=!historical&&acceptsBudget?observeBudget(prior,event,registration):prior;
        if(updated!==prior)saveSession(file,updated);
        return {...updated,replayed_submission:true,input_replay:{...(outcome??{}),historical}};
      }
      const marker=read(pending);
      if(fs.existsSync(pending)){
        if(terminalAttribution(marker,prior,event.chat)!=='current'||!Number.isSafeInteger(marker.turn)||
            marker.turn<1||marker.turn>prior.sequence||!stopOrigins.includes(marker.origin))
          return stateProblem('terminal_order_unverified');
        if(marker.turn<prior.sequence){
          if(!annotateTurnEnd(file,event.chat,mergeTurnEnd(marker.turn,marker)))
            return stateProblem('late_terminal_checkpoint_unverified');
          fs.unlinkSync(pending);
        }
      }
      let previous=prior.turn_state?.state==='active'?undefined:prior.turn_state;
      if(fs.existsSync(pending))previous=mergeTurnEnd(prior.sequence,prior.turn_state,marker);
      const resumed=prior.session_end?.resumption&&prior.session_end.resumed_turn===prior.sequence;
      const logical=previous?.stop_check?.finality==='definitive';
      if(!resumed&&!previous&&(prior.turn_state?.stop_check?.finality==='preliminary'||prior.turn_state?.stop_check_hold))
        return stateProblem('assertions_check_pending');
      if(!resumed&&!logical&&(previous?.terminal?.finality==='preliminary'||previous?.origin==='unknown'&&
        previous.terminal?.finality!=='definitive'))
        return stateProblem('terminal_attribution_unverified');
      if(!resumed&&previous?.interruption&&!orderedBefore(previous.interruption.order,event.event_order))
        return stateProblem('interruption_order_unverified');
      if(!resumed&&logical&&!previous.interruption&&previous.stop_check.basis!=='turn_checkpoint'&&
          !orderedBefore(previous.stop_check.second_order,event.event_order))
        return stateProblem('logical_closure_order_unverified');
      if(!resumed&&!logical&&!previous?.interruption&&previous?.terminal?.finality==='definitive'&&
          !orderedBefore(previous.event_order,event.event_order))
        return stateProblem('terminal_order_unverified');
      if(!resumed&&prior.input_order&&event.event_order&&!orderedBefore(prior.input_order,event.event_order))
        return stateProblem('input_order_unverified');
      const steer=prior.sequence>0&&!previous;
      if(requestStore(file)&&steer&&prior.request_queue?.length){
        if(prior.request_queue.length>=16||prior.version===Number.MAX_SAFE_INTEGER||
            prior.exchanges===Number.MAX_SAFE_INTEGER)return stateProblem('request_queue_capacity');
        const request_queue=[...prior.request_queue,{input:submitted,identity:event.input_identity,host_ref:event.turn_ref,
          arrived_during_request:true,received_version:prior.version+1,
          ...(event.prompt_text&&{text:event.prompt_text})}];
        if(request_queue.reduce((bytes,input)=>bytes+Buffer.byteLength(input.text??''),0)>65536)return stateProblem('request_queue_capacity');
        const queued={...prior,version:prior.version+1,request_queue,exchanges:(prior.exchanges??0)+1};
        commitTurn(file,queued,event.chat,undefined,undefined,{event:'prompt',disposition:'queued'});
        return {...queued,status:'available'};
      }
      const current={turn:prior.sequence+(steer?0:1),state:'intake'};
      if(previous){
        previous=annotateTurnEnd(file,event.chat,previous);
        if(!previous)return stateProblem('terminal_checkpoint_unverified');
      }
      const retained = interactions.filter(entry=>entry.channel==='next_turn' && entry.status==='pending' &&
        entry.expires_at>Date.now() && !(previous?.origin==='user' && entry.question_turn===previous.turn));
      const bindings=prior.effect_bindings??[];
      const terminal=binding=>binding.kind==='completion'||['failed','blocked','denied','verified'].includes(binding.outcome?.status);
      const retainedEffects=[...bindings.filter(binding=>terminal(binding)).slice(-16),...bindings.filter(binding=>!terminal(binding))];
      const updated = {...prior,sequence:current.turn,version:prior.version+1,input_version:prior.version+1,state:current.state,
        input_assessment:undefined,previous_input_ref:undefined,prior_turn:previous,input_order:event.event_order,
        history:[...prior.history.slice(-15),current],
        ...(steer?{}:{...(prior.interactions?{interactions:retained}:{}),admitted_attempts:[],
          effect_bindings:retainedEffects,action_outcomes:[],turn_state:{turn:current.turn,state:'active'},
          turn_ref:event.turn_ref})};
      if(requestStore(file)){
        updated.turn_ref=event.turn_ref;
        updated.request_queue=[{input:submitted,identity:event.input_identity,host_ref:event.turn_ref,
          arrived_during_request:steer,
          ...(event.prompt_text&&{text:event.prompt_text})}];
      }
      if (native) {
        if(event.turn_ref){
          const bindings=prior.native_turn_bindings??[];
          const existing=bindings.find(entry=>entry.ref===event.turn_ref);
          const turn=existing&&existing.turn!==current.turn?null:current.turn;
          updated.native_turn_bindings=[...bindings.filter(entry=>entry.ref!==event.turn_ref).slice(-31),{ref:event.turn_ref,turn}];
        }
        updated.current_input_ref=event.submission_ref??('oop-local-input-'+updated.input_version);
        if(requestStore(file))updated.current_input_identity=event.input_identity;
        if(prior.exchanges===Number.MAX_SAFE_INTEGER)return {...prior,status:'revision_capacity_reached'};
        updated.exchanges=(Number.isSafeInteger(prior.exchanges)&&prior.exchanges>=0?prior.exchanges:0)+1;
        if (event.submission_ref) {
          if(recent.length>=16){
            const oldest=recent[0],outcome=prior.submission_outcomes?.[oldest];
            if(outcome){
              const entry={input:oldest,turn_ref:prior.submission_turns?.[oldest],material:prior.submission_material?.[oldest],outcome};
              const priorView=readTurn(file,outcome.turn);
              if(!priorView)throw Error('submission_turn_unavailable');
              const submission_replay=priorView.submission_replay??[];
              if(!submission_replay.some(item=>item.input===oldest))
                writeAtomic(turnPath(file,outcome.turn),formattedState({...priorView,submission_replay:[...submission_replay,entry]}));
              updated.submission_lookup={...prior.submission_lookup,[oldest]:outcome.turn};
            }
          }
          updated.submissions=[...recent.slice(-15),event.submission_ref];
          const outcome={turn:current.turn,revision:updated.version,accepted_inputs:updated.exchanges};
          updated.submission_outcomes=Object.fromEntries(updated.submissions.map(ref=>[ref,ref===event.submission_ref?outcome:
            Object.hasOwn(prior.submission_outcomes??{},ref)?prior.submission_outcomes[ref]:undefined]));
          updated.submission_turns=Object.fromEntries(updated.submissions.map(ref=>[ref,ref===event.submission_ref?event.turn_ref:
            Object.hasOwn(prior.submission_turns??{},ref)?prior.submission_turns[ref]:undefined]));
          if(event.input_identity||prior.submission_material)updated.submission_material=Object.fromEntries(updated.submissions.map(ref=>
            [ref,ref===event.submission_ref?event.input_identity:prior.submission_material?.[ref]]));
        }
      }
      const observed=native?observeBudget(updated,event,registration):updated;
      const expectedMarker=marker?.turn===prior.sequence?marker:undefined;
      if(fs.existsSync(endMarker)||JSON.stringify(read(pending))!==JSON.stringify(expectedMarker))
        return stateProblem('terminal_order_changed_during_assignment');
      const combinedOpening=!stored;
      if(combinedOpening)rememberNotices(observed,{...observed,combinedOpening},event,registration);
      const currentPending=pendingEndPath(location,key);
      if(fs.existsSync(currentPending)&&(currentPending!==pending||JSON.stringify(read(currentPending))!==JSON.stringify(marker)))
        return stateProblem('terminal_order_unverified');
      if(fs.existsSync(endMarker))return stateProblem('session_end_observation_pending');
      commitTurn(file,observed,event.chat,native?event.prompt_text:undefined,native&&event.durable_transcript,
        {event:registration.session_event?.event==='new_session'?'new_session':event.event});
      if(marker&&fs.existsSync(pending)&&JSON.stringify(read(pending))===JSON.stringify(marker))fs.unlinkSync(pending);
      return {...observed,...(combinedOpening&&{combinedOpening}),
        ...(!submitted&&{input_correlation:'exact_replay_unavailable'})};
    }
    if (event.event === 'turn_interrupted') {
      const turn=terminalTurn(event,prior);
      if(!turn||turn>prior.sequence||turn===prior.sequence&&!orderedBefore(prior.input_order,event.event_order))
        return {...prior,status:'stale_or_invalid_transition'};
      const interruption={ref:event.interruption_ref,order:event.event_order};
      const observation={origin:'user',interruption};
      const historical=turn!==prior.sequence;
      if(historical){
        if(!annotateTurnEnd(file,event.chat,mergeTurnEnd(turn,observation)))return {...prior,status:'stale_or_invalid_transition'};
        return prior;
      }
      if(prior.turn_state.interruption&&JSON.stringify(prior.turn_state.interruption)!==JSON.stringify(interruption))
        return {...prior,status:'stale_or_invalid_transition'};
      const turn_state=mergeTurnEnd(turn,prior.turn_state,pendingClosure(location,key,turn,prior,event.chat),observation);
      const updated=saveSession(file,{...prior,turn_state});
      if(annotateTurnEnd(file,event.chat,turn_state)&&fs.existsSync(pending))fs.unlinkSync(pending);
      return updated;
    }
    if (event.event === 'turn_stop') {
      if (!prior.sequence) return {...prior,status:'available'};
      if(event.stop_check)return stopCheckState(file,prior,event,scope,registration,location,key);
      let release;
      if(native&&registration.lifecycle==='active'&&registration.assertions_check_declared&&
          event.origin==='model'&&event.terminal===undefined){
        const checkpoint=checkpointTurnResponse(file,prior,event,scope,location,key);
        if(checkpoint.result)return checkpoint.result;
        release=checkpoint.release;
      }
      if(!release&&prior.turn_state?.state==='active'&&prior.turn_state.stop_check?.finality==='preliminary'&&
          event.origin!=='user'&&event.terminal?.finality!=='definitive')
        return {...prior,diagnostic:{code:'stop_check_unverified',reason:'continuation_correlation_unverified'}};
      const turn=terminalTurn(event,prior);
      if(event.terminal?.finality==='definitive'&&(turn===undefined||
        turn===prior.sequence&&prior.input_order&&!orderedBefore(prior.input_order,event.event_order)))
        return {...prior,status:'stale_or_invalid_transition'};
      if (turn!==undefined&&turn!==prior.sequence){
        if(turn>prior.sequence||!annotateTurnEnd(file,event.chat,mergeTurnEnd(turn,event)))
          return {...prior,status:'stale_or_invalid_transition',diagnostic:{code:'stale_or_invalid_transition',remedy:'Preserve the current turn. Reconcile the separately attributed closure.'}};
        return {...prior,status:'available'};
      }
      const previous=pendingClosure(location,key,prior.sequence,prior,event.chat);
      const actual=turn===undefined&&(event.turn_ref!==undefined||event.turn!==undefined||event.origin!=='user')?
        {origin:'unknown',...(event.terminal?.finality==='preliminary'&&{terminal:event.terminal})}:event;
      const turn_state=mergeTurnEnd(prior.sequence,prior.turn_state,previous,
        release&&!previous?{...actual,stop_check:release}:actual);
      const updated={...prior,turn_state};
      if(JSON.stringify(prior.turn_state)!==JSON.stringify(turn_state))saveSession(file,updated);
      if(annotateTurnEnd(file,event.chat,turn_state)&&fs.existsSync(pending))fs.unlinkSync(pending);
      const completion=prior.turn_state.state==='active'&&turn_state.state==='closed'&&turn_state.origin==='model'
        ?g1ClosureDiagnostic(prior,scope):{};
      return {...updated,...completion,status:'available'};
    }
    if(event.event==='assertions'){
      const storedJournal=readAssertionJournal(file,prior.assertion_history);
      if(event.phase==='history'){
        const {journal}=assertionRevisionState(prior,event.subject,storedJournal);
        const history=journal.filter(entry=>entry.subject===event.subject);
        const after=event.after??0,entry=history[after];
        return {...prior,assertion_result:{disposition:entry?'historical':'history_end',entry,
          ...(after+1<history.length&&{next_after:after+1})}};
      }
      if(prior.turn_state?.state!=='active'||pendingStop(location,key))return {...prior,status:'turn_interrupted'};
      const {record,journal,...assertion_result}=assertionTransition(prior,event,scope,storedJournal);
      if(!record)return {...prior,assertion_result};
      const others=(prior.assertion_reviews??[]).filter(item=>item.subject!==event.subject);
      const assertion_history=appendAssertionJournal(file,prior.assertion_history,journal.slice(storedJournal.length));
      const updated={...prior,assertion_reviews:[...others.slice(-15),record],assertion_history};
      rememberNotices(updated,{...updated,assertion_result},event,registration);
      saveSession(file,updated);
      if(prior.session_identity&&prior.current_turn?.revision===prior.version)try{
        const viewPath=turnPath(file,prior.sequence);
        const view=read(viewPath,acquisition.bounds.extent);
        if(view?.context?.current?.version===prior.version&&view.response_id===prior.current_turn.target){
          view.assertion_reviews=assertionSummary(updated);
          const bytes=formattedState(view);
          writeAtomic(viewPath,bytes);
        }
      }catch{assertion_result.turn_view='unavailable';}
      return {...updated,assertion_result};
    }
    if(event.event==='input_assessment'){
      if(stoppedTurn(prior,location,key))return {...prior,status:'turn_interrupted'};
      const assessed=event.turn===prior.sequence&&event.expected_version===prior.version&&assessInput(prior,event.input_assessment);
      if(!assessed)return inputAssessmentRejection(prior);
      if(prior.input_assessment){
        if(JSON.stringify(prior.input_assessment)!==JSON.stringify(assessed))return inputAssessmentRejection(prior);
        return {...prior,input_assessment_status:'replayed'};
      }
      const updated={...prior,input_assessment:assessed};
      saveSession(file,updated);
      return {...updated,input_assessment_status:'recorded'};
    }
    const payload = Object.fromEntries(eventFields.record.map(key=>[key,event[key]]));
    const fingerprint = hash(JSON.stringify(payload));
    const previous = prior.receipts.find(entry=>entry.request_id===event.request_id);
    const retainedSubject = prior.subjects.find(item=>item.subject===event.subject);
    const subject = retainedSubject?.turn===prior.sequence?retainedSubject:undefined;
    const replaced=event.replaces&&prior.subjects.find(item=>item.subject===event.replaces);
    const cancellation=event.relation==='cancellation';
    const changedRequirements=Boolean(prior.session_identity&&retainedSubject&&!requestTerminal(retainedSubject)&&
      ['correction','scope_change'].includes(event.relation)&&prior.current_input_ref&&
      (retainedSubject.input!==prior.current_input_ref||event.act_ref&&event.act_ref!==retainedSubject.act_ref&&
        !prior.receipts.some(({receipt})=>receipt.input===prior.current_input_ref&&receipt.act_ref===event.act_ref)));
    // A first record of a turn may enter execution or verification directly only when every stated condition holds;
    // otherwise the rejection names the first failed condition.
    let continuation=null,continuationCheck;
    if(!subject&&governedRecord(event)&&['execution','verification'].includes(event.state)){
      const failed=condition=>{continuationCheck={status:'unavailable',condition,remedy:continuationRemedies[condition]};};
      try{
        if(!knowledgeChecks.validLocator(event.knowledge?.record_ref))failed('record_unreadable');
        else{
          const document=readKnowledgeResource(scope.operations,event.knowledge.record_ref),record=knowledgeChecks.extractRecord(document).record;
          let workState;try{workState=JSON.parse(document).state;}catch{workState=undefined;}
          if(record?.work_item!==event.work_item)failed('record_work_item_mismatch');
          else if(record.installation_uid!==scope.installation_uid)failed('record_installation_mismatch');
          else if(knowledgeChecks.identity(knowledgeChecks.canonical(record))!==event.knowledge.record_identity)failed('record_identity_mismatch');
          else if(record.plan?.state!=='validated')failed('plan_not_validated');
          else if(knowledgeChecks.workflow.planErrors(record.plan,{workItem:event.work_item,profiles:record.profiles,incorporations:record.incorporations,gaps:record.gaps,
            readArtifact:locator=>readKnowledgeResource(scope.operations,locator),state:'planning'}).length)failed('plan_invalid');
          else if(event.state==='execution')continuation='planning';
          else if(!['in_progress','executed','verification'].includes(workState))failed('work_state_not_executed');
          else if(record.profiles.some(p=>p.steps.some(s=>s.disposition==='planned')))failed('steps_planned');
          else continuation='execution';
        }
      }catch{failed('record_unreadable');}
    }
    const from = subject?.state ?? continuation ?? 'intake';
    const allowed = recordDestinations(from,Boolean(subject),changedRequirements);
    const currentValues = {turn:prior.sequence,version:prior.version,subject_state:subject?.state ?? null,allowed_states:[...new Set(allowed)],...(continuationCheck?{continuation:continuationCheck}:{})};
    const rejected = (status,items,receipt)=>({...prior,status,receipt,diagnostic:{code:status,items,current:currentValues,
      remedy:'Correct exactly the listed fields using the current values above, then resubmit with a fresh request_id. Do not infer acceptance.'}});
    if (previous) {
      if (previous.fingerprint!==fingerprint) return rejected('correlation_conflict',[{field:'request_id',rule:'fresh_for_changed_payload',expected:'a new request_id',received:'reused with a different payload'}],
        {disposition:'rejected',request_id:event.request_id,subject:event.subject,turn:event.turn});
      if (event.turn!==prior.sequence) return rejected('stale_or_invalid_transition',[{field:'turn',rule:'current_turn',expected:prior.sequence,received:event.turn}],{...previous.receipt,disposition:'stale'});
      if(previous.receipt.version<prior.input_version)
        return rejected('stale_or_invalid_transition',[{field:'expected_version',rule:'current_input_revision',
          expected:prior.input_version,received:previous.receipt.version}],{...previous.receipt,disposition:'stale'});
      if ((prior.session_identity||event.interaction)&&stoppedTurn(prior,location,key))
        return rejected('turn_interrupted',[{field:'turn',rule:'active_turn',expected:'active turn',received:event.turn}],{...previous.receipt,disposition:'stale'});
      return {...prior,status:'record_accepted',receipt:{...previous.receipt,replayed:true}};
    }
    if (['interrupted','closed'].includes(prior.turn_state?.state)||prior.turn_state?.continuation_permitted===false||pendingStop(location,key))
      return {...prior,status:'turn_interrupted',receipt:{disposition:'rejected',request_id:event.request_id,subject:event.subject,turn:event.turn},
        diagnostic:{code:'turn_interrupted',items:[{field:'turn',rule:'active_turn',expected:'a turn opened by a new user prompt',received:event.turn}],current:currentValues,
          remedy:'This turn ended or its closure is uncertain (UX-09). Do not resume its work. Await valid new user input and preserve evidence of observed effects.'}};
    const transition = [];
    if (!prior.sequence) transition.push({field:'turn',rule:'current_turn',expected:'a turn opened by a prompt event',received:event.turn});
    else if (event.turn !== prior.sequence) transition.push({field:'turn',rule:'current_turn',expected:prior.sequence,received:event.turn});
    if (event.expected_version !== prior.version) transition.push({field:'expected_version',rule:'current_version',expected:prior.version,received:event.expected_version});
    if (!cancellation&&!(allowed.includes(event.state)||!changedRequirements&&Object.hasOwn(states[from].next,event.state))) transition.push({field:'state',rule:'reachable_state',expected:currentValues.allowed_states,received:event.state});
    if(prior.session_identity&&(requestTerminal(retainedSubject)||prior.closed_requests?.includes(hash(event.subject))||cancellation&&!retainedSubject||
        event.relation==='replacement'&&(!replaced||requestTerminal(replaced)||event.replaces===event.subject||retainedSubject)||
        event.replaces&&event.relation!=='replacement'))
      transition.push({field:'subject',rule:'current_request_disposition',expected:'active request or distinct eligible replacement',received:event.subject});
    if(event.phase&&!(phasesForState[event.state]??[requestPhases[event.state]]).includes(event.phase))
      transition.push({field:'phase',rule:'phase_for_state',expected:phasesForState[event.state]??[requestPhases[event.state]],received:event.phase});
    if(event.act_ref&&prior.subjects.some(item=>item.input===prior.current_input_ref&&item.act_ref===event.act_ref&&item.subject!==event.subject))
      transition.push({field:'act_ref',rule:'unique_request_per_input_act',expected:'distinct act',received:event.act_ref});
    if(!cancellation&&event.state==='inquiry'&&retainedSubject&&(managedWork(retainedSubject)||governedRecord(retainedSubject)))
      transition.push({field:'state',rule:'preserve_managed_work',expected:'complete, cancel or supersede the managed work',received:event.state});
    if (transition.length) return rejected('stale_or_invalid_transition',transition,{disposition:'rejected',request_id:event.request_id,subject:event.subject,turn:event.turn});
    if(requestStore(file)&&prior.request_queue?.length&&['execution','verification'].includes(event.state))
      return rejected('request_input_pending',[{field:'state',rule:'classify_queued_input',expected:'classification of the current queued input',received:event.state}],
        {disposition:'rejected',request_id:event.request_id,subject:event.subject,turn:event.turn});
    if(requestStore(file)&&queuedFollowup(prior)&&!['continuation','clarification','correction','scope_change'].includes(event.relation))
      return rejected('queued_input_disposition_required',[
        {field:'relation',rule:'continue_or_replace_request',
          expected:'Continue the current request with record, or call replace_request to deprecate it.',received:event.relation}
      ],{disposition:'rejected',request_id:event.request_id,subject:event.subject,turn:event.turn});
    if(!cancellation&&isG1Implementation(event)&&!g1AssertionReview(prior,{
      ...event,facets:facets(event.facets),requirements_revision:retainedSubject?.requirements_revision
    })){
      const result=rejected('g1_assertions_required',[
        {field:'state',rule:'current_g1_assertions',expected:'prepared assertions for the current subject, input and scope',received:event.state}
      ],{disposition:'rejected',request_id:event.request_id,subject:event.subject,turn:event.turn});
      result.diagnostic.remedy='Run assertions with phase=prepare for the current G1 subject, then resubmit record with a fresh request_id and the current expected_version.';
      return result;
    }
    if(prior.version===Number.MAX_SAFE_INTEGER)return {...prior,status:'revision_capacity_reached'};
    if (!subject && prior.subjects.filter(item=>item.turn===prior.sequence).length>=16) return {...prior,status:'subject_capacity_reached'};
    const expectedInput=knowledgeChecks.inputReference(event.chat,event.turn,prior.session_identity?prior.current_input_ref:undefined);
    const interaction = event.interaction ? interactionRecord(interactions,event,Date.now()) : undefined;
    if (event.interaction && !interaction) return rejected('stale_or_invalid_transition',
      [{field:'interaction',rule:'current_question',expected:'new bounded question or pending matching question, subject, lifetime and channel',received:'ineligible correlation'}],
      {disposition:'rejected',request_id:event.request_id,subject:event.subject,turn:event.turn});
    if (interaction?.entry.channel==='in_turn' && interaction.entry.input_ref===expectedInput)
      return rejected('invalid_record',[{field:'interaction.input_ref',rule:'distinct_input_act',expected:'reference for the actual structured response',received:'turn opening input'}],
        {disposition:'rejected',request_id:event.request_id,subject:event.subject,turn:event.turn});
    let knowledge,planReadiness,meetingComplete;
    if (governedRecord(event)) {
      const inputs = (interaction?.entries ?? interactions)
        .filter(entry=>entry.subject===event.subject && entry.resolved_turn===event.turn && entry.input_ref)
        .map(entry=>entry.input_ref);
      const verified = verifyKnowledge(scope,event,[...new Set(inputs)],expectedInput,prior);
      if (verified.status === 'rejected') return {...prior,status:verified.code,receipt:{disposition:'rejected',request_id:event.request_id,subject:event.subject,turn:event.turn},
        diagnostic:{code:verified.code,items:verified.items,...(verified.details?{details:verified.details}:{}),remedy:verified.remedy}};
      knowledge = {status:verified.status,profiles:verified.profiles,pending:verified.pending,...(verified.record_ref?{record_ref:verified.record_ref,record_identity:verified.record_identity,plan:verified.plan}:{})};
      planReadiness=verified.plan_readiness;
      meetingComplete=verified.meeting_complete;
    }
    const planFloors=retiredPlans(prior,retainedSubject,changedRequirements);
    if(planFloors.length>16)return {...prior,status:'revision_capacity_reached'};
    if(['validated'].includes(knowledge?.plan?.state)&&planWasRetired(planFloors,event.work_item,knowledge.plan))
      return rejected('stale_or_invalid_transition',[{field:'knowledge.plan',rule:'revised_plan_for_changed_requirements',
        expected:'a newer reviewed plan for the changed requirements',received:knowledge.plan.version}],
      {disposition:'rejected',request_id:event.request_id,subject:event.subject,turn:event.turn});
    let phase=event.phase??requestPhases[event.state],phaseDependency;
    let planDecision=retainedSubject?.plan_decision;
    let meetingFloor=retainedSubject?.meeting_floor;
    const plan=knowledge?.plan, priorPlan=retainedSubject?.knowledge?.plan;
    const decisionError=(rule,expected)=>rejected('stale_or_invalid_transition',[
      {field:'plan_decision',rule,expected,received:'ineligible decision or phase'}
    ],{disposition:'rejected',request_id:event.request_id,subject:event.subject,turn:event.turn});
    if(event.plan_decision&&(!governedRecord(event)||event.state!=='planning'||!['approved','revision'].includes(phase)))
      return decisionError('plan_decision_phase','approved or revision phase in governed planning');
    if(prior.session_identity&&governedRecord(event)){
      if(event.state==='planning'){
        phase=event.phase??(changedRequirements?'meeting':retainedSubject?.phase??'meeting');
        if(changedRequirements||phase==='meeting'&&retainedSubject?.phase==='revision'){
          meetingFloor=Math.max(meetingFloor??0,priorPlan?.version??0);
          phase='meeting';
        }
        if(['requirements','impact_analysis','implementation','verification','transition','reconciliation'].includes(phase))phase='meeting';
        if(['approved','revision'].includes(phase)){
          const decision=event.plan_decision;
          const answer=interaction?.entry.status==='answered'?interaction.entry.input_ref:undefined;
          const input=answer??expectedInput;
          if(!decision||retainedSubject?.phase!=='approval'||decision.plan_identity!==priorPlan?.identity||
              decision.plan_identity!==plan?.identity||decision.input_ref!==input||
              !answer&&retainedSubject.input===prior.current_input_ref||
              decision.outcome!==(phase==='approved'?'approved':'revise')||
              phase==='approved'&&(plan.state!=='validated'||plan.validation_input!==input)||
              phase==='revision'&&plan.state!=='draft')
            return decisionError('current_plan_and_human_input','new attributable decision on the plan awaiting approval');
          planDecision={...decision,version:plan.version};
        }else if(['design','approval'].includes(phase)){
          if(changedRequirements||!meetingComplete||!retainedSubject||meetingFloor!==undefined&&plan.meeting_version<=meetingFloor){
            phase='meeting';
            phaseDependency='meeting_review';
          }else if(phase==='approval'&&(planReadiness?.status!=='ready'||plan?.state!=='draft'||
              !['design','approval'].includes(retainedSubject?.phase)||planDecision?.outcome==='revise'&&plan.version<=planDecision.version)){
            phase='design';
            phaseDependency='plan_readiness';
          }
        }
      }else if(plan?.state!=='validated'||planDecision?.outcome!=='approved'||planDecision.plan_identity!==plan.identity||
          changedRequirements||meetingFloor!==undefined&&plan.meeting_version<=meetingFloor){
        return decisionError('exact_plan_approved','record the current plan approval before dependent execution or verification');
      }
    }
    const declaration = knowledge ? {work_item:event.work_item,knowledge} :
      cancellation&&retainedSubject?.work_item?{work_item:retainedSubject.work_item,knowledge:retainedSubject.knowledge}:{};
    const phaseHold=phaseDependency?{requested_phase:event.phase??requestPhases[event.state],phase_status:'blocked',phase_dependency:phaseDependency}:undefined;
    const requestFacts=prior.session_identity?{request_revision:prior.version+1,input:prior.current_input_ref,act_ref:event.act_ref,
      phase,...(planDecision&&{plan_decision:planDecision}),disposition:cancellation?'cancelled':'active',replaces:event.replaces,...phaseHold,
      ...(meetingFloor!==undefined&&{meeting_floor:meetingFloor}),requirements_revision:changedRequirements?prior.version+1:retainedSubject?.requirements_revision,
      ...(planFloors.length&&{plan_floors:planFloors})}:undefined;
    const current = {subject:event.subject,turn:prior.sequence,state:event.state,level:event.level,related_ticket:event.related_ticket,
      facets:facets(event.facets),relation:event.relation,...declaration,...(knowledge&&{domains:event.domains}),...requestFacts};
    const receipt = {disposition:'accepted',admission_eligibility:'pending_receiver_verification',installation_uid:scope.installation_uid,chat:event.chat,request_id:event.request_id,
      subject:event.subject,turn:prior.sequence,version:prior.version+1,state:event.state,level:event.level,
      related_ticket:event.related_ticket,facets:event.facets,relation:event.relation,...declaration,...(interaction?{interaction:interaction.entry}:{}),
      ...(planReadiness?{knowledge:{...knowledge,plan_readiness:planReadiness}}:{}),
      ...(requestFacts&&{request_revision:requestFacts.request_revision,input:requestFacts.input,act_ref:requestFacts.act_ref,
        phase:requestFacts.phase,...(planDecision&&{plan_decision:planDecision}),request_disposition:requestFacts.disposition,replaces:requestFacts.replaces,...phaseHold})};
    const terminalSubject=cancellation?event.subject:event.replaces;
    if(prior.session_identity&&terminalSubject&&(prior.closed_requests?.length??0)>=128)
      return {...prior,status:'subject_capacity_reached'};
    const affected=prior.subjects.filter(item=>item.subject!==event.subject).map(item=>item===replaced?
      {...item,disposition:'replaced',replaced_by:event.subject}:item);
    const questions=(interaction?.entries??interactions).map(item=>item.subject===terminalSubject&&item.status==='pending'?
      {...item,status:'cancelled',resolved_turn:event.turn}:item);
    const updated = {...prior,input_assessment:undefined,...(interaction?{interactions:interaction.entries}:{}),version:receipt.version,state:current.state,history:[...prior.history.slice(-15),current],
      ...(terminalSubject&&questions.length&&{interactions:questions}),
      ...(prior.session_identity&&terminalSubject&&{closed_requests:[...(prior.closed_requests??[]),hash(terminalSubject)]}),
      subjects:[...affected.slice(-15),current],
      receipts:[...prior.receipts.slice(-31),{request_id:event.request_id,fingerprint,receipt}]};
    if(event.input_assessment){
      const assessed=assessInput(updated,event.input_assessment);
      if(!assessed)return inputAssessmentRejection(prior,{disposition:'rejected',request_id:event.request_id,subject:event.subject,turn:event.turn});
      updated.input_assessment=assessed;
    }
    if(requestStore(file)&&prior.request_queue?.[0]?.input===prior.current_input_ref){
      updated.request_queue=prior.request_queue.slice(1);
      if(updated.request_queue.length){
        updated.state='intake';
        updated.input_version=updated.version;
        updated.current_input_ref=updated.request_queue[0].input;
        updated.current_input_identity=updated.request_queue[0].identity;
        updated.turn_ref=updated.request_queue[0].host_ref;
      }
    }
    rememberNotices(updated,{...updated,receipt},event,registration);
    commitTurn(file,updated,event.chat,undefined,undefined,
      {event:'record',subject:event.subject,request_id:event.request_id,from:prior.state,relation:event.relation,phase:receipt.phase,
        disposition:receipt.request_disposition,phase_status:receipt.phase_status});
    return {...updated,status:'record_accepted',receipt,...(updated.input_assessment&&{input_assessment_status:'recorded'})};
  };
  // Healthy read-only observations need no exclusive lock. Repair still serializes.
  if(observeOnly&&!event.budget&&!event.outcome)try{return observe(true);}catch{/* Fall back to the serialized path. */}
  const result=locked(historyLock(location),observe,stopEvents.includes(event.event)?[]:[4,9,17]);
  if(result.status==='busy'&&native&&stopEvents.includes(event.event)&&!event.stop_check){
    const sessionEnd=event.event==='session_end';
    try {
      const file=sessionStateFile(location,key),observed=readSession(file,false);
      const attributed=registration.session_event;
      if(!sessionWriter(observed,registration)||observed.session_identity!==event.chat||
        attributed&&(attributed.identityConflict||observed.conversation_binding?.native_ref!==attributed.native))
        return {state:'intake',status:'session_binding_required'};
      const folder=directory(path.dirname(file),true);
      const turn=terminalTurn(event,observed)??(event.origin==='user'&&event.turn_ref===undefined&&event.turn===undefined?observed.sequence:undefined);
      if(!sessionEnd&&event.terminal?.finality==='definitive'&&(turn===undefined||turn>observed.sequence||
        turn===observed.sequence&&observed.input_order&&!orderedBefore(observed.input_order,event.event_order)))
        return {...result,history_reason:'terminal_order_unverified'};
      const earlier=turn&&turn<observed.sequence;
      const suffix=event.terminal?.finality==='definitive'?'-final':'';
      const interrupted=event.event==='turn_interrupted';
      if(interrupted&&(!turn||turn>observed.sequence||turn===observed.sequence&&!orderedBefore(observed.input_order,event.event_order)))
        return {...result,history_reason:'interruption_attribution_unverified'};
      const target=sessionEnd?pendingSessionEnd(location,key):path.join(folder,earlier?
        'late-end-'+turn+suffix+'.json':interrupted?'pending-interruption.json':'pending-end'+suffix+'.json');
      const evidence=sessionEnd?{end_ref:event.end_ref}:{turn,origin:interrupted?'user':event.origin,response_delivery:event.response_delivery,
        terminal:event.terminal,event_order:event.event_order,...(interrupted&&{interruption:{ref:event.interruption_ref,order:event.event_order}})};
      fs.writeFileSync(target,JSON.stringify({...evidence,binding:terminalBinding(observed,event.chat)}),{flag:'wx',mode:0o600});
    }
    catch (error) { if(error.code!=='EEXIST') throw error; }
  }
  return result.status==='busy'?{...result,history_reason:'history_state_busy'}:result;
}
function messageObligations(chat,event,registration){
  if(stopEvents.includes(event.event)||chat.turn_state?.continuation_permitted===false||chat.turn_state?.state==='interrupted')return [];
  const notices=[];
  const add=(kind,timing,facts={},disposition='continue')=>{
    const subject=event.subject??event.gate?.classification?.subject;
    const reference=event.request_id??event.outcome?.attempt??event.gate?.attempt??chat.current_input_ref;
    const request=chat.subjects?.find(item=>item.subject===subject&&item.turn===chat.sequence);
    notices.push({id:hash(JSON.stringify([registration.installation_uid,event.chat,chat.sequence,request?.request_revision??chat.version,kind,subject,reference,facts])),
      kind,timing,audience:'user',turn:chat.sequence??0,revision:chat.version??0,subject,reference,disposition,facts,
      request_revision:request?.request_revision,input:request?.input});
  };
  if(event.event==='session_open'&&(chat.sequence===0||event.resumption)||event.event==='prompt'&&chat.combinedOpening)
    add('entry','before_next_action');
  if(event.event==='record'&&chat.receipt?.disposition==='accepted'&&!chat.receipt.replayed){
    add('classification','before_dependent_work',{level:event.level,state:event.state,facets:event.facets});
    const knowledge=chat.receipt.knowledge,plan=knowledge?.plan,readiness=knowledge?.plan_readiness;
    if(event.state==='planning'&&chat.receipt.phase==='meeting')
      add('meeting_review','before_plan_readiness',{plan:plan?.identity,version:plan?.version,
        findings:readiness?.errors?.filter(row=>row.item?.startsWith('plan.meeting')).map(row=>row.item)});
  }
  if(chat.assertion_result?.disposition==='correct_or_replan')
    add('correction','before_correction',{assertions:chat.assertion_result.identity},'correct_or_replan');
  if(event.event==='admission'&&chat.admission?.decision==='hold')
    add('hold','before_dependent_work',{reason:chat.admission.reason},'wait');
  if(event.event==='operation_completion'&&chat.outcome_status==='recorded')
    add('outcome','on_observation',{status:event.outcome.status,evidence:event.outcome.receipt});
  for(const entry of pendingContinuity(chat))
    add('continuity','before_ordinary_work',{obligation:entry.id,reason:entry.reason,
      choices:entry.decision?undefined:entry.options},'wait');
  return notices;
}
function rememberNotices(state,view,event,registration){
  if(!state.session_identity||!registration.notice_observation_supported)return;
  const incoming=messageObligations(view,event,registration).filter(item=>item.kind!=='continuity');
  if(!incoming.length)return;
  const retained=state.message_notices??[];
  const fresh=incoming.filter(item=>!retained.some(old=>old.id===item.id)).map(item=>({...item,due_at:Date.now()}));
  if(fresh.length){
    const live=retained.filter(item=>item.observations?.presented?
      item.observations.presented.observer&&['plan_explanation','plan_presentation'].includes(item.kind)&&
        state.subjects?.some(subject=>!requestTerminal(subject)&&subject.subject===item.subject&&
          subject.work_item===item.facts.work_item&&subject.knowledge?.plan?.identity===item.facts.plan):
      noticeCurrent(state,item));
    if(live.length+fresh.length>24)throw sessionFailure('notice_capacity',{reason:'required_messages_pending'});
    const history=retained.filter(item=>!live.includes(item));
    const room=24-live.length-fresh.length;
    state.message_notices=[...(room?history.slice(-room):[]),...live,...fresh];
  }
  return fresh.length>0;
}
function assertionSummary(chat){
  return chat.assertion_reviews?.slice(-16).map(entry=>{
    const subject=chat.subjects.find(row=>row.subject===entry.subject&&row.turn===chat.sequence);
    const current=subject&&!requestTerminal(subject)&&entry.input===chat.current_input_ref&&
      (entry.evaluated_request_revision??entry.evaluated_version)===(subject.request_revision??chat.version);
    return {subject:entry.subject,turn:entry.turn,input:entry.input,plan:entry.plan,identity:entry.identity,
      assertions:entry.definitions.map(row=>row.id),revisions:entry.revisions,evaluated_version:entry.evaluated_version,
      outcome:current?entry.outcome:'reassessment_required'};
  });
}
function sharedInstructions(scope, registration, config, snapshot=workspaceConfiguration().read(scope.root)) {
  const state = (name,records=[])=>({state:name,records});
  function organizationLayer(root) {
    const locator = registration.instruction_sources?.organization;
    if (locator === null) return state('confirmed_absent');
    if (typeof locator !== 'string' || !path.isAbsolute(locator) || !inside(root,locator) ||
        samePath(path.resolve(locator),root) || /(?:^|[\\/])(?:\.git|credentials|authentication|secrets|\.ssh|\.env)(?:[\\/]|$)/i.test(locator)) return state('unknown');
    try {
      directory(path.dirname(locator));
      const file = fs.lstatSync(locator);
      if (file.isDirectory()) {
        directory(locator);
        const names = fs.readdirSync(locator).filter(entry=>entry.endsWith('.json')).sort();
        if (names.length > 32) return state('unknown');
        return state('found',names.map(entry=>read(path.join(locator,entry))));
      }
      const records = read(locator);
      return Array.isArray(records) && records.length <= 32 ? state('found',records) : state('unknown');
    } catch (error) { return state(error.code === 'ENOENT' ? 'confirmed_absent' : 'inaccessible'); }
  }
  const configuration=workspaceConfiguration();
  const layers = {organization:organizationLayer(scope.operations),workspace:configuration.instructions(snapshot)};
  const canonical=reference=>{
    const target=path.resolve(scope.operations,reference);
    if(path.isAbsolute(reference)||!inside(scope.operations,target)||samePath(scope.operations,target))return false;
    try{directory(path.dirname(target));return fs.lstatSync(target).isFile()&&pathPolicy.aliasFree(target);}catch{return false;}
  };
  const set=composeRuntimeInstructions({layers,canonical,contractIds:config.contract_ids,sourceIdentity:config.source_binding.source_identity,sha:bytes=>'sha256:'+hash(bytes)});
  return {status:set.complete?(set.conflicts.length?'conflict':'available'):'incomplete',identity:set.identity,layers:set.layers,
    conflicts:set.conflicts,notices:[
      ...Object.entries(set.layers).filter(([,state])=>state==='unknown'||state==='inaccessible').map(([layer,state])=>({code:'instructions_layer_unavailable',layer,state})),
      ...set.conflicts.map(id=>({code:'instruction_conflict',id}))],
    organization_identity:'sha256:'+hash(JSON.stringify({state:set.layers.organization,records:set.records.organization})),workspace_identity:'sha256:'+hash(JSON.stringify({state:set.layers.workspace,records:set.records.workspace})),organization:set.records.organization,workspace:set.records.workspace};
}

function adoptionContext(scope, registration, target, source, ownedConfiguration) {
  const distribution=path.join(scope.checkout,'dist');
  const guide=path.join(distribution,'bootstrap.md');
  const procedure=guide+'#runtime-adoption';
  const context={target,procedure,status:'runtime_reconciliation_required'};
  try {
    directory(distribution);directory(path.dirname(guide));
    pathPolicy.inspect(guide,'adoption.guide','file');
    const info=fs.lstatSync(guide);
    if(info.nlink!==1||info.size>acquisition.bounds.extent)throw Error('installation_contract_unavailable');
    const text=fs.readFileSync(guide,'utf8');
    if((text.match(/^<a id="runtime-adoption"><\/a>\r?$/gm)??[]).length!==1)throw Error('installation_contract_unavailable');
    const binding=parseContract(text,'release-binding');
    if(binding?.format!==1||binding.release!=='1.0.0'||binding.source_binding?.kind!=='source_content'||
        !/^sha256:[a-f0-9]{64}$/.test(binding.source_binding.source_identity))throw Error('installation_contract_unavailable');
    if(binding.source_binding.source_identity!==source)return {...context,status:'controller_reload_required',instruction:'Load the verified candidate controller before dependent work.'};
  } catch {return {...context,status:'adoption_procedure_unavailable',instruction:'Verify the selected installation package before dependent work.'};}
  const verified=ownedConfiguration?.document?.adoption?.verified;
  const binding=verified?.execution;
  if(ownedConfiguration?.document?.runtime?.installation_uid===registration.installation_uid&&
    ownedConfiguration.document.runtime.runtime_name===registration.runtime_name&&verified?.revision===target&&verified.current_authority===true&&
    typeof verified.evidence_ref==='string'&&verified.evidence_ref.trim()&&binding?.interface===interfaceVersion&&binding.source_identity===source&&
    /^[a-f0-9]{64}$/.test(binding.adapter_identity)&&binding.adapter_identity===registration.session_writer&&typeof binding.route_observation==='string'&&binding.route_observation.trim()){
    return {...context,status:'owned_checkpoint_reports_target',instruction:'Reuse the owned adoption evidence only while its governing dependencies remain current.'};
  }
  return {...context,instruction:'Verify the current runtime binding and complete the applicable installation checks before dependent work. Preserve peer checkpoints.'};
}
function makeController(config, synchronize = gitSynchronize, runConfig = spawnSync) {
  function validateReceipt(prior,event,file,subject,inventory) {
    const {gate}=event,receipt=gate.context_receipt;
    if(!fields(receipt,['surfaces','response_id','version','attempt','action','authority','observation','facets','components','receiver','coverage','effect_identity'])||
       receipt.version!==prior.version||receipt.attempt!==gate.attempt||receipt.action!==(gate.action??null)||
       receipt.effect_identity!==admittedEffect(gate)||
       receipt.authority!==gate.authority||!id(receipt.observation)||!Array.isArray(receipt.facets)||receipt.facets.length>8||
       new Set(receipt.facets).size!==receipt.facets.length||receipt.facets.some(facet=>!config.facets.includes(facet))||
       !evidenceObject(receipt.components)||!fields(receipt.receiver,['installation_uid','chat','turn','availability'])||
       receipt.receiver.installation_uid!==prior.receipts.find(entry=>entry.request_id===gate.classification?.request_id)?.receipt.installation_uid||
       receipt.receiver.chat!==event.chat||receipt.receiver.turn!==prior.sequence||receipt.receiver.availability!=='verified_current')return false;
    // The independently discovered inventory belongs to registration. An event
    // can report observations but cannot delete an expected pointer.
    if(!source||inventory?.source!==source||!id(inventory.discovery)||!Array.isArray(inventory.instances)||
       !['A','B'].every(kind=>inventory.instances.some(item=>item?.kind===kind))||
       !Array.isArray(receipt.surfaces)||receipt.surfaces.length!==inventory.instances.length||
       new Set(inventory.instances.map(item=>item?.id)).size!==inventory.instances.length)return false;
    for(const item of inventory.instances){
      if(!item||!id(item.id)||!['A','B','C'].includes(item.kind)||!id(item.scope)||!Number.isSafeInteger(item.precedence))return false;
      const row=receipt.surfaces.find(value=>value?.id===item.id);
      if(!fields(row,['id','kind','scope','precedence','source','discovery','policy','observation','availability'])||
         row.kind!==item.kind||row.scope!==item.scope||row.precedence!==item.precedence||row.source!==source||
         row.discovery!==inventory.discovery||row.policy!==config.delivery_policy?.content_identity||
         !id(row.observation)||row.availability!=='verified_current')return false;
    }
    const target=prior.responses?.find(entry=>entry.response_id===receipt.response_id&&!entry.historical);
    const decisionIdentity=decisionStateIdentity(prior);
    const applicableTarget=entry=>entry&&!entry.historical&&entry.event!=='admission'&&['available','record_accepted'].includes(entry.status)&&
      entry.turn===prior.sequence&&entry.version===prior.version&&entry.decision_identity===decisionIdentity&&entry.receipt_scope;
    if(!applicableTarget(target))return false;
    const latest=prior.responses?.findLast(applicableTarget);
    if(latest?.receipt_scope!==target.receipt_scope||latest?.context_generation!==target.context_generation)return false;
    let protection;
    try {
      const current=target.turn?readTurn(file,target.turn):prior.opening_context;
      const view=findRequestResponse(current,target.response_id);
      if(!view?.protection||acquisition.identity(acquisition.encode({context:view.context,protection:view.protection}))!==target.content_identity||
          acquisition.identity(JSON.stringify(view.protection.components))!==target.receipt_scope)return false;
      protection=view.protection;
    } catch { return false; }
    const expected={...protection.components};
    if (!subject||[...subject.facets,...gate.effect_scope.facets].some(facet=>!receipt.facets.includes(facet))) return false;
    if(!expected.brief)return false;
    const keys=Object.keys(expected);
    const coverage=Object.fromEntries(keys.map(key=>[key,protection.descriptors[key]?.total_bytes]));
    return coverage&&fields(receipt.coverage,keys)&&fields(receipt.components,keys)&&Object.entries(expected).every(([key,value])=>
      typeof value==='string'&&receipt.components[key]===value&&Number.isSafeInteger(coverage[key])&&coverage[key]>0&&receipt.coverage[key]===coverage[key]);
  }
  function compose(registration, event, now = new Date(), native = false, ownedConfiguration) {
    let result = {status:'available',state:'intake',history:[],freshness:{status:'not_applicable'},event_kind:event?.event,
    };
    try {
      if (registration.lifecycle !== 'active') {
        if(registration.lifecycle==='bootstrapping'&&event?.event!=='snapshot'){
          try {
            const scope=workspace(registration);
            result.workspace={root:scope.root,cwd:scope.root,checkout:scope.checkout,operations:scope.operations};
            result.workspace_tools=workspaceTools(scope.common,config.workspace_tools);
            const configuration=workspaceConfiguration().read(scope.root);
            result.presentation=presentationPolicy(configuration.record);
            result.instructions=sharedInstructions(scope,registration,config,configuration);
          }
          catch{result.instructions={status:'unavailable',mandatory:{source_identity:config.source_binding?.source_identity??'unknown',prior:'verification_unavailable',status:'verification_unavailable',basis:'Generated workspace verification unavailable; resolve the selected initial target and authorized local prerequisites without claiming adoption.'}};}
        }
        return response({...result,status:'bootstrap_or_inactive'});
      }
      const scope = workspace(registration);
      registration={...registration,project_root:scope.root,owned_scope:scope.owned};
      ownedConfiguration??=guidance.readConfiguration(scope.owned);
      if(registration.instruction_sources){
        const sources={...registration.instruction_sources};
        if(Object.hasOwn(sources,'organization')&&sources.organization!==null)sources.organization=pathPolicy.resolve(sources.organization,'registration.instruction_sources.organization',scope.mappings);
        registration={...registration,instruction_sources:sources};
      }
      const cwd = directory(event?.cwd ?? scope.root,false,'cwd',scope.mappings);
      if (!inside(scope.root,cwd)) throw pathPolicy.failure('wrong_workspace','cwd','workspace_containment');
      result.workspace = {root:scope.root,cwd,checkout:scope.checkout,operations:scope.operations};
      result.workspace_tools=workspaceTools(scope.common,config.workspace_tools);
      result.binding = {interface:interfaceVersion,installation_uid:registration.installation_uid,chat:id(event?.chat)?event.chat:undefined,
        registration:path.join(scope.owned,'configuration.json'),adapter:path.join(scope.owned,'oop-runtime-adapter.js'),
        controller:path.join(scope.checkout,'dist','oop-controller.js'),interpreter:result.workspace_tools.nodejs?.executable??null};
      const invalid = validateEvent(event,config.facets,native);
      if (invalid) return response({...result,status:invalid.code,diagnostic:{code:invalid.code,items:invalid.items,remedy:invalid.code==='knowledge_declaration_missing'?knowledgeChecks.remedy(invalid.code):
        'Correct exactly the fields listed in items, then resubmit with a fresh request_id. Use snapshot to recover current state. Do not infer acceptance.'}});
      if (!native&&['admission','continuity_delivery','notice_delivery','session_end'].includes(event.event)) return response({...result,status:'invalid_event'});
      if (registration.filesystem_local !== true) return response({...result,status:'local_coordination_unavailable'});
      if (['session_open','prompt'].includes(event.event)) {
        try { result.freshness = freshness(scope,now,synchronize,result.workspace_tools.git); }
        catch { result.freshness = {status:'unavailable'}; }
      }
      const configuration=workspaceConfiguration().read(scope.root);
      if (['operation_entry','operation_completion','snapshot','record','assertions','admission','input_assessment'].includes(event.event)) {
        result.freshness=freshnessView(configuration.record?.source?.daily,configuration.state==='found'&&!configuration.record.source?'unsupported':'unavailable');
      }
      result.presentation=presentationPolicy(configuration.record);
      if (['session_open','prompt','operation_entry','operation_completion'].includes(event.event)) {
        try { result.operations_binding = operationsBinding(scope,registration,result.workspace_tools.git,configuration.record?.operations); }
        catch { result.operations_binding = {status:'unavailable',reason:'check_failed'}; }
      }
      const chat = conversation(scope,event,config.facets,native,registration,validateReceipt,now,config.source_binding.source_identity);
      result = {...result,state:chat.state ?? 'intake',turn:chat.sequence,version:chat.version,history:chat.history ?? [],
        ...(registration.request_storage&&{request_storage:true}),
        subjects:chat.subjects ?? [],receipts:chat.receipts?.map(entry=>entry.receipt) ?? [],receipt:chat.receipt,
        ...(chat.finalization&&{finalization:chat.finalization}),...(chat.handoff&&{handoff:chat.handoff}),
        ...(event.event==='replace_request'&&chat.request_replacement&&{request_replacement:chat.request_replacement}),
        ...(registration.request_storage&&chat.deferred_requests?.length&&{deferred_requests:chat.deferred_requests}),
        ...(registration.request_storage&&chat.request_queue?.length&&{pending_inputs:chat.request_queue.map(({text,...item})=>item),
          queued_followup:queuedFollowup(chat),
          ...(event.event==='snapshot'&&{pending_prompt:chat.request_queue[0].text})}),
        ...(registration.admission_paths?.length&&{decision_identity:decisionStateIdentity(chat)}),
        ...(chat.replayed_submission&&{replayed_submission:true,input_replay:chat.input_replay}),input_correlation:chat.input_correlation,
        ...(chat.receipt?.disposition==='accepted'&&{assessment:{classification:'accepted',receiver:'pending',
          action:registration.availability?.action??'unverified',completion:registration.availability?.completion??'unverified',
          decision:'not_evaluated',effect:'not_attested'}}),
        ...(chat.interactions?.length?{interactions:chat.interactions}:{}),
        status:chat.status ?? 'available',...(chat.diagnostic?{diagnostic:chat.diagnostic}:{}),
        ...(Array.isArray(chat.errors)&&chat.errors.length?{session_errors:chat.errors.slice(-retention.errors)}:{}),
        // UX-09: report a non-active turn and a stopped previous turn; an active turn adds no bytes.
        ...(chat.turn_state&&(chat.turn_state.state!=='active'||chat.turn_state.stop_check||chat.turn_state.stop_check_hold||event.admission_context===true)?{turn_state:chat.turn_state}:{}),...(chat.prior_turn?{prior_turn:chat.prior_turn}:{}),
        ...(chat.response_event&&{response_event:chat.response_event})};
      if (chat.status==='busy') result.diagnostic={code:'busy',reason:chat.history_reason,message:'OOP controller diagnostic: session state is busy.',
        remedy:'Group equivalent occurrences, then reconcile owned state and correlated receipts. Preserve live or unverifiable locks.'};
      const pending=pendingContinuity(chat);
      if (pending.length) result.continuity_obligations=pending;
      if (event.event==='snapshot'&&chat.continuity_obligations?.length)
        result.continuity_receipts=chat.continuity_obligations.filter(continuityClosed);
      result.admission=chat.admission;
      if(chat.session_end)result.session_end={...chat.session_end,state:chat.session_ended?'ended':'resumed'};
      if(chat.session_identity&&chat.sequence)result.knowledge_input_reference=knowledgeChecks.inputReference(event.chat,chat.sequence,chat.current_input_ref);
      if(chat.assertion_result)result.assertion_result=chat.assertion_result;
      if(chat.session_identity)result.assertion_reviews=assertionSummary(chat);
      result.delivery_status=chat.delivery_status;
      result.notice_status=chat.notice_status;
      result.input_assessment_status=chat.input_assessment_status;
      const currentView=event.event==='snapshot'||chat.session_identity&&['record','input_assessment'].includes(event.event);
      if(currentView&&chat.input_assessment&&chat.input_assessment.input===chat.current_input_ref)
        result.input_assessment={input_ref:result.knowledge_input_reference,acts:chat.input_assessment.acts,unchanged:chat.input_assessment.unchanged};
      if(currentView&&chat.message_notices?.length)
        result.notice_receipts=chat.message_notices.filter(item=>item.turn===chat.sequence).map(item=>
          ({id:item.id,kind:item.kind,observations:item.observations,eligibility:noticeCurrent(chat,item)?'current':'historical'}));
      result.outcome_status=chat.outcome_status;
      if(currentView&&chat.action_outcomes?.length)result.action_outcomes=chat.action_outcomes;
      if(currentView&&chat.effect_bindings?.length)result.effect_bindings=chat.effect_bindings;
      const reservePending=pending.filter(item=>item.reason==='reserve');
      const measured=chat.capacity_observations?.findLast(actualExhaustion)??chat.continuity_observation??chat.capacity_observations?.at(-1);
      if (measured) {
        const {due,...evidence}=measured;
        const hold=reservePending.length>0||capacityExhausted(chat);
        result.continuity={...evidence,due,hold,...(hold&&{instruction:reserveInstruction(reservePending)})};
      } else if (chat.continuity_reserve) {
        const retained=pending.find(item=>item.id===chat.continuity_reserve) ??
          chat.continuity_obligations?.find(item=>item.id===chat.continuity_reserve);
        if (retained) {
          const {basis,observation_ref,remaining_percent,threshold,signal}=retained;
          result.continuity={basis,observation_ref,remaining_percent,threshold,signal,due:true,instruction:reserveInstruction(reservePending)};
        }
      }
      const notices=messageObligations(chat,event,registration);
      if(notices.length){
        result.notice_requirement=notices[0];
        if(chat.session_identity)result.notice_observation=registration.notice_observation_supported?'available':'unverified';
      }
      if(notices.length>1)result.notice_obligations=notices;
      if (native && event.publication!==undefined && result.status==='available' && chat.turn_state?.state==='active') {
        result.publication=publicationContext(event.publication);
      }
      if (!stopEvents.includes(event.event)) {
        try {
          result.instructions = sharedInstructions(scope,registration,config,configuration);
          result.tool_instructions=guidance.discover(scope,registration,ownedConfiguration,[...config.contract_ids,...(result.instructions.workspace??[]).map(record=>record.id)],result.instructions.organization??[]);
        }
        catch { result.instructions = {status:'unavailable'}; }
      }
      if (result.freshness.status === 'synchronized') {
        result.adoption = adoptionContext(scope,registration,result.freshness.target,config.source_binding.source_identity,ownedConfiguration);
      }
    } catch (error) { result.diagnostic=pathPolicy.diagnostic(error) ?? sessionDiagnostic(error) ?? {code:'context_unavailable',remedy:'Reconcile the owned registration, local paths and session store under current repair authority. Preserve safe active state; never claim acceptance or bypass host consent.'}; result.status=result.diagnostic.code==='turn_checkpoint_unavailable'?'turn_checkpoint_unavailable':'context_unavailable'; }
    return response(result);
  }
  function inspectHandoff(registration,event) {
    if(registration.lifecycle!=='active'||registration.filesystem_local!==true||
        !fields(event,['event','artifact'])||!handoffFilename(event.artifact,'.md'))throw Error('handoff_evidence_invalid');
    const scope=workspace(registration);
    const folder=directory(path.join(scope.owned,'handoffs'),false);
    const artifact=path.join(folder,event.artifact);
    pathPolicy.inspect(artifact,'handoff_artifact','file');
    const pack=handoffPackage();
    const {manifest,entries}=pack.verify(pack.checkedText(pack.readFile(artifact)));
    const evidence=path.join(folder,'evidence-'+manifest.archive.identity.slice(7));
    if(!fs.existsSync(evidence)){
      const temporary=fs.mkdtempSync(path.join(folder,'.evidence-'));
      try{
        for(const entry of entries)fs.writeFileSync(path.join(temporary,entry.name),entry.data,{flag:'wx',mode:0o600});
        try{fs.renameSync(temporary,evidence);}catch(e){if(!fs.existsSync(evidence))throw e;}
      }finally{
        if(fs.existsSync(temporary)){
          for(const entry of entries)fs.rmSync(path.join(temporary,entry.name),{force:true});
          fs.rmdirSync(temporary);
        }
      }
    }
    directory(evidence,false);
    const names=fs.readdirSync(evidence);
    if(names.length!==entries.length)throw Error('handoff_evidence_invalid');
    for(const entry of entries){
      const file=path.join(evidence,entry.name);
      pathPolicy.inspect(file,'handoff_evidence','file');
      if(!pack.readFile(file,entry.data.length).equals(entry.data))throw Error('handoff_evidence_invalid');
    }
    return {status:'verified_package',artifact,evidence,manifest,
      instruction:'Read the chat history and every listed source request together before independently validating destination intake.'};
  }
  function ensureSession(owned,chat,registration){
    if(!id(chat)||registration?.lifecycle!=='active'||registration.filesystem_local!==true||
        !registration.session_writer||registration.session_event?.identityConflict||workspace(registration).owned!==owned)return undefined;
    if(registration.request_storage)return undefined;
    const location=path.join(owned,'sessions');
    return locked(historyLock(location),()=>{
      const now=new Date(),key=sessionKey(chat);
      const file=sessionStateFile(location,key,true,now);
      if(!fs.existsSync(file))saveSession(file,initialSession(chat,registration,now,registration.session_event?.native??chat));
      return {file};
    },[4,9,17]);
  }
  function briefTransitions(state,message,subjects){
    const request=state.sequence,expected_version=state.version;
    const procedure=message.procedure??{};
    const invocation=procedure.submission?.invocation;
    const chat=message.binding?.chat??state.session_identity;
    const active=state.turn_state?.state==='active'&&state.turn_state.continuation_permitted!==false;
    const intake={state:'intake',conditions:['Receive an eligible new user prompt through enforcement.'],
      command:'enforcement',payload_fields:['event','chat','session_ref','cwd','prompt_text'],
      optional_fields:['turn_ref','submission_ref','durable_transcript']};
    if(!active)return {subjects:[],next_input:intake};
    const followup=queuedFollowup(state);
    const rows=followup?state.subjects.filter(subject=>subject.turn===request&&!requestTerminal(subject)):[...subjects];
    if(!rows.length||state.state==='intake'&&!followup)rows.push(null);
    const governedConditions={
      execution:'Resume an existing governed work item only with an exact owned record and a validated plan that still passes plan checks.',
      verification:'Resume an existing governed work item only with an exact owned record, a valid approved plan, recorded execution and no planned knowledge steps.'
    };
    const transitions=rows.map(subject=>{
      const from=subject?.state??'intake';
      const routes=recordDestinations(from,Boolean(subject)).filter(to=>!followup||to!=='intake').map(to=>({to}));
      if(!subject&&routes.some(route=>route.to==='planning'))
        routes.push(...[...managedLevels].map(governedLevel=>({to:'planning',governedLevel})));
      if(subject&&from!=='planning')routes.push({to:'planning',changedScope:true});
      const destinations=routes.filter(route=>route.to!=='execution'||!subject||!governedRecord(subject)||subject.phase==='approved').map(({to,governedLevel,governedContinuation,changedScope})=>{
        if(to==='intake')return intake;
        const level=subject?.level??governedLevel??(governedContinuation?'G2':to==='inquiry'?'G0':'G1');
        const facets=subject?.facets??[to==='inquiry'?'information':({G2:'managed_change',G3:'external_effect',G4:'sensitive_effect'}[governedLevel]??'local_write')];
        const payload={event:'record',chat,request,expected_version,request_id:'record-'+request+'-'+expected_version+'-'+to+(governedLevel?'-'+governedLevel.toLowerCase():''),
          subject:subject?.subject??'classify-new-subject',state:to,phase:requestPhases[to],level,
          related_ticket:subject?.related_ticket??Boolean(governedContinuation),facets,
          relation:changedScope?'scope_change':subject||governedContinuation||followup?'continuation':'independent'};
        if(changedScope){
          payload.phase='requirements';
          payload.act_ref='changed-act';
        }else if(subject?.act_ref&&!followup)payload.act_ref=subject.act_ref;
        if(!changedScope&&subject&&to==='planning'&&governedRecord(subject))payload.phase=subject.phase;
        const conditions=[governedContinuation?governedConditions[to]:changedScope?
          'Use a new current input or a distinct current act that changes the existing requirements. Reopen planning at requirements.':
          states[from].next[to]??'Update the current subject without changing its state.'];
        if(governedLevel){
          payload.phase='meeting';
          conditions.push('Bind the work item, domains and current knowledge record. Begin or resume the meeting before requesting design.');
        }
        if(subject&&governedRecord(subject)&&changedScope){
          payload.phase='meeting';
          conditions.push('Record the changed requirements and reopen the meeting on the affected scope. Prior approval cannot cover the change.');
        }
        if(subject&&governedRecord(subject)&&['execution','verification'].includes(to)){
          conditions.push('Use the exact current validated plan with a recorded owner approval for its identity. Recheck all applicable knowledge and evidence.');
          if(to==='verification')conditions.push('Finish the authorized implementation and reconcile actual effects. Account for all required knowledge steps.');
        }
        const required_fields=Object.keys(payload);
        const prerequisites=[];
        if(['execution','verification'].includes(to)){
          if(state.request_queue?.length)conditions.push('Classify every queued input before recording this transition.');
          if(level==='G1'){
            conditions.push('Prepare current G1 assertions for the same subject, input and scope.');
            prerequisites.push({command:'assertions',invocation:procedure.assertions?.invocation,
              payload:{event:'assertions',chat,request,expected_version,subject:payload.subject,phase:'prepare',
                requirements:['requirement-id'],definitions:[{id:'assertion-id',requirement:'requirement-id',
                  expected:'observable expected outcome',scope:'affected scope',evidence:'verification evidence',
                  failure:'action if the assertion fails'}]}});
          }
        }
        if(governedRecord(payload)){
          conditions.push('Verify the work item, domains and current knowledge declaration. Resolve any phase dependency before acting.');
          required_fields.push('work_item','domains','knowledge');
          payload.work_item=subject?.work_item??'<work-item>';
          payload.domains=subject?.domains??['<domain>'];
          payload.knowledge={format:1,record_ref:'<operations-relative locator>',record_identity:'<exact identity>',profiles:[]};
        }
        return {state:to,conditions,command:'record',invocation,payload,required_fields,
          ...(prerequisites.length&&{prerequisites})};
      });
      const base=destinations.find(route=>route.state==='planning'&&route.payload?.relation!=='scope_change');
      const phases=subject&&base?.payload.knowledge?({meeting:['design'],design:['approval'],approval:['approved','revision'],
        revision:['design','meeting']}[subject.phase]??[]):[];
      const phaseConditions={
        meeting:'Reopen the meeting if the revision changes scope, risk, assumptions or applicable perspectives. Keep the prior plan, decision and feedback.',
        design:'Complete and record the Super KP and specialist meeting for the current scope before entering design. For a revision within the same assumptions, incorporate the feedback into a successor draft and bind the meeting to that version.',
        approval:'Require a reviewed draft that passes plan readiness. Confirm the controller accepted the approval phase before requesting the owner decision on that exact version. Asking for approval does not record approval.',
        approved:'Require a new attributable owner decision for the exact plan awaiting approval. The work item must carry a validated plan whose validation references that decision input.',
        revision:'Require a new attributable owner revision request for the exact plan awaiting approval. Keep the plan in draft and record nonempty feedback before designing a successor.'
      };
      for(const phase of phases){
        const candidate={...base,state:phase,conditions:[phaseConditions[phase]],payload:{...base.payload,phase,request_id:base.payload.request_id+'-'+phase}};
        if(['approved','revision'].includes(phase)){
          if(!subject.knowledge.plan)continue;
          if(!followup)candidate.conditions.push('For an in-turn decision, bind the actual answered interaction and replace input_ref with its attributable response reference. Otherwise wait for the owner prompt and acquire the new brief before submitting.');
          candidate.payload.plan_decision={plan_identity:subject.knowledge.plan.identity,
            input_ref:message.knowledge_input?.reference??'<exact decision input reference>',
            outcome:phase==='approved'?'approved':'revise',...(phase==='revision'&&{feedback:'<owner feedback>'})};
          candidate.required_fields=[...base.required_fields,'phase','plan_decision'];
        }
        destinations.push(candidate);
      }
      return {subject:subject?.subject??null,state:from,...(subject?.phase&&{phase:subject.phase}),
        ...(subject?.phase_dependency&&{phase_dependency:subject.phase_dependency}),destinations};
    });
    if(followup)return {subjects:transitions,queued_input:{input_ref:state.current_input_ref,
      continue:{command:'record',relations:['continuation','clarification','correction','scope_change'],
        rule:'Use the record action for the existing subject from the current brief. Select the relation matching the new input and record changed scope before dependent work.'},
      replace:{command:'replace_request',invocation:procedure.replace_request?.invocation,
        conditions:['The queued prompt supersedes the whole active request. The replacement starts in intake and must be classified separately.'],
        payload:{event:'replace_request',chat,request,expected_version,input_ref:state.current_input_ref,
          reason:'State why this prompt supersedes the current request.'}}}};
    const finalize=procedure.finalize;
    const canAttemptClosure=subjects.length>0&&subjects.every(subject=>
      ['inquiry','verification'].includes(subject.state)&&subject.phase_status!=='blocked');
    return {subjects:transitions,...(canAttemptClosure&&finalize?.input&&{finalize:{state:'closed',command:'finalize',
      invocation:finalize.invocation,payload:finalize.input,
      conditions:['Classify queued inputs and finish required verification.',
        'Resolve current assertions, outstanding effects and governed prerequisites before proposing completion.'],
      acceptance:'Close only when context.finalization.decision is release. If it is block, use its reason and the current brief to reconcile the missing evidence.'}})};
  }

  function briefActions(state,message,subjects,assertions){
    const procedure=message.procedure;
    const chat=message.binding?.chat??state.session_identity;
    const request=state.sequence,expected_version=state.version;
    const snapshot={command:'snapshot',invocation:procedure.snapshot.invocation,payload:procedure.snapshot.input,
      conditions:['After a lost, stale or uncertain response, read the current snapshot before retrying.'],
      acceptance:'Correlate the retained receipt by request_id, subject and submitted payload. If accepted, use that revision without repeating the action. Replay only the identical payload with the same request_id when recovery justifies a retry. Missing retained evidence is not proof of failure.'};
    const actions={snapshot,diagnose:{command:'diagnose',invocation:procedure.diagnose.invocation,payload:procedure.diagnose.input,
      conditions:['Use for an unresolved binding, adapter configuration or native delivery diagnostic.'],
      acceptance:'Read the reported binding and observed limitations. A diagnostic does not establish native dispatch or authority.'}};
    if(procedure.continuity&&state.turn_state?.state==='active'){
      const template={event:'continuity',chat,request,expected_version};
      actions.continuity={command:'continuity',invocation:procedure.continuity.invocation,
        payload:{...template,budget:{basis:'active_session_budget',remaining_percent:'<observed percent>',observation_ref:'<evidence reference>'}}};
      actions.continuity.transfer={...template,transfer:{input_ref:'<actual explicit transfer input reference>',
        at:'<observed epoch milliseconds>',receipt:'<attributable receipt>'}};
      const obligation=state.continuity_obligations?.find(entry=>entry.id===state.continuity_reserve);
      if(obligation){
        const evidence={obligation:obligation.id,at:'<observed epoch milliseconds>',receipt:'<attributable receipt>'};
        actions.continuity.warning={...template,delivery:{...evidence,phase:'warning'}};
        actions.continuity.question={...template,delivery:{...evidence,phase:'decision_requested',question:'<question id>',
          channel:'<in_turn or next_turn>',route_ref:'<supported interaction>',request_ref:obligation.trigger_request_ref}};
        actions.continuity.decision={...template,delivery:{...evidence,phase:'decision',question:obligation.decision_requested?.question??'<question id>',
          choice:'<stay or handoff>',input_ref:'<actual user answer reference>'}};
      }
      const selected=state.continuity_obligations?.findLast(entry=>['reserve','explicit_request'].includes(entry.reason)&&
        entry.turn===request&&!entry.superseded_by&&!entry.delivered&&entry.decision?.choice==='handoff');
      if(selected){
        actions.handoff={command:'handoff',invocation:procedure.handoff.invocation,
          payload:{event:'handoff',chat,request,expected_version,obligation:selected.id,transcript:'transcript.json'}};
        const evidence={obligation:selected.id,at:'<observed epoch milliseconds>',receipt:'<attributable receipt>',
          artifact:'<verified Markdown basename>'};
        actions.continuity.prepared={...template,delivery:{...evidence,phase:'prepared',request_ref:selected.trigger_request_ref,
          prompt_ref:'<verified Continuation Prompt reference>',review_ref:'<manifest review reference>'}};
        actions.continuity.accessible={...template,delivery:{...evidence,phase:'accessible'}};
        actions.continuity.delivered={...template,delivery:{...evidence,phase:'delivered',restart:'<observed launcher reference>'}};
      }
    }
    if(procedure.inspect_handoff)actions.inspect_handoff={command:'inspect_handoff',invocation:procedure.inspect_handoff.invocation,
      payload:{event:'inspect_handoff',artifact:'<owned Markdown filename>'}};
    const interpreter=message.binding?.interpreter;
    if(interpreter&&procedure.tickets?.validator&&(subjects.some(subject=>subject.related_ticket||governedRecord(subject))||message.publication)){
      actions.ticket=['--allocation','--prior'].map((option,index)=>({
        invocation:{executable:interpreter,args:[procedure.tickets.validator,'<ticket-file>',option,index?'<prior-ticket-file>':'<allocation-file>']},
        conditions:[index?'Validate an update against the exact prior ticket revision.':'Validate a new ticket with the authoritative allocation evidence.'],
        acceptance:'Require validator success. Publish conditionally within authority and read back the canonical record before relying on publication.'
      }));
    }
    if(state.turn_state?.state!=='active')return actions;
    const pending=state.interactions?.filter(question=>question.status==='pending'&&question.expires_at>Date.now())??[];
    actions.interaction={command:'record',invocation:procedure.submission.invocation,
      pending:{question:'<fresh-question-id>',question_turn:request,status:'pending',channel:'<in_turn|next_turn>',expires_at:'<epoch-milliseconds>'},
      outcome:{question:'<matching-question-id>',question_turn:'<recorded-question-turn>',status:'<answered|declined|cancelled>',input_ref:'<actual-answer-reference>'},
      controls:interactionControls,open_questions:pending};
    const assertionActions=[];
    for(const subject of subjects){
      if(subject.facets.includes('technical_adoption'))continue;
      const governed=governedRecord(subject);
      if(subject.level!=='G1'&&!governed||governed&&!['approved','implementation','verification'].includes(subject.phase))continue;
      const base={event:'assertions',chat,request,expected_version,subject:subject.subject};
      const review=assertions.find(item=>item.subject===subject.subject);
      const invocation=procedure.assertions.invocation;
      if(!review){
        const plan=subject.knowledge?.plan?.identity;
        if(governed&&!plan)continue;
        let definitions;
        if(governed){
          try {({planAssertions:definitions}=resolveAssertionPlan({operations:message.workspace.operations},subject));}
          catch {continue;}
          if(!Array.isArray(definitions)||!definitions.length)continue;
        }else definitions=[{id:'<assertion-id>',requirement:'<requirement-id>',expected:'<observable outcome>',
          scope:'<affected scope>',evidence:'<evidence to collect>',failure:'<action if violated>'}];
        assertionActions.push({command:'assertions',invocation,payload:{...base,phase:'prepare',...(plan&&{plan}),
          requirements:[...new Set(definitions.map(item=>item.requirement))],definitions},
          conditions:[governed?'Prepare the exact assertions from the approved current plan. Preserve their order and content.':
            'Define observable assertions for the current requirements and scope before implementation.'],
          acceptance:'Require assertion_result.disposition=prepared. Acquire the resulting brief before evaluating.'});
        continue;
      }
      assertionActions.push({command:'assertions',invocation,payload:{...base,phase:'evaluate',basis:review.identity,
        evaluations:review.revisions.map(({id,revision})=>({id,revision,outcome:'<satisfied|violated|unverified>',
          evidence:['<observed evidence reference>'],reason:'<reason>'}))},
        conditions:['Evaluate against actual observations. Use every current definition once and bind each exact assertion revision.'],
        review_outcome:assertionSummary(state).find(item=>item.subject===subject.subject)?.outcome,
        definitions:review.definitions,acceptance:'Use eligible_to_propose_completion to proceed to finalization. For correct_or_replan or evidence_required, reconcile the outcome before closing.'});
    }
    if(assertionActions.length)actions.assertions=assertionActions;
    if(state.current_input_ref&&state.input_version!==undefined&&!state.input_assessment){
      const accepted=(state.receipts??[]).map(({receipt})=>receipt).filter(receipt=>receipt.turn===request&&receipt.input===state.current_input_ref);
      const affected=new Set(accepted.flatMap(receipt=>[receipt.subject,receipt.replaces]));
      const unchanged=(state.subjects??[]).filter(subject=>subject.turn===request&&!requestTerminal(subject)&&
        subject.input!==state.current_input_ref&&!affected.has(subject.subject)).map(subject=>({subject:subject.subject,revision:subject.request_revision}));
      if(accepted.length===expected_version-state.input_version&&(unchanged.length||accepted.length>1)){
        actions.input_assessment={command:'record',invocation:procedure.submission.invocation,
          payload:{event:'input_assessment',chat,request,expected_version,input_assessment:{input_ref:message.knowledge_input.reference,
            acts:[...new Set(accepted.map(receipt=>receipt.act_ref??receipt.request_id))],unchanged}},
          conditions:['Send only after classifying the complete input. Keep only genuinely unaffected active subjects in unchanged.'],
          acceptance:'Require input_assessment_status recorded or replayed and obtain the current brief.'};
      }
    }
    return actions;
  }

  function turnBrief(file,state,message,eventName,responseId) {
    const subjects=state.subjects?.filter(subject=>subjectCurrent(state,subject))??[];
    const transitions=briefTransitions(state,message,subjects);
    const lifecycle=state.turn_state?.state??'unknown';
    const header='OOP request · request '+state.sequence+' · revision '+state.version+
      ' · state '+state.state+' · lifecycle '+lifecycle;
    const history=(state.history??[]).filter(entry=>entry.turn===state.sequence).map(entry=>entry.state);
    const visited=history.filter((entry,index)=>index===0||entry!==history[index-1]);
    const receipts=(state.receipts??[]).map(entry=>entry.receipt)
      .filter(receipt=>receipt.turn===state.sequence && receipt.disposition==='accepted');
    const assertions=(state.assertion_reviews??[]).filter(review=>review.input===state.current_input_ref&&
      subjects.some(subject=>subject.subject===review.subject&&review.scope_identity===assertionScope(subject)));
    const actions=briefActions(state,message,subjects,assertions);
    const input={request:state.sequence,revision:state.version,chat:state.session_identity,state:state.state,visited,receipts,lifecycle,actions,
      transitions,procedure:message.procedure,adoption:message.adoption,facets:subjects.flatMap(subject=>subject.facets),
      relatedTicket:subjects.some(subject=>subject.related_ticket),publication:message.publication,
      continuityDue:message.continuity?.due||Boolean(message.continuity_obligations?.length),
      pendingAssertions:eventName==='assertions_check'};
    const preambleInput={header,message,responseId,chat:state.session_identity};
    const directory=path.join(config.distribution,'brief');
    const unavailable=[];
    let body;
    try {
      const indexFile=path.join(directory,'index.json');
      if('sha256:'+hash(fs.readFileSync(indexFile))!==config.brief_index)throw Error('brief_index_mismatch');
      const index=read(indexFile,acquisition.bounds.extent);
      if(index.source_binding.source_identity!==config.source_binding.source_identity)throw Error('brief_source_mismatch');
      const rendererFile=path.join(directory,'render.js');
      if('sha256:'+hash(fs.readFileSync(rendererFile))!==index.renderer)throw Error('brief_renderer_mismatch');
      const renderer=require(rendererFile);
      body=renderer.render(directory,index,{...input,preambleInput});
    } catch {
      unavailable.push('request guidance');
      const rules=Object.fromEntries(['brief_entry','user_messages','brief_interaction','brief_continuity',
        'brief_operations','brief_alignment','brief_safeguards'].map(key=>[key,runtimeOperationalRules(key)]));
      body={preamble:renderPreamble(preambleInput,rules),orientation:'Current state: '+state.state+'.',next:'Request guidance unavailable.',
        details:['Recover the exact current request guidance before dependent work.']};
    }
    const text=[body.preamble,'ORIENTATION AND HISTORY\n'+body.orientation,
      'NEXT PATHS\n'+body.next,body.details.length?'DETAILED GUIDANCE\n'+body.details.join('\n\n'):null]
      .filter(Boolean).join('\n\n');
    return {header,header_format:1,action:body.next,text,components:{},unavailable,transitions,actions,
      input_ref:message.knowledge_input?.reference,installation_uid:message.binding?.installation_uid,
      ...(message.adoption&&{adoption:message.adoption})};
  }
  function deliver(owned,chat,output,eventName,codes=[],generation,registration) {
    const deferred=reason=>({locator:null,delivery:{mode:'state_unavailable',reason}});
    if(!id(chat))return deferred('chat_unavailable');
    const location=path.join(owned,'sessions');
    if(!fs.existsSync(location)&&(!registration?.session_writer||registration.lifecycle!=='active'))return deferred('chat_unavailable');
    const context=output.context??{};
    const stored=locked(historyLock(location),()=>{
      const now=new Date(),key=sessionKey(chat);
      let file=sessionStateFile(location,key,false,now);
      let state=readSession(file,false);
      if(!state&&eventName==='turn_interrupted')return deferred('chat_unavailable');
      if(!state&&codes.length&&!registration?.request_storage&&registration?.lifecycle==='active'&&registration.filesystem_local===true&&
          registration.session_writer&&registration.session_event?.identityConflict!==true&&workspace(registration).owned===owned){
        file=sessionStateFile(location,key,true,now);
        state=initialSession(chat,registration,now,registration.session_event?.native??chat);
        saveSession(file,state);
      }

      if(!sessionWriter(state,registration??{})||state.session_identity!==chat)return deferred('session_binding_required');
      const turn=state.sequence,revision=state.version;
      if(!codes.length&&context.turn!==undefined&&(context.turn!==turn||context.version!==revision))return deferred('current_state_advanced');
      const terminal=stopEvents.includes(eventName)||context.status==='turn_interrupted';
      const targetFile=turn?turnPath(file,turn):file;
      const previous=turn?read(targetFile,acquisition.bounds.extent):state.opening_context;
      if(turn&&(!previous||previous.session!==chat||previous.context?.current?.turn!==turn||
          previous.context.current.version!==revision))return deferred('turn_checkpoint_unavailable');
      const replayedRecord=eventName==='record'&&context.receipt?.replayed===true;
      if(replayedRecord&&(context.receipt.turn!==turn||context.receipt.version!==revision))return deferred('historical_record_receipt');
      const currentBrief=previous?.context?.brief&&previous.context.source_binding?.source_identity===config.source_binding.source_identity;
      if(!codes.length&&(terminal||eventName==='admission'||currentBrief&&previous.response_id&&
          (replayedRecord||requestStore(file)&&['snapshot','finalize','replace_request'].includes(eventName)&&
            context.input_assessment_status!=='recorded'&&JSON.stringify(previous.context.assertion_reviews)===JSON.stringify(output.delivery?.message?.assertion_reviews)))){
        if(terminal)return deferred(context.status==='turn_interrupted'?'turn_interrupted':'context_free');
        if(!previous?.response_id)return deferred('current_context_required');
        const target=previous.response_id;
        return {locator:targetFile,response_id:target,delivery:{...previous.delivery,chat,
          turn_view:{file:targetFile,turn,revision,target}}};
      }
      const written_at=new Date().toISOString();
      const response_id='r-'+Date.now().toString(36)+'-'+randomUUID().slice(0,8);
      const entries=codes.map(code=>({response_id,code,event:eventName,created_at:written_at,
        ...(context.diagnostic?.reason&&{reason:context.diagnostic.reason}),
        message:'Group equivalent conditions and present newly actionable conditions before authorized repair.'}));
      state.errors=[...(state.errors??[]),...entries].slice(-retention.errors);
      if(terminal||eventName==='admission'||entries.length&&!['available','record_accepted'].includes(context.status)){
        if(turn)writeAtomic(targetFile,formattedState({...previous,diagnostics:[...(previous.diagnostics??[]),...entries]}));
        saveSession(file,state);
        return {locator:targetFile,delivery:{mode:'state_unavailable',reason:terminal?'turn_interrupted':context.status}};
      }
      const message={...(output.delivery?.message??{status:context.status,diagnostic:context.diagnostic})};
      const status=context.status??'context_unavailable';
      if(entries.length)message.session_errors=state.errors;
      const routingReview=['session_open','prompt'].includes(eventName);
      if(!entries.length&&previous?.response_id&&previous?.status===status&&
          (context.replayed_submission||eventName==='session_open'&&previous.event===eventName||
            ['operation_entry','operation_completion'].includes(eventName))&&
          JSON.stringify(Object.fromEntries(Object.entries(previous.context).filter(([key])=>key!=='brief')))===JSON.stringify(message)){
        const target=previous.response_id;
        return {locator:targetFile,response_id:target,delivery:{...previous.delivery,chat,
          turn_view:{file:targetFile,turn,revision,target}}};
      }
      const source=config.source_binding?.source_identity;
      const cwd=context.workspace?.cwd;
      const complete_review=routingReview&&(!state.context_refresh||
        state.context_refresh.generation!==generation||state.context_refresh.source!==source||state.context_refresh.cwd!==cwd);
      const delivery={mode:status==='available'?'deep':'targeted',reason:complete_review?'required_context_review':'current_context_required',
        review:routingReview,complete_review};
      if(complete_review)state.context_refresh={generation,source,cwd,turn,event:eventName,response_id,written_at};
      if(turn){
        message.brief=turnBrief(file,state,message,eventName,response_id);
        delivery.brief=message.brief.action;
        delivery.brief_header=message.brief.header;
      }
      const protectedDelivery=Boolean(registration?.surface_inventory&&registration.admission_paths?.length&&
        eventName!=='admission'&&['available','record_accepted'].includes(status));
      const decision_identity=protectedDelivery?decisionStateIdentity(state):undefined;
      if(protectedDelivery&&context.decision_identity!==decision_identity)return deferred('current_state_advanced');
      const protection=protectedDelivery&&message.brief&&!message.brief.unavailable.length?acquisition.protectedView(message):undefined;
      const view={format:1,type:requestStore(file)?'oop_request_context':'oop_turn_context',session:chat,writer:state.layout_writer,turn,revision,event:eventName,
        ...(requestStore(file)&&{request:turn}),
        response_id,written_at,status,context:message,delivery,
        ...(previous?.write_token&&{write_token:previous.write_token}),
        ...(state.input_order&&{input_order:state.input_order}),
        ...(state.turn_state&&(state.turn_state.state!=='active'||state.turn_state.stop_check||state.turn_state.stop_check_hold)&&{termination:state.turn_state}),
        ...(entries.length&&{diagnostics:entries}),
        ...(protection&&{protection})};
      if(turn){
        Object.assign(view,retainTurn(previous,entries));
        if(requestStore(file)&&previous.reason)view.reason=previous.reason;
        if(requestStore(file)&&previous.event)view.event=previous.event;
        if(previous.termination)view.termination=previous.termination;
        if(!requestStore(file))writeAtomic(targetFile,formattedState(view));
        state.current_turn={turn,revision,locator:path.basename(targetFile),target:response_id};
      }else state.opening_context=view;
      if(protection){
        const entry={response_id,event:eventName,status,turn,version:revision,written_at,decision_identity,
          context_generation:generation,receipt_scope:acquisition.identity(JSON.stringify(protection.components)),
          content_identity:acquisition.identity(acquisition.encode({context:view.context,protection}))};
        state.responses=[...(state.responses??[]),entry].slice(-retention.response_index);
      }
      if(turn&&requestStore(file))writeAtomic(targetFile,formattedState({...view,session_state:compactState(state)}));
      else saveSession(file,state);
      return {locator:targetFile,response_id,delivery:{...delivery,chat,turn_view:{file:targetFile,turn,revision,target:response_id}}};
    },[4,9,17]);
    return stored.status==='busy'?deferred('history_state_busy'):stored;
  }
  function readTurnContext(root,input,registration){
    const type='oop_turn_read';
    const fail=status=>({type,status});
    const required=['event','chat','turn','revision','target','offset'];
    const optional=['limit','historical','component'];
    if(!evidenceObject(input)||required.some(key=>!Object.hasOwn(input,key))||
        Object.keys(input).some(key=>!required.includes(key)&&!optional.includes(key))||input.event!=='acquire'||
        !id(input.chat)||!id(input.target)||!Number.isSafeInteger(input.turn)||input.turn<0||
        !Number.isSafeInteger(input.revision)||input.revision<0||!Number.isSafeInteger(input.offset)||input.offset<0||
        input.limit!==undefined&&(!Number.isSafeInteger(input.limit)||input.limit<4||input.limit>32768)||
        input.historical!==undefined&&input.historical!==true)return fail('invalid_input');
    try{
      const location=path.join(root,'sessions'),file=sessionStateFile(location,sessionKey(input.chat),false,new Date());
      const state=readSession(file,false);
      if((!sessionWriter(state,registration)||state.session_identity!==input.chat)&&!input.historical)return fail('chat_unavailable');
      if(!input.historical&&(input.turn!==state.sequence||input.revision!==state.version||
          state.turn_state?.state!=='closed'&&stoppedTurn(state,location,path.basename(path.dirname(file)).slice(20))))
        return {...fail('context_changed'),turn:state.sequence,revision:state.version};
      const current=file&&(input.turn?readTurn(file,input.turn):state?.opening_context??(state?.sequence>0?readTurn(file,1)?.opening_context:undefined));
      const find=entry=>findRequestResponse(entry,input.target);
      const view=find(current);
      if(view?.session!==input.chat||(view.revision??view.context?.current?.version)!==input.revision)return fail('target_unavailable');
      if(!input.historical&&(current!==view||view.context?.source_binding?.source_identity!==config.source_binding.source_identity||
        input.turn>0&&!view.context?.brief))return {...fail('context_changed'),turn:state.sequence,revision:state.version};
      const {revisions,retained_responses,assertion_history,assertion_reviews,submission_replay,session_state,
        opening_context,diagnostics,termination,write_token,...retainedView}=view;
      const value=input.component===undefined?retainedView:acquisition.viewComponent(view,input.component);
      if(value===undefined)return fail('component_unavailable');
      const bytes=Buffer.from(acquisition.encode(value));
      const {offset}=input;
      if(offset>=bytes.length||(bytes[offset]&192)===128)return fail('invalid_offset');
      let next=Math.min(offset+(input.limit??16384),bytes.length);
      while(next<bytes.length&&(bytes[next]&192)===128)next--;
      return {type,status:next===bytes.length?'complete':'partial',turn:input.turn,revision:input.revision,target:input.target,
        offset,next_offset:next,total_bytes:bytes.length,content:bytes.subarray(offset,next).toString('utf8')};
    }catch{return fail('context_unavailable');}
  }
  function operationsBinding(scope, registration, tool, operations) {
    const recorded = registration.operations_binding;
    if (recorded === undefined) return {status:'not_recorded'};
    if (!recorded || recorded.profile !== 'git' || !Array.isArray(recorded.entries) || !recorded.entries.length || recorded.entries.length > 16 ||
        recorded.entries.some(item=>!item || !/^[a-z_]{1,64}$/.test(item.entry) || typeof item.key !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9.-]{0,127}$/.test(item.key) ||
          (item.entry==='canonical_remote' ? item.value!==undefined||typeof operations?.repository!=='string'||operations.repository.length>2048 : typeof item.value!=='string'||item.value.length>1024))) return {status:'unavailable',reason:'invalid_recorded_binding'};
    if (!verifiedGit(tool,runConfig)) return {status:'unavailable',reason:'configuration_tool_unavailable'};
    return observeOperations(scope.operations,recorded,tool,operations,runConfig);
  }

  function response(result) {
    const busyPhase = result.busy_phase ??
      (result.status === 'busy' ? 'history' :
        result.freshness?.status === 'busy' ? 'checkout' :
          result.instructions?.status === 'busy' ? 'shared_instructions' : undefined);
    if (busyPhase) result.busy_phase = busyPhase;
    const location = result.workspace ? path.join(result.workspace.checkout,'dist') : config.distribution;
    const context = {...result};
    const {state,workspace,history,turn,version,freshness,adoption,status,instructions,binding,receipt,subjects,receipts,diagnostic} = context;
    const invoke = mode=>binding?.interpreter ? {executable:binding.interpreter,args:[binding.controller,path.dirname(binding.registration),mode],stdin:'one UTF-8 JSON object; no executable interpolation'} : null;
    const operational = binding && Number.isSafeInteger(turn) && turn>0 && Number.isSafeInteger(version);
    const allowedFacets = config.facets;
    const subjectStates = (subjects??[]).filter(item=>item.turn===turn).map(item=>({subject:item.subject,state:item.state}));
    // PROP-02: a payload that is accepted as is once its values are replaced by the actual classification.
    const example = operational&&!result.queued_followup ? {event:'record',chat:binding.chat,request_id:'r'+turn+'-1',subject:'s'+turn+'-1',turn,expected_version:version,
      state:'inquiry',level:'G0',related_ticket:false,facets:[allowedFacets.includes('information')?'information':allowedFacets[0]],relation:'independent'} : null;
    const dynamic = {availability:operational?'ready':'unavailable',
      submission:{invocation:invoke('record'),example,subject_states:subjectStates},
      assertions:{invocation:invoke('assertions')},
      ...(context.request_storage&&operational&&{finalize:{invocation:invoke('finalize'),
        input:{event:'finalize',chat:binding.chat,request:turn,expected_version:version}}}),
      ...(context.request_storage&&operational&&{replace_request:{invocation:invoke('replace_request')},continuity:{invocation:invoke('continuity')},
        handoff:{invocation:invoke('handoff')},inspect_handoff:{invocation:invoke('inspect_handoff')}}),
      snapshot:{invocation:invoke('snapshot'),input:{event:'snapshot',chat:binding?.chat}},
      diagnose:{invocation:invoke('diagnose'),input:{event:'diagnose'}},
      shared_instructions:{status:instructions?.status},
      next:operational?'Load applicable context, classify each pending subject, invoke record using the resolved executable and argument vector, then inspect the correlated acknowledgment before dependent reliance. Follow reachable consequences and independent authority checks.':'Use the bootstrap/adoption or scoped repair procedure for the actual unavailable dependency. Do not invent chat, turn, revision, successful installation or acceptance. Continue independent authorized work.'};
    const fixed = {
      knowledge_contract:{locator:path.join(location,config.knowledge_contract?.path??'operations/knowledge-contract.json'),content_identity:config.knowledge_contract?.content_identity??null,versions:knowledgeChecks.workflow.versions},
      interface:interfaceVersion,
      actor:'The receiving runtime of the bound installation and actual native chat.',
      triggers:['session_open','prompt','operation_entry','operation_completion','record_response','snapshot_recovery','changed_effective_scope','completion_reassessment','supported_context_recovery'],
      prerequisites:'Current project/installation identity, applicable adopted context, actual host capability and independent authority. Binding locators describe the configured route, not proof that it is installed. No substantive classification submission is possible without an actual current prompt turn.',
      force:'MUST; derived procedure under the applicable complete OOP clauses, not independent effect authority.',
      timing:'Acquire and apply the complete current knowledge procedure before classification. Classify and submit every new subject, including G0, before its substantive answer or dependent effect. Use the actual current turn and revision assigned from the owned session and terminal state. Reuse the subject identifier for continuation, clarification or correction; classify changed effective scope before the newly affected effect. Record each applicable state transition before relying on it and inspect its acknowledgment. Reassess completion and recovery; do not create artificial transitions or tickets.',
      context:{action:'Read and apply the complete current request brief before dependent work. Use the bootstrap or adoption procedure when installation or adoption is pending.'},
      installation:{bootstrap:path.join(location,'bootstrap.md'),
        adoption:path.join(location,'bootstrap.md')+'#runtime-adoption',
        operations_portability:path.join(location,'operations','operations-portability.json'),
        action:'Read the bootstrap while installation is pending. Follow its adoption section for a selected release and preserve the owned checkpoint until verification succeeds. Recover active requests from their current brief and preserve actual partial effects.'},
      shared_instructions:{
        tool_guidance:'Apply complete tool guidance embedded in this response from the verified tool-type JSON source before dependent integration work. Missing or invalid guidance blocks dependent integration readiness only. Shared guidance never transfers native consent.',
        authorization:'Reuse a verified scoped mandate for required ordinary publication; obtain only missing native consent through the documented active-turn mechanism. If the turn cannot remain active, state the exact pending action, required authorization and observable resume condition. Persist formal grants through owned sources and regenerated views; approvals are not performance or verification.',
        action:'Apply complete response instructions under canonical precedence and actual adopted-checkpoint applicability. Missing, conflicting or unavailable layers require scoped source reconciliation before dependent work. Preserve independent authorized work; no locator, digest or runtime claim grants authority.'},
      submission:{required:eventFields.record.filter(key=>!optionalRecordFields.includes(key)),
        governed_required:{when:'level G2, G3 or G4 in planning, execution or verification without technical_adoption',fields:knowledgeFields,otherwise:'omit these fields'},
        action_contract:'context.brief.transitions and context.brief.actions',
        schema:{event:{const:'record'},chat:{value:'the bound native chat shown in example.chat'},
          request_id:{type:'string',pattern:identifierRule,rule:'fresh for every new payload; reuse only to replay the identical payload after an uncertain result'},
          subject:{type:'string',pattern:identifierRule,rule:'bounded subject identifier, never raw request text; reuse it for continuation, clarification or correction'},
          turn:{type:'integer',value:'the current turn shown in example.turn'},
          expected_version:{type:'integer',value:'the version shown in example.expected_version for the first record of the turn; after each accepted record, receipt.version of that record'},
          state:{enum:Object.keys(states),rule:'the first record of a subject in this turn selects one state from the current brief from intake; intake itself is never submitted'},
          level:{enum:['G0','G1','G2','G3','G4']},related_ticket:{type:'boolean',rule:'JSON true or false, never a string; false when no real ticket is related'},
          facets:{type:'array',max_items:8,unique:true,items:'exact strings from allowed_facets; unresolved material applicability is not an empty known classification'},
          plan_decision:{optional:true,fields:['input_ref','plan_identity','outcome','feedback'],outcomes:['approved','revise']},
          relation:{enum:relations},cwd:{optional:true,type:'string',rule:'the actual working folder inside the registered workspace'},
          interaction:{optional:true,type:'object',rule:'UX-02/07: record the bounded question before asking, then record its attributable disposition on the actual answer turn. Read the interaction actions in the current brief and inspect the correlated receipt.'},
          work_item:{governed_only:true,type:'string',pattern:identifierRule},domains:{governed_only:true,type:'array',min_items:1,max_items:16,items:'unique domain identifiers the effective scope touches; declare conservatively'},
          knowledge:{governed_only:true,format:knowledgeChecks.workflow.versions.declaration,record_ref:'Safe operations-relative work-item locator',record_identity:'Content identity of canonical serialization of its extracted knowledge record',profiles:'Up to 16 entries {id, revision, content_identity, disposition, reason unless applied, steps:[{step_id, disposition}]} for every applicable profile',missing_domains:'Optional entries {domain, gap_ref} for declared domains outside the derived index'},
          unknown_fields:'rejected'},
        rules:['Replace every example value with the actual classification of the subject; the example only shows a payload shape that the controller accepts.',
          'Never submit state intake. Choose a destination for the new subject from the initial classification paths in the current brief.',
          'After each accepted record, use its receipt.version as expected_version for the next record.',
          'Omit optional and governed-only fields that do not apply; never send null for them.',
          'Send turn and expected_version as JSON integers and related_ticket as a JSON boolean.',
          'On rejection, correct exactly the fields listed in diagnostic.items using diagnostic.current, then resubmit with a fresh request_id.'],
        route_resolution:'Use the current brief to select the applicable transition for a new subject or continuation. A distinct current correction or scope change reopens planning at requirements or the earliest evidenced affected phase. Recheck affected dependencies and assertions. Use a newer exact plan for changed requirements. Load the selected route before dependent work.',
        input_assessment:'Use knowledge_input.reference as input_ref. After classifying the complete input, submit input_assessment with acts (accepted act_ref, otherwise request_id) and unchanged [{subject,revision}]. Attach it to the last record or submit event input_assessment through record with chat, turn and expected_version. Keep other retained requests pending until assessed.',
        allowed_facets:allowedFacets,
        acceptance:'Require type=oop_context, matching source_binding/interface, context.status=record_accepted and context.receipt.disposition=accepted. Match installation_uid, chat, request_id, subject, turn, state, level, related_ticket, facets, relation and the resulting version against the submitted payload; first acceptance has version=expected_version+1. Replayed receipts attest their original accepted revision, never a newer transition. Exit 0, JSON syntax or a chat declaration is insufficient.',
        failure:'Any other disposition is unaccepted. For stale, busy, timeout or lost response, retrieve snapshot and inspect retained correlated receipts and actual current state before retry. A matching accepted receipt resolves uncertainty; absence is not proof of failure after retention expiry. Never overwrite concurrent state or silently replay a new prompt. Changed payload requires a fresh request_id. Missing acceptance blocks claims of recorded completion and dependent work, while independent authorized work may continue with the limitation disclosed.'},
      tickets:{validator:path.join(location,'operations','oop-ticket.js'),rule:reminder+' Validate each candidate before publication with --allocation for creation or --prior for updates. Apply the publication decision at each significant checkpoint, before dependent reliance or handoff. Require actual conditional canonical readback.'},
      snapshot:{effect:'Read current turn, revision, subjects with their knowledge summaries, bounded accepted receipts and session errors. Set admission_context:true to publish the current turn target after classification. Verify the complete receiver closure before protected admission.'},
      user_stop:'UX-09: ended or uncertain turns cannot continue. Treat origin, observed response delivery and continuation as separate facts. prior_turn carries closure evidence on the next prompt; follow only the new input. Unattributed invocations report an error to their caller.',
      session_store:{location:binding?path.join(path.dirname(binding.registration),'context'):null,
        rule:'Read the declared turn file and select the target by turn and revision. Read context.brief.text for the exact current response. Reuse instructions only while current and available. Use a fresh snapshot if the current turn advanced. A historical view is evidence only.',
        errors:'session_errors retains up to 16 controller occurrences. Group proven equivalent occurrences without losing IDs. Present first and materially changed actionable diagnostics, original evidence and English explanation, before repair. Retain scoped presentation and recovery evidence separately. No acknowledgment command exists. Never edit session files.',
        retention:{idle_expiry_days:retention.idle_expiry_days,minimum_retention_hours:retention.minimum_retention_hours,session_soft_limit:retention.session_soft_limit,total_bytes:retention.total_bytes,response_index:retention.response_index}},
      limits:'At most 16 retained subjects, 16 history entries and 32 receipts per chat; session state stays within 65536 bytes with 16384 reserved for recovery, compacted oldest first, and retained receipts keep knowledge identities only. Technical attributed claims only, no raw prompts, secrets or unrelated chat content. Context delivery and acceptance grant no host permission and prove no effect.'
    };
    delete fixed.actor;delete fixed.triggers;delete fixed.force;delete fixed.session_store.retention;delete fixed.session_store.location;
    const procedure = {...fixed,...dynamic,submission:{...fixed.submission,...dynamic.submission},snapshot:{...fixed.snapshot,...dynamic.snapshot},
      shared_instructions:{...fixed.shared_instructions,...dynamic.shared_instructions}};
    context.procedure=procedure;
    delete context.event_kind;
    const governed=[...new Map((subjects??[]).filter(item=>['G2','G3','G4'].includes(item.level)&&!item.facets?.includes('technical_adoption')).map(item=>[item.subject,item])).values()].filter(item=>!requestTerminal(item));
    // KP-14: references and pending obligations only; profile text is read completely from its locator.
    const knowledgeObligations=governed.length?{
      subjects:governed.map(item=>knowledgeObligation(item,workspace)).filter(Boolean),
      locator_base:workspace?.operations??null,index:workspace?path.join(workspace.operations,'oop-knowledge-index.json'):null,
      obligations:['KP-14: Read each applicable profile completely from its locator and declare its indexed revision and content identity before relying on it.',
        'KP-12: Keep exactly one knowledge record in the work item with a disposition for every required step that the next transition requires.',
        'KP-14: Declare work_item, domains and knowledge in every governed planning, execution and verification record and require the accepted receipt.',
        'Complete the meeting and review for the current plan. Record the attributable owner decision for the exact plan identity.',
        'R14: Run the knowledge validator on every candidate profile, index or work item before publication and never publish a failing candidate.',
        'KP-14: Perform these obligations without offering them as options. Resolve the current input reference, linked correction evaluations, decision dispositions and resource-bound evidence under the complete mandatory procedure in this response.'],
      validator:binding?.interpreter&&workspace?{executable:binding.interpreter,args:[path.join(path.dirname(binding.controller),'operations','oop-knowledge.js'),'work-item',workspace.operations,'<work-item-file>','--transition','<planning|presentation|in_progress|execution|verification|completed|closed>'],
        index_check:[path.join(path.dirname(binding.controller),'operations','oop-knowledge.js'),'index',workspace.operations,'--check']}:null}:undefined;
    if (knowledgeObligations) context.knowledge_obligations = knowledgeObligations;
    const knowledgeInput={reference:binding?.chat&&turn?result.knowledge_input_reference??knowledgeChecks.inputReference(binding.chat,turn):null,basis:binding?.chat&&turn?'native_event':'unavailable',procedure:'Read the complete source-bound mandatory knowledge-profile procedure in this response before dependent G2-G4 work; classify the current input, reconcile relevant retained work and disclose unresolved knowledge obligations. No raw prompt is retained.'};
    context.knowledge_input=knowledgeInput;
    // PROP-05: Show eligible destinations only in the current request brief.
    const common={oop:runtimeOperationalRules().split(/(?<=\.) /),profiles:runtimeOperationalRules('profiles').split(/(?<=\.) /),adoption:runtimeOperationalRules('upgrade')};
    if(context.session_errors?.length)context.diagnostic_groups=groupDiagnostics(context.session_errors);
    const instructionSet={...(instructions??{status:'unavailable'}),common};
    context.instructions=instructionSet;context.tool_instructions=result.tool_instructions;
    context.delivery_policy=config.delivery_policy;
    if(result.assessment)context.assessment=result.assessment;

    const message = {source_binding:config.source_binding,delivery_policy:config.delivery_policy,orientation,
      workspace_tools:result.workspace_tools,
      tool_instructions:result.tool_instructions,presentation:result.presentation,workspace,history,current:{state,turn,version},freshness,adoption,status,instructions:instructionSet,
      continuity:result.continuity,handoff:result.handoff,publication:result.publication,notice_requirement:result.notice_requirement,
      notice_status:result.notice_status,notice_observation:result.notice_observation,notice_receipts:result.notice_receipts,session_end:result.session_end,
      input_assessment_status:result.input_assessment_status,input_assessment:result.input_assessment,
      notice_obligations:result.notice_obligations,assertion_reviews:result.assertion_reviews,
      continuity_obligations:result.continuity_obligations,continuity_receipts:result.continuity_receipts,admission:result.admission,delivery_status:result.delivery_status,action_outcomes:result.action_outcomes,effect_bindings:result.effect_bindings,outcome_status:result.outcome_status,
      binding,receipt,
      subjects:subjects?.filter(item=>item.turn===turn),receipt_history:{count:receipts?.length??0,retrieval:'Invoke the resolved procedure.snapshot to inspect complete bounded context.receipts before uncertain retry.'},
      diagnostic,session_errors:result.session_errors,operations_binding:result.operations_binding,
      knowledge_obligations:knowledgeObligations,knowledge_input:knowledgeInput,interactions:result.interactions,turn_state:result.turn_state,prior_turn:result.prior_turn,busy_phase:busyPhase,
      busy_recovery:busyPhase?'Inspect current owned state and correlated receipts before any bounded retry. Preserve live or unverifiable locks. Verify the affected operation and report whether it resumed or remains blocked.':undefined,procedure};

    if(result.input_correlation)context.input_correlation=result.input_correlation;
    // PROP-03: additionalContext never duplicates context; native delivery replaces it with the response-file instruction.
    const additionalContext = status+(receipt?.disposition?' (receipt '+receipt.disposition+(receipt.version?', version '+receipt.version:'')+')':'')+
      '. The complete result is in context'+(diagnostic?.items?'; correct the fields listed in context.diagnostic.items':'')+'.';
    return {format:1,type:'oop_context',source_binding:config.source_binding,additionalContext,context,delivery:{message}};
  }
  const verifyDeliveryPolicy=actual=>actual&&actual.source_binding?.source_identity!==config.delivery_policy?.source_binding?.source_identity?
    {status:'source_or_version_unavailable'}:verifyMandatoryView(actual,config.delivery_policy);
  // Trusted integration APIs. Native event payloads cannot select a backend or authorize a write.
  const source=config.source_binding?.source_identity;
  const nonempty=value=>typeof value==='string'&&value.trim().length>0;
  function verifySurfaces(inventory,observed) {
    const expected=inventory?.instances;
    if(!source||inventory?.source!==source||inventory.contract!=='1.0.0'||!nonempty(inventory.discovery)||!Array.isArray(expected)||
       !Array.isArray(observed)||expected.some(item=>!item)||!['A','B'].every(kind=>expected.some(item=>item?.kind===kind))||
       new Set(expected.map(item=>item?.id)).size!==expected.length)return {verified:false,reason:'inventory_unverified'};
    const results=expected.map(item=>{
      const matches=observed.filter(row=>row?.id===item.id),row=matches[0];
      const required=contractBytes();
      const actual=row?.components?.oop;
      const editionGap=(!actual||actual.identity!==acquisition.identity(required)||
        actual.total_bytes!==Buffer.byteLength(required)||!nonempty(item.owner)||item.owner!==row.owner);
      const invalid=editionGap||!['A','B','C'].includes(item.kind)||!nonempty(item.id)||!nonempty(item.scope)||
        !Number.isSafeInteger(item.precedence)||matches.length!==1||row.kind!==item.kind||
        row.scope!==item.scope||row.precedence!==item.precedence||row.source!==source||
        !nonempty(row.receiver)||row.available!==true||row.applied!==true||
        row.discovery!==inventory.discovery||
        Object.keys(row.components??{}).length!==Object.keys(item.components??{}).length||
        verifyDeliveryPolicy(row.policy).status!=='present_and_integral';
      const missing=Object.entries(item.components??{}).find(([key,part])=>!part||!nonempty(part.identity)||
        !Number.isSafeInteger(part.total_bytes)||part.total_bytes<1||row?.components?.[key]?.identity!==part.identity||
        row.components[key].total_bytes!==part.total_bytes);
      return {id:item.id,verified:!invalid&&!missing&&Object.keys(item.components??{}).length>0,missing:editionGap?'oop':missing?.[0]};
    });
    return {verified:observed.length===results.length&&results.every(row=>row.verified),results};
  }
  function assessPath(path,commands) {
    const capabilities=['instructions','delivery','entry','completion','denial','exclusive'];
    const gaps=[],omissions=[];
    const facts=capabilities.map(key=>{
      const fact=path?.[key],command={entry:'operation_entry',completion:'operation_completion',denial:'admission'}[key];
      const configured=fact?.configured===true&&(!command||Object.keys(commands?.[command]??{}).length>0);
      const verified=configured&&fact.observed===true&&fact.failed!==true&&nonempty(fact.evidence)&&path.source===source&&!!source;
      if(!verified)gaps.push(key);
      if(!configured&&(!['unavailable','unsupported','unauthorized','incompatible','equivalent','higher_obligation'].includes(fact?.reason)||
         ![fact.evidence,fact.risk,fact.remedy,fact.review].every(nonempty)))omissions.push(key);
      return verified;
    });
    const steps=[facts[0],facts[1],facts[2]&&facts[3],facts[4],facts[5]];
    const count=steps.includes(false)?steps.indexOf(false):steps.length;
    return {level:count?'E'+(count-1):null,coverage:!omissions.length,omissions,gaps,
      installed:path?.installed===true,prevention:facts[4],exclusive:facts[5],verified:!gaps.length};
  }
  // Trusted planning input only. Never consume a permit or mark an effect applied here.
  function assessObjective(plan,commands) {
    const invalid={state:'incompatible',reason:'inventory_unverified',eligible:[],held:[]};
    const effects=plan?.effects;
    if(!source||plan?.source!==source||plan?.contract!=='1.0.0'||!nonempty(plan.revision)||
       !Array.isArray(plan.rules)||!Array.isArray(effects)||!effects.length||new Set(effects.map(e=>e?.id)).size!==effects.length||
       effects.some(e=>!nonempty(e?.id)||!Array.isArray(e.requires)))return invalid;
    const eligible=new Set(),held=[],pending=new Map();
    for(const e of effects){
      if(e.stopped===true||e.refused===true||e.authorized===false){
        held.push({id:e.id,gaps:[e.stopped===true?'stopped':'refused']});
        continue;
      }
      const rule=plan.rules.find(r=>r?.effect===e.id);
      const gaps=new Set();
      if(!rule||plan.rules.filter(r=>r?.effect===e.id).length!==1||
         !['independent','dependent','protected','completion'].includes(rule.kind)||
         rule.revision!==plan.revision||rule.cumulative!==true)gaps.add('policy_unverified');
      // Only trusted adopted policy selects controls. A missing declaration
      // cannot be interpreted as a declaration of no required controls.
      const controls=rule?.controls;
      const supported=['receiver','admission','exclusive','record','audit','coverage'];
      if(!Array.isArray(controls)||controls.some(c=>!supported.includes(c))||
         !nonempty(rule?.basis)||e.prerequisites!==true)gaps.add('requirements_unverified');
      const needs=c=>Array.isArray(controls)&&controls.includes(c);
      if(e.authorized!==true)gaps.add('authority_unverified');
      if(e.uncertain===true)gaps.add('reconciliation_required');
      for(const key of ['record','audit'])if(needs(key)&&e[key]!==true)gaps.add(key+'_unverified');
      if(e.instructions!==true)gaps.add('instructions_unverified');
      if(rule?.kind==='independent'&&(e.bounded!==true||e.necessary!==true))gaps.add('scope_unverified');
      const exclusive=rule?.kind==='protected'||rule?.exclusive===true||needs('exclusive');
      const admission=exclusive||needs('admission');
      if(rule?.kind!=='independent'||admission){
        if(e.classification!==true)gaps.add('classification_unverified');
        if(rule?.kind==='completion'&&(plan.phase==='planning'?e.outcome_observable!==true:e.outcome!==true))
          gaps.add('outcome_unverified');
      }
      if((admission||needs('receiver'))&&e.receiver!==true)gaps.add('receipt_unverified');
      if(needs('coverage')&&(!nonempty(plan.discovery)||e.inventory_complete!==true||e.coverage!==true))gaps.add('coverage_unverified');
      if(admission){
        const paths=Array.isArray(e.paths)?e.paths:[];
        if(!paths.length||!nonempty(plan.discovery)||((exclusive||needs('coverage'))&&e.inventory_complete!==true))gaps.add('paths_unverified');
        for(const p of paths){
          const facts=assessPath(p,commands);
          if(!facts.installed||(exclusive&&!facts.coverage)||p?.revision!==plan.revision||
             p.kind!==(rule?.kind==='completion'?'completion':'action')||
             !nonempty(p.event)||Object.keys(commands?.admission??{}).filter(key=>key.split('|').includes(p.event)).length!==1)
            gaps.add('path_unverified');
          for(const key of facts.gaps){
            if(key==='exclusive'&&!exclusive)continue;
            if(!exclusive&&key==='completion')continue;
            gaps.add(key+(p?.[key]?.reason==='unavailable'?'_absent':'_unverified'));
          }
        }
      }
      if(gaps.size)held.push({id:e.id,gaps:[...gaps]});
      else pending.set(e.id,e.requires);
    }
    // Unknown or cyclic dependencies remain held, independently of input order.
    for(let n=pending.size;n>0;n--){
      const prior=pending.size;
      for(const [id,needs] of pending)if(needs.every(key=>eligible.has(key))){eligible.add(id);pending.delete(id);}
      if(prior===pending.size)break;
    }
    for(const [id,needs] of pending)held.push({id,gaps:['dependency_unverified'],requires:needs.filter(key=>!eligible.has(key))});
    return {state:!held.length?'operational':eligible.size?'limited':'incompatible',eligible:[...eligible],held};
  }
  const configurationIdentity=managed=>acquisition.dependency({managed});
  // Only an integration with independent access to the named boundary can
  // supply the observer. Never accept one from a submitted event or receipt.
  async function observeContext(binding,descriptor,observe) {
    const levels=['R0','R1','R2','R3','R4'],observations={};
    if(!source||binding?.source!==source||!levels.includes(binding.required)||
       !['installation_uid','chat','subject','attempt','action','authority','response_id','effect_identity','generation','interpreter'].every(k=>nonempty(binding[k]))||
       ![binding.turn,binding.version].every(n=>Number.isSafeInteger(n)&&n>0)||
       !nonempty(descriptor?.identity)||!Number.isSafeInteger(descriptor.total_bytes)||descriptor.total_bytes<1)
      return {outcome:'HOLD',reason:'invalid_binding'};
    const key=configurationIdentity({binding,descriptor});
    for(const level of levels){
      let row;
      try { row=await observe(level,key); } catch { /* No observation at this boundary. */ }
      observations[level]=!row?'unknown':row.key===key&&row.level===level&&nonempty(row.evidence)&&
        row.current===true&&Buffer.isBuffer(row.bytes)&&row.bytes.length===descriptor.total_bytes&&
        acquisition.identity(row.bytes)===descriptor.identity?'verified':'failed';
    }
    return {key,observations,strongest:levels.findLast(level=>observations[level]==='verified')??null,
      outcome:observations[binding.required]==='verified'?'verified':'HOLD'};
  }
  function completionDisposition(subject,admission) {
    const criteria=subject?.criteria,delivery=['prepared','submitted','delivered','read'].includes(subject?.delivery)?subject.delivery:'unknown';
    const rows=Array.isArray(criteria)?criteria:[],passed=rows.filter(c=>c?.status==='verified'&&nonempty(c.evidence)).length;
    const valid=rows.length>0&&rows.every(c=>nonempty(c?.id))&&new Set(rows.map(c=>c.id)).size===rows.length;
    const matched=admission?.decision==='proceed'&&admission.outcome==='ALLOW'&&admission.kind==='completion'&&
      ['subject','version','turn','attempt','effect_identity'].every(k=>admission[k]!=null&&admission[k]===subject?.[k]);
    let status='UNVERIFIED';
    if(subject?.cancelled===true)status='CANCELLED';
    else if(subject?.interrupted===true)status='INTERRUPTED';
    else if(subject?.failed===true)status='FAILED';
    else if(subject?.blocked===true)status='BLOCKED';
    else if(valid&&passed>0&&passed<rows.length)status='PARTIAL';
    else if(valid&&passed===rows.length&&subject?.outstanding===false&&
      (subject.delivery_required===false||subject.delivery_required===true&&['delivered','read'].includes(delivery)))status='COMPLETED';
    return {status,passed,total:rows.length,delivery,certified:status==='COMPLETED'&&matched};
  }
  function contractBytes() { return acquisition.encode(renderMandatoryProcedures(source).oop); }
  function reusableSession(registration,chat,native) {
    if(registration.lifecycle!=='active'||registration.filesystem_local!==true)return false;
    try {
      const scope=workspace(registration);
      const location=path.join(scope.owned,'sessions');
      if(!fs.existsSync(location))return false;
      directory(location,false);
      const file=sessionStateFile(location,sessionKey(chat));
      const state=readSession(file,false);
      return state?.session_identity===chat&&state.conversation_binding?.native_ref===native&&sessionWriter(state,registration);
    }catch {return false;}
  }
  function groupDiagnostics(entries) {
    const groups=new Map();
    for(const entry of entries){
      const {code,phase,component,reason,cause,remedy}=entry;
      const key=configurationIdentity({code,phase,component,reason,cause,remedy});
      const group=groups.get(key)??{code,phase,component,reason,cause,remedy,count:0,occurrences:[]};
      group.count++;
      group.occurrences.push(entry.response_id??entry.created_at??null);
      groups.set(key,group);
    }
    return [...groups.values()];
  }
  function projectSession(state) {
    try {
      const value=compactState(state);
      return {status:'fits',bytes:Buffer.byteLength(serialize(value,sessionLimits.state_bytes))};
    } catch(error) {
      return {status:'held',diagnostic:sessionDiagnostic(error)??{code:'output_invalid'}};
    }
  }
  function diagnose(registration,manifest,adapter) {
    const inventory=registration.surface_inventory;
    const bytes=Buffer.from(contractBytes());
    const policy=config.delivery_policy;
    const binding=policy?.source_binding?.source_identity===source&&policy.mandatory_oop?.content_identity===acquisition.identity(bytes);
    const instances=inventory?.source===source&&Array.isArray(inventory.instances)?inventory.instances:[];
    const scope=workspace(registration);
    const shared=workspaceConfiguration().read(scope.root);
    const present=(directory,entry)=>{
      try{pathPolicy.inspect(path.join(directory,entry),entry,'directory');return 'present';}catch{return 'unverified';}
    };
    return {format:1,contract:'1.0.0',source,installation_uid:registration.installation_uid,adapter,
      layout:{shared_configuration:shared.state==='found'?'verified':'unverified',owned_configuration:'verified',
        credentials:present(scope.common,'credentials'),sessions:present(scope.owned,'sessions')},
      presentation:presentationPolicy(shared.record),
       binding:binding?'verified':'failed',acquisition:{component:'oop',total_bytes:bytes.length,identity:acquisition.identity(bytes),preparation:binding?'verified':'failed',receiver:'unknown'},registration:'configured',configuration:configurationIdentity({manifest,inventory}),
      delivery:instances.map(item=>({id:item?.id,kind:item?.kind,scope:item?.scope,precedence:item?.precedence,status:'configured'})),
      discovery:'unverified',routes:Object.keys(manifest.routes).map(event=>({event,configured:true})),
      admission:{action:'unsupported',completion:'unsupported'},
      receipt:'unknown',effective_input:'unknown',dispatch:'unknown',outcome:'unknown',recovery:'unverified',
      limits:{...sessionLimits,reserve_bytes:sessionLimits.state_bytes-sessionLimits.compaction_bytes,
        store_bytes:retention.total_bytes,input_bytes:65536,model_input_bytes:null,transport:acquisition.bounds},
      certified:false,next_action:'Verify discovery, receiver, actual denial, outage, alternate routes and outcome independently per effect. Continue only independently authorized work.'};
  }
  function compareConfiguration(before,desired,proof) {
    if(!source||!proof||proof.source!==source||!nonempty(proof.version)||!nonempty(proof.scope)||
       !nonempty(proof.documentation)||proof.revision!==before.revision||
       proof.prior!==configurationIdentity(before.managed)||
       proof.candidate!==configurationIdentity(desired))return false;
    const limits=proof.limits;
    if(!Array.isArray(limits)||!limits.length||!limits.every(limit=>{
      if(!nonempty(limit?.event)||!nonempty(limit.unit)||!nonempty(limit.evidence)||
         !['input','output','receiver','aggregate','read','execution','wait','interrupt','other'].includes(limit.layer)||
         !['omitted','default','null','zero','positive','disabled','fixed','other'].includes(limit.setting)||
         limit.verified!==true||typeof limit.disabled!=='boolean')return false;
      if(!limit.disabled)return true;
      if(limit.authorized!==true||limit.supported!==true)return false;
      if(['read','execution','wait','interrupt'].includes(limit.layer))
        return limit.interruptible===true&&limit.stall_detection===true&&limit.finite_recovery===true;
      return ['receiver','output'].includes(limit.layer)&&
        [limit.origin_bound,limit.concurrent,limit.remaining,limit.overhead].every(Number.isSafeInteger)&&
        limit.origin_bound>0&&limit.concurrent>0&&limit.overhead>=0&&
        (limit.origin_bound+limit.overhead)*limit.concurrent<=limit.remaining;
    }))return false;
    return ['normal','boundary','failure'].every(key=>{
      const test=proof[key];
      return nonempty(test?.prior)&&nonempty(test?.candidate)&&nonempty(test?.evidence)&&
        test.compliant===true&&(test.prior===test.candidate||test.improvement===true);
    });
  }
  // An external owner supplies the exclusive atomic consume-and-dispatch primitive.
  // Never run an effect here or infer success from the decision.
  async function protectedAttempt(decision,observation,boundary) {
    if(typeof boundary?.consumeAndDispatch!=='function'||typeof boundary?.observe!=='function')
      return {outcome:'UNSUPPORTED'};
    if(decision?.decision!=='proceed'||decision.outcome!=='ALLOW'||!nonempty(decision.attempt)||
       !nonempty(decision.effect_identity)||decision.attempt!==observation?.attempt||
       decision.effect_identity!==observation.effect_identity)return {outcome:'DENY'};
    const {attempt,effect_identity}=decision;
    try {
      const current=await boundary.observe(attempt);
      if(!source||current?.source!==source||current.exclusive!==true||current.alternates_closed!==true||
         current.fail_closed!==true||!nonempty(current.evidence))return {outcome:'UNSUPPORTED'};
      if(current.attempt!==attempt||current.effect_identity!==effect_identity||current.revoked!==false||
         !Number.isSafeInteger(current.expires)||current.expires<=Date.now())return {outcome:'DENY'};
      const receipt=await boundary.consumeAndDispatch({attempt,effect_identity,source,expires:current.expires});
      if(receipt?.attempt===attempt&&receipt.effect_identity===effect_identity&&nonempty(receipt.evidence)&&
         ['denied','attempted','applied','partial','failed','uncertain','verified'].includes(receipt.status))
        return {attempt,effect_identity,status:receipt.status,evidence:receipt.evidence};
    } catch { /* Lost dispatch acknowledgment requires readback before another attempt. */ }
    return {attempt,effect_identity,status:'uncertain'};
  }
  async function reconcileInstallation(owner,desired) {
    // Owner snapshots contain only managed definitions. Trust and peer settings remain outside replacement.
    const same=(a,b)=>configurationIdentity(a)===configurationIdentity(b);
    const before=await owner.read();
    let journal=await owner.pending();
    if(!source||!nonempty(before?.revision)||!Array.isArray(before.managed)||!Array.isArray(desired)||
       desired.some(item=>!nonempty(item?.id))||new Set(desired.map(item=>item.id)).size!==desired.length||
       !await owner.validate(desired,source))return 'invalid';
    if(journal&&(journal.source!==source||!nonempty(journal.before?.revision)||!Array.isArray(journal.before.managed)||!same(journal.desired,desired)))return 'conflict';
    if(!journal&&same(before.managed,desired))return 'current';
    const base=journal?.before??before;
    const retained=new Set(base.managed.map(item=>item.id));
    const changed=!same(base.managed,desired.filter(item=>retained.has(item.id)));
    if(changed){
      const proof=await owner.compare?.(base,desired,source);
      if(!compareConfiguration(base,desired,proof)||proof.version!==owner.version||proof.scope!==owner.scope)
        return 'equivalence_unverified';
    }
    if(!journal){
      journal={source,before,desired};
      if(!await owner.stage(journal))return 'conflict';
    }
    if(!same(before.managed,desired)){
      if(journal.before.revision!==before.revision||!same(journal.before.managed,before.managed)||
         !await owner.replace(before.revision,desired))return 'conflict';
    }
    const after=await owner.read();
    if(!same(after.managed,desired)||!nonempty(after.revision))return 'conflict';
    if(!await owner.validate(after.managed,source)){
      if(!await owner.replace(after.revision,journal.before.managed)||
         !same((await owner.read()).managed,journal.before.managed))return 'recovery_required';
      await owner.finish(journal,'rolled_back');
      return 'rolled_back';
    }
    await owner.finish(journal,'verified');
    return 'verified';
  }
  return {compose,response,deliver,ensureSession,inspectHandoff,config,diagnose,groupDiagnostics,contractBytes,reusableSession,projectSession,observeContext,completionDisposition,verifyDeliveryPolicy,verifySurfaces,assessPath,assessObjective,configurationIdentity,compareConfiguration,protectedAttempt,reconcileInstallation,recoverHistoryLock:acquisition.recoverHistoryLock,
    acquire:readTurnContext};
}
async function runCLI(controller, args = process.argv.slice(2)) {
  const runtime=contextRuntime(controller);
  const prepared=runtime.prepareEnforcement(args);
  let output=prepared?.output;
  if(!output){
    let input='',failure;
    const timer=setTimeout(()=>{failure='input_timeout';process.stdin.destroy();},4000);
    try {process.stdin.setEncoding('utf8');for await(const chunk of process.stdin){input+=chunk;if(Buffer.byteLength(input)>65536){failure='input_limit';break;}}}
    catch {failure??='input_invalid';}
    finally {clearTimeout(timer);}
    output=await (prepared?prepared.execute(failure?'':input,failure):runtime.execute(args,failure?'':input,failure));
  }
  function failed(){process.exitCode=1;}
  if(output.stdout){process.stdout.on('error',failed);process.stdout.write(output.stdout);}
  if(output.stderr){process.stderr.on('error',failed);process.stderr.write(output.stderr);}
  process.exitCode=output.exitCode;
}
if (typeof module !== 'undefined') module.exports = {makeController,gitSynchronize,reminder,runCLI};
