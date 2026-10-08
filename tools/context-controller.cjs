'use strict';
const fs = process.getBuiltinModule('node:fs');
const path = process.getBuiltinModule('node:path');
const { createHash, randomUUID } = process.getBuiltinModule('node:crypto');
const { spawnSync } = process.getBuiltinModule('node:child_process');
const {runtimePaths}=require('./runtime-paths.cjs');
const pathPolicy=runtimePaths();
const { composeRuntimeInstructions, runtimeOperationalRules, renderMandatoryProcedures, verifyMandatoryView } = require('./runtime-instructions.cjs');
const {contextRuntime}=require('./context-runtime.cjs');
const {contextAcquisition}=require('./context-acquisition.cjs');
const {runtimeGuidance}=require('./runtime-guidance.cjs');
const {assessPublication}=require('./installation-contract.cjs');
const guidance=runtimeGuidance();
const acquisition=contextAcquisition();
const {knowledgeRecords}=require('./knowledge-records.cjs');
const knowledgeChecks = knowledgeRecords();

const reminder = 'Classify every new subject. Organizational work above G1 requires a ticket. Immediately open and publish each newly required organizational ticket before dependent work. For a repository-backed opening, create, commit and push the ticket within authority, use required signing and verify canonical readback. Use TKT-NNNN-subject with authoritative increasing allocation and separate semantically distinct interventions and progress. Local technical adoption alone creates no organizational ticket or profile. Publish significant changes to an active ticket beyond a status-only change. Verify outcomes and disclose failures.';
const orientation = 'Use this context to orient your work under OOP. Apply the first mandatory language rule before the earliest controllable output. Load applicable modules and verify actual effects under independent authority. Monitor reliable session budget; on reserve or observed imminent exhaustion apply continuity and handoff without waiting for a callback.';
const decisionInstruction = 'Use verified ISUIR for the eligible continuity choices. Otherwise ask visibly, end the turn before ordinary work, and recover the same question until answered. An attributable stay resolves only that cause. Keep safety, authority and actual capacity constraints.';
const continuityInstruction = 'Warn the user and hold ordinary work while the choice is pending. '+decisionInstruction+' Stabilize an in-flight effect when interruption is riskier. A selected transfer requires the recovery file, triggering request, embedded English Continuation Prompt and localized launcher. Follow the complete continuity and handoff modules.';
function reserveInstruction(pending) {
  if (pending.some(item=>!item.warning)) return continuityInstruction;
  if (pending.some(item=>item.decision_required&&!item.decision)) return decisionInstruction;
  if (pending.some(item=>!item.prepared))
    return 'Keep new non-essential work suspended. Continue authorized continuity preparation from the recorded warning.';
  if (pending.length)
    return 'Keep new non-essential work suspended. Deliver the accessible continuation package and destination instruction together.';
  return 'Observe actual capacity and any remaining independent holds.';
}
const recapInstruction = 'Follow UX-08 and the recorded delivery phases. Warn before ordinary work or recap preparation. '+decisionInstruction+' If handoff is chosen, record material decisions and prepare one private English Markdown recap with the current user request and embedded Continuation Prompt. Verify its locator, content and language; deliver it with the localized short launcher.';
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
  intake: { modules: ['core','intake','context'], next: { inquiry:'Answer a classified inquiry.', planning:'Identify the work item and plan authorized effects.', recovery:'Reconcile interrupted or uncertain work.' } },
  inquiry: { modules: ['core','intake'], next: { intake:'Classify a new subject.', planning:'Reassess scope and plan managed work.' } },
  planning: { modules: ['intake','impact','tickets','changes'], next: { intake:'Reclassify a changed subject.', execution:'Carry out the authorized plan and observe effects.', recovery:'Reconcile a dependency before resuming.' } },
  execution: { modules: ['tickets','coordination','execution'], next: { intake:'Classify a new subject while retaining current evidence.', verification:'Read back the actual outcome and reconcile required publication.', recovery:'Inspect partial or uncertain effects before retry.' } },
  verification: { modules: ['tickets','execution','delivery'], next: { intake:'Classify the next subject.', recovery:'Reconcile incomplete verification or publication.' } },
  recovery: { modules: ['recovery','continuity','execution'], next: { intake:'Classify from the reconstructed scope.', planning:'Plan remaining authorized actions.', verification:'Verify a recovered outcome.' } },
};
const relations = ['independent','continuation','clarification','correction','scope_change','cancellation','replacement'];
const interfaceVersion = 'oop-context-1';
const eventFields = {
  session_open:['event','chat','cwd','context_generation','budget','continuity_destination','resumption'], prompt:['event','chat','cwd','context_generation','budget','continuity_destination','submission_ref','turn_ref','input_identity'], snapshot:['event','chat','cwd','admission_context'],
  operation_entry:['event','chat','cwd','context_generation','budget','continuity_destination','publication'], operation_completion:['event','chat','cwd','context_generation','budget','continuity_destination','publication','outcome'],
  continuity_delivery:['event','chat','cwd','turn','delivery'],
  notice_delivery:['event','chat','cwd','turn','notice'],
  admission:['event','chat','cwd','turn','gate'],
  session_migrate:['event','chat','cwd','migration'],
  session_end:['event','chat','cwd','end_ref'],
  assertions:['event','chat','cwd','turn','expected_version','subject','phase','plan','requirements','definitions','basis','evaluations'],
  // UX-09: a native turn end; origin user or unknown interrupts the turn, model closes it.
  turn_stop:['event','chat','cwd','origin','turn','response_delivery'],
  record:['event','chat','cwd','request_id','subject','turn','expected_version','state','level','related_ticket','facets','relation','work_item','domains','knowledge','receipt_basis','interaction','act_ref','replaces','phase']
};
const requestPhases={intake:'requirements',inquiry:'verification',planning:'impact_analysis',execution:'implementation',verification:'verification',recovery:'reconciliation'};
const phasesForState={planning:['requirements','impact_analysis','design','approval'],verification:['verification','transition']};
const requestTerminal = subject=>subject?.disposition==='cancelled'||subject?.disposition==='replaced'||
  subject?.relation==='cancellation'||subject?.relation==='replacement'&&!subject.replaces;
function continuityClosed(entry) {
  if(entry.superseded_by)return true;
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
const exactIdentity = value => typeof value==='string'&&/^sha256:[a-f0-9]{64}$/.test(value);
function validNoticeObservation(value){
  if(!evidenceObject(value))return false;
  const keys=['id','phase','receipt','message_ref','recipient','channel','at','language'];
  return fields(value,[...keys,...(value.plan===undefined?[]:['plan','version','heading_id','heading','before_plan'])])&&
    /^[a-f0-9]{64}$/.test(value.id)&&['generated','accepted','presented'].includes(value.phase)&&
    [value.receipt,value.message_ref,value.recipient,value.channel].every(id)&&time(value.at)&&
    typeof value.language==='string'&&/^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/.test(value.language)&&
    (value.plan===undefined||exactIdentity(value.plan)&&Number.isSafeInteger(value.version)&&value.version>0&&
      value.heading_id==='plan_explanation'&&textField(value.heading)&&value.before_plan===true);
}
function observeNotice(prior,event){
  const entries=prior.message_notices??[];
  const notice=entries.find(item=>item.id===event.notice.id&&item.turn===event.turn&&item.revision===prior.version);
  if(!notice||event.notice.at>Date.now()||event.notice.at<notice.due_at)return null;
  const {id:noticeId,phase,...evidence}=event.notice;
  if(notice.kind==='plan_explanation'){
    const language=evidence.language.split('-')[0].toLowerCase();
    const fixed={it:'SPIEGAZIONE DEL PIANO',en:'PLAN EXPLANATION'}[language];
    if(evidence.plan!==notice.facts.plan||evidence.version!==notice.facts.version||fixed&&evidence.heading!==fixed)return null;
  }else if(evidence.plan!==undefined)return null;
  const observations={...notice.observations,[phase]:evidence};
  if(notice.observations?.[phase])return JSON.stringify(notice.observations[phase])===JSON.stringify(evidence)?prior:null;
  const ordered=['generated','accepted','presented'].map(key=>observations[key]).filter(Boolean);
  if(ordered.some((item,index)=>index>0&&item.at<ordered[index-1].at)||
      ['recipient','channel','language','message_ref','plan','version','heading'].some(key=>new Set(ordered.map(item=>item[key])).size!==1))return null;
  return {...prior,message_notices:entries.map(item=>item.id===noticeId?{...item,observations}:item)};
}
function validAssertionEvent(event){
  if(!id(event.subject)||!Number.isSafeInteger(event.turn)||event.turn<1||
      !Number.isSafeInteger(event.expected_version)||event.expected_version<1)return false;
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
    event.evaluations.every(item=>fields(item,['id','outcome','evidence','reason',
      ...(item?.resources===undefined?[]:['resources']),...(item?.reuse===undefined?[]:['reuse'])])&&id(item.id)&&
      ['satisfied','violated','unverified'].includes(item.outcome)&&textField(item.reason)&&Array.isArray(item.evidence)&&
      item.evidence.length<=8&&item.evidence.every(id)&&(item.outcome==='unverified'||item.evidence.length>0)&&
      (item.resources===undefined||Array.isArray(item.resources)&&item.resources.length>0&&item.resources.length<=4&&
        item.resources.every(resource=>fields(resource,['ref','identity'])&&knowledgeChecks.validLocator(resource.ref)&&exactIdentity(resource.identity)))&&
      (item.reuse===undefined||item.reuse===true&&item.outcome==='satisfied'&&item.resources!==undefined));
}
function exactResources(scope,resources){
  try {return resources.every(resource=>acquisition.identity(readKnowledgeResource(scope.operations,resource.ref))===resource.identity);}
  catch {return false;}
}
const assertionScope = subject=>acquisition.identity(JSON.stringify([subject.level,subject.facets,subject.related_ticket,subject.work_item]));
function assertionTransition(prior,event,scope){
  const subject=prior.subjects.find(item=>item.subject===event.subject&&item.turn===event.turn);
  if(event.turn!==prior.sequence||event.expected_version!==prior.version||!subject||requestTerminal(subject))return {disposition:'stale'};
  const previous=prior.assertion_reviews?.find(item=>item.subject===event.subject);
  const currentInput=prior.current_input_ref??String(prior.sequence);
  if(prior.session_identity&&!prior.receipts.some(({receipt})=>receipt.subject===event.subject&&
      receipt.turn===event.turn&&receipt.version>=(prior.input_version??prior.version)))
    return {disposition:'stale'};
  let plan,planAssertions;
  if(subject.knowledge?.record_ref){
    try {
      const source=readKnowledgeResource(scope.operations,subject.knowledge.record_ref);
      const record=knowledgeChecks.extractRecord(source).record;
      if(knowledgeChecks.identity(knowledgeChecks.canonical(record))!==subject.knowledge.record_identity)
        return {disposition:'plan_unavailable'};
      if(record?.plan){plan=knowledgeChecks.workflow.planIdentity(record.plan);planAssertions=record.plan.assertions;}
    }catch{return {disposition:'plan_unavailable'};}
  }
  if(event.phase==='prepare'){
    if(plan!==event.plan||governedRecord(subject)&&(!plan||!Array.isArray(planAssertions)||
        knowledgeChecks.workflow.identity(planAssertions)!==knowledgeChecks.workflow.identity(event.definitions)))
      return {disposition:'plan_unavailable'};
    const definition={subject:event.subject,input:currentInput,turn:event.turn,plan,scope_identity:assertionScope(subject),
      requirements:event.requirements,definitions:event.definitions};
    const identity='sha256:'+hash(JSON.stringify(definition));
    if(previous?.identity===identity)return {disposition:'prepared',identity,replayed:true};
    const comparable=previous&&previous.plan===plan&&previous.scope_identity===assertionScope(subject)&&
      ['continuation','clarification','correction','scope_change'].includes(subject.relation);
    const retained=comparable?(previous.evaluations??previous.retained??[]).filter(item=>item.outcome==='satisfied'&&item.resources&&
      event.definitions.some(row=>row.id===item.id&&JSON.stringify(row)===JSON.stringify(previous.definitions.find(old=>old.id===item.id)))):[];
    return {disposition:'prepared',identity,record:{...definition,identity,...(retained.length&&{retained})}};
  }
  if(!previous||previous.identity!==event.basis||previous.input!==currentInput||previous.plan!==plan||
      previous.scope_identity!==assertionScope(subject)||
      previous.definitions.length!==event.evaluations.length||
      !previous.definitions.every(item=>event.evaluations.some(evaluation=>evaluation.id===item.id)))return {disposition:'stale'};
  if(event.evaluations.some(item=>item.resources&&!exactResources(scope,item.resources)||item.reuse&&
      !previous.retained?.some(old=>old.id===item.id&&JSON.stringify(old.resources)===JSON.stringify(item.resources)&&
        JSON.stringify(old.evidence)===JSON.stringify(item.evidence))))return {disposition:'evidence_required'};
  const outcome=event.evaluations.some(item=>item.outcome==='violated')?'correct_or_replan':
    event.evaluations.some(item=>item.outcome==='unverified')?'evidence_required':'eligible_to_propose_completion';
  return {disposition:outcome,identity:event.basis,record:{...previous,evaluated_version:event.expected_version,
    evaluated_request_revision:subject.request_revision,evaluations:event.evaluations,outcome}};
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
  const entry={...trigger,options:['stay','handoff',...(trigger.destination?['move']:[])],
    ...(state.current_input_ref&&{trigger_request_ref:state.current_input_ref}),decision_required:true,id:hash(JSON.stringify([registration.installation_uid,chat,trigger])),opened_at:Date.now()};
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
    const included=scoped&&pending&&!pending.decision&&pending.trigger_request_ref===prior.current_input_ref&&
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
function observeDelivery(prior,evidence,turn) {
  const entry=(prior.continuity_obligations??[]).find(item=>item.id===evidence.obligation);
  if (!entry||evidence.at<entry.opened_at||evidence.at>Date.now()) return null;
  if(entry.superseded_by&&['decision','decision_requested','prepared','accessible','delivered','destination_validated'].includes(evidence.phase))return null;
  if (turn===0&&(entry.trigger_event!=='session_open'||entry.turn!==0||!['reserve','advisory'].includes(entry.reason)||!openingWarning(evidence)))
    return null;
  const {obligation,phase,message,...receipt}=evidence;
  const question=entry.decision_requested;
  if (phase==='decision_requested') {
    if (!entry.decision_required||entry.decision||!entry.warning||evidence.at<entry.warning.at||turn<1||!(prior.turn_state?.state==='active'||receipt.channel==='next_turn'&&prior.turn_state?.state==='closed'&&prior.turn_state.origin==='model')||entry.trigger_request_ref&&entry.trigger_request_ref!==receipt.request_ref||entry.prepared&&entry.prepared.request_ref!==receipt.request_ref) return null;
    if (question && (question.question!==receipt.question||question.request_ref!==receipt.request_ref||turn<question.turn||evidence.at<question.at)) return null;
    if (question?.turn===turn) return Object.entries(receipt).every(([key,value])=>question[key]===value)?prior:null;
    return {...prior,continuity_obligations:prior.continuity_obligations.map(item=>item===entry?{...entry,decision_requested:{...receipt,turn}}:item)};
  }
  if (phase==='decision') {
    if (!entry.decision_required||!entry.warning||evidence.at<entry.warning.at||prior.turn_state?.state!=='active') return null;
    if(receipt.choice==='move'&&!entry.options?.includes('move'))return null;
    if (receipt.source==='explicit_request') {
      if (!prior.current_input_ref||receipt.input_ref!==prior.current_input_ref) return null;
    } else if (!question||receipt.question!==question.question||evidence.at<question.at||
      (question.channel==='in_turn'?turn!==question.turn||receipt.input_ref===(entry.trigger_request_ref??prior.current_input_ref):
        turn<=question.turn||prior.current_input_ref&&receipt.input_ref!==prior.current_input_ref)) return null;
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
  if (phase==='prepared'&&(!entry.warning||evidence.at<entry.warning.at||entry.decision_required&&(!receipt.request_ref||!receipt.prompt_ref||!receipt.review_ref||entry.trigger_request_ref&&receipt.request_ref!==entry.trigger_request_ref||question&&receipt.request_ref!==question.request_ref||!['handoff','move'].includes(entry.decision?.choice)))) return null;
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
      subject.request_revision===classification?.version&&subject.request_revision>=(prior.input_version??prior.version):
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
       (governedRecord(subject)||concrete||gate.kind==='completion')&&!currentKnowledgeForAdmission(scope,subject,gate,concrete,Boolean(prior.session_identity)))return 'knowledge_unverified';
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
function currentKnowledgeForAdmission(scope,subject,gate,concrete,meetingRequired) {
  const knowledge=subject.knowledge;
  if(knowledge?.status!=='verified'||!knowledge.record_ref||!knowledge.record_identity)return false;
  try{
    const record=knowledgeChecks.extractRecord(readKnowledgeResource(scope.operations,knowledge.record_ref)).record;
    if(!record||knowledgeChecks.identity(knowledgeChecks.canonical(record))!==knowledge.record_identity)return false;
    const applied=knowledge.profiles.filter(profile=>profile.disposition==='applied');
    if(applied.length||meetingRequired){
      const index=read(path.join(scope.operations,knowledgeChecks.INDEX))??knowledgeChecks.emptyIndex();
      if(!knowledgeChecks.validateIndex(index)||applied.some(profile=>{
        const entry=index.profiles.find(item=>item.id===profile.id&&item.revision===profile.revision&&item.content_identity===profile.content_identity);
        return !entry||knowledgeChecks.identity(readKnowledgeResource(scope.operations,entry.locator))!==profile.content_identity;
      }))return false;
      if(meetingRequired&&knowledgeChecks.meetingErrors(record,index,locator=>readKnowledgeResource(scope.operations,locator)).length)return false;
    }
    if(gate.kind==='completion')return subject.state==='verification'&&record.plan?.state==='validated'&&knowledge.pending.length===0;
    return !concrete||record.plan?.state==='validated'&&['execution','verification'].includes(subject.state);
  }catch{return false;}
}
const stopOrigins = ['user','model','unknown'];
const turnStates = ['active','interrupted','closed'];
const optionalRecordFields = ['cwd','work_item','domains','knowledge','receipt_basis','interaction','act_ref','replaces','phase'];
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
const governedRecord = event => ['G2','G3','G4'].includes(event.level) && ['planning','execution','verification'].includes(event.state) &&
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
const technicalExclusive = ['managed_change','ticket_mutation','knowledge_profiles','canonical_write','organizational_migration'];
function validateEvent(event, routing) {
  const item = (field,rule,expected,received)=>({field,rule,expected,received});
  if (!event || typeof event !== 'object' || Array.isArray(event) || typeof event.event!=='string' || !Object.hasOwn(eventFields,event.event))
    return {code:'unsupported_event',items:[item('event','enum',Object.keys(eventFields),describe(event?.event,Object.keys(eventFields)))]};
  const items = Object.keys(event).filter(key=>!eventFields[event.event].includes(key)).map(key=>item(key.length<=64&&/^[A-Za-z0-9_]+$/.test(key)?key:'(unknown field)','unknown_field','absent','present'));
  if (!id(event.chat)) items.push(item('chat','identifier',identifierRule,describe(event.chat)));
  if (event.admission_context!==undefined&&event.admission_context!==true)
    items.push(item('admission_context','explicit_acquisition','true',describe(event.admission_context)));
  if (event.context_generation!==undefined&&!id(event.context_generation))
    items.push(item('context_generation','identifier',identifierRule,describe(event.context_generation)));
  if (event.submission_ref!==undefined&&!id(event.submission_ref))
    items.push(item('submission_ref','identifier',identifierRule,describe(event.submission_ref)));
  if(event.turn_ref!==undefined&&!id(event.turn_ref))
    items.push(item('turn_ref','attributable_prompt_turn',identifierRule,describe(event.turn_ref)));
  if(event.input_identity!==undefined&&!exactIdentity(event.input_identity))
    items.push(item('input_identity','material_input_identity','observed digest','invalid'));
  if(event.event==='session_end'&&!id(event.end_ref))
    items.push(item('end_ref','attributable_session_end',identifierRule,describe(event.end_ref)));
  if(event.resumption!==undefined&&(!fields(event.resumption,['end_ref','observation_ref'])||
      ![event.resumption.end_ref,event.resumption.observation_ref].every(id)))
    items.push(item('resumption','attributable_session_resumption','exact terminal reference and observed relation','invalid'));
  if(event.event==='assertions'&&!validAssertionEvent(event))
    items.push(item('assertions','structured_semantic_evidence','current subject, revision, complete definitions or evaluations','invalid'));
  if(event.event==='session_migrate'){
    const observed=event.migration;
    if(!fields(observed,['prior_identity','activation','authority','obsolete_writer','in_progress'])||
        !exactIdentity(observed.prior_identity)||!id(observed.activation)||!id(observed.authority)||
        observed.obsolete_writer!=='inactive'||observed.in_progress!==0)
      items.push(item('migration','verified_cutover','exact prior identity, authorized activation and inactive old writer','invalid'));
  }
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
  if (event.event === 'turn_stop' && event.turn !== undefined && (!Number.isSafeInteger(event.turn)||event.turn<1))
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
  if(event.event==='admission'&&Array.isArray(event.gate?.effect_scope?.facets)&&event.gate.effect_scope.facets.some(facet=>!Object.hasOwn(routing,facet)))
    items.push(item('gate.effect_scope.facets','known_action_facets','known conservative applicable facets','unknown facet'));
  if (event.event==='continuity_delivery'&&!validDelivery(event.delivery)) items.push(item('delivery','native_delivery','bounded phase and observed receipt',describe(event.delivery)));
  if(event.event==='notice_delivery'&&(!validNoticeObservation(event.notice)||!Number.isSafeInteger(event.turn)||event.turn<0))
    items.push(item('notice','scoped_message_observation','bounded identity, phase, channel and language','invalid'));
  if (items.length) return {code:'invalid_event',items};
  if (event.event !== 'record') return;
  if (event.receipt_basis!==undefined&&(typeof event.receipt_basis!=='string'||!/^sha256:[a-f0-9]{64}$/.test(event.receipt_basis)))
    items.push(item('receipt_basis','content_identity','sha256 with 64 lowercase hexadecimal characters',describe(event.receipt_basis)));
  if (Object.hasOwn(event,'interaction') && !validInteraction(event.interaction))
    items.push(item('interaction','interaction_shape','bounded question correlation described by the interface',describe(event.interaction)));
  for (const key of eventFields.record.filter(key=>!optionalRecordFields.includes(key)))
    if (!Object.hasOwn(event,key)) items.push(item(key,'required','present','absent'));
  for (const key of ['request_id','subject','act_ref','replaces']) if (Object.hasOwn(event,key) && !id(event[key])) items.push(item(key,'identifier',identifierRule,describe(event[key])));
  if(event.phase!==undefined&&!['requirements','impact_analysis','design','approval','implementation','verification','transition','reconciliation'].includes(event.phase))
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
  const unknown = event.facets.map((facet,index)=>({facet,index})).filter(({facet})=>!Object.hasOwn(routing,facet) || routing[facet].some(module=>['bootstrap','producer'].includes(module)));
  if (unknown.length) return {code:'unresolved_facets',items:unknown.map(({facet,index})=>item('facets['+index+']','known_facet','one of allowed_facets',describe(facet)))};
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
const samePath = (a,b) => process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
const inside = (root,target) => {
  const relative = path.relative(root,target);
  return relative !== '..' && !relative.startsWith('..'+path.sep) && !path.isAbsolute(relative);
};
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
    return JSON.parse(fs.readFileSync(target,'utf8'));
  } catch (error) { if (error.code !== 'ENOENT') throw error; }
}
function save(target, value) {
  writeAtomic(target,serialize(value));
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
// Session response store: <owned-scope>/context/<session_key>.json keeps bounded state, a response index and errors;
// every native response is written once to <owned-scope>/context/<session_key>/<response_id>.json and never rewritten.
const retention = {idle_expiry_days:30,minimum_retention_hours:24,session_soft_limit:128,total_bytes:32*1024*1024,
  response_index:16,errors:16,unbound_responses:16,line_bytes:4096,file_bytes:acquisition.bounds.extent,orphan_temporary_minutes:60};
const pendingIndexName = /^(r-[a-z0-9]+-[a-f0-9-]{8})(?:\.deferred)?\.pending-index$/;
const pendingIndexExists = response => ['.pending-index','.deferred.pending-index']
  .some(suffix=>fs.existsSync(response.replace(/\.json$/,suffix)));
const reservedKeys = /^(?:con|prn|aux|nul|com[0-9]|lpt[0-9]|unbound|history\.lock)(?:\.|$)|^h-[a-f0-9]{64}$/i;
function sessionKey(chat) {
  return /^[a-z0-9][a-z0-9_.-]{0,127}$/.test(chat) && !chat.endsWith('.') && !reservedKeys.test(chat) ? chat : 'h-'+hash(chat);
}
const datePrefix = /^[0-9]{4}_[0-9]{2}_[0-9]{2}_[0-9]{2}-[0-9]{2}-[0-9]{2}_/;
function sessionDate(now) {
  const iso=now.toISOString();
  return iso.slice(0,10).replaceAll('-','_')+'_'+iso.slice(11,19).replaceAll(':','-')+'_';
}
function legacySessionFile(location,key,chat) {
  const named=path.join(location,key+'.json');
  const hashed=chat&&path.join(location,hash(chat)+'.json');
  if(!hashed||hashed===named||!fs.existsSync(hashed))return named;
  if(fs.existsSync(named))throw Error('session_locator_conflict');
  return hashed;
}
function sessionStateFile(location,key,create=false,now=new Date(),chat) {
  const legacy=legacySessionFile(location,key,chat);
  const sessions=path.join(path.dirname(location),'sessions');
  if((!create||fs.existsSync(legacy))&&!fs.existsSync(sessions))return legacy;
  const root=directory(sessions,create);
  let chosen,scanned=0;
  const entries=fs.opendirSync(root);
  try{
    for(let entry;(entry=entries.readSync());){
      if(++scanned>1024)throw Error('session_locator_capacity');
      if(!datePrefix.test(entry.name)||entry.name.slice(20)!==key)continue;
      if(chosen||!entry.isDirectory())throw Error('session_locator_conflict');
      chosen=directory(path.join(root,entry.name));
    }
  }finally{entries.closeSync();}
  if(fs.existsSync(legacy)){
    if(chosen&&(fs.existsSync(path.join(chosen,'T0.json'))||
        fs.existsSync(path.join(location,key,'layout-transition.json'))))throw Error('session_locator_conflict');
    return legacy;
  }
  if(!chosen&&!create)return legacy;
  const folder=chosen??directory(path.join(root,sessionDate(now)+key),true);
  const opening=path.join(folder,'T0.json');
  if(chosen&&!fs.existsSync(opening)&&fs.readdirSync(folder).some(name=>/^T[1-9][0-9]*\.json$/.test(name)))
    throw Error('session_opening_unavailable');
  return opening;
}
function migrateSession(location,key,chat,observation,now,writer) {
  const legacy=legacySessionFile(location,key,chat);
  const recovery=directory(path.join(location,key),true);
  const journalFile=path.join(recovery,'layout-transition.json');
  const archived=path.join(recovery,'retired-session.json');
  const journal=read(journalFile);
  if(journal&&!fs.existsSync(legacy)&&writer){
    const activeFile=sessionStateFile(location,key,false,now,chat);
    const active=readSession(activeFile,false);
    if(active?.session_identity===chat&&active.layout_activation){
      const transfer={identity:observation.prior_identity,activation:observation.activation,authority:observation.authority,writer};
      if(active.layout_writer===writer&&JSON.stringify(active.writer_transfer)===JSON.stringify(transfer))
        return {...active,status:'available',layout_migration:'verified'};
      if(active.layout_writer!==writer&&active.layout_activation!==observation.activation&&
          active.turn_state?.state!=='active'&&!pendingStop(location,key)&&
          acquisition.identity(fs.readFileSync(activeFile,'utf8'))===observation.prior_identity){
        saveSession(activeFile,{...active,layout_activation:observation.activation,layout_writer:writer,writer_transfer:transfer});
        const verified=readSession(activeFile,false);
        if(verified.layout_writer!==writer||JSON.stringify(verified.writer_transfer)!==JSON.stringify(transfer))throw Error('session_locator_conflict');
        return {...verified,status:'available',layout_migration:'verified'};
      }
    }
  }
  if(journal&&(journal.chat!==chat||journal.identity!==observation.prior_identity||journal.activation!==observation.activation||journal.authority!==observation.authority||
      journal.writer!==undefined&&journal.writer!==writer||
      !datePrefix.test(journal.name)||journal.name.slice(20)!==key))
    return {state:'intake',status:'correlation_conflict'};
  const currentPath=!fs.existsSync(legacy)&&!journal?sessionStateFile(location,key):undefined;
  const misplaced=currentPath&&path.basename(currentPath)==='T0.json';
  const observedPath=fs.existsSync(legacy)?legacy:misplaced?currentPath:archived;
  pathPolicy.inspect(observedPath,'session_migration','file');
  const prior=readSession(observedPath,false), bytes=fs.readFileSync(observedPath,'utf8');
  if(acquisition.identity(bytes)!==observation.prior_identity||prior.turn_state?.state==='active'||pendingStop(location,key)||
      misplaced&&prior.session_identity!==undefined)
    return {state:'intake',status:'stale_or_invalid_transition'};
  const opening=prior.opening?.at&&new Date(prior.opening.at);
  const verifiedOpening=opening instanceof Date&&Number.isFinite(opening.valueOf());
  const recorded=verifiedOpening?opening:now;
  const name=journal?.name??(misplaced?path.basename(path.dirname(currentPath)):sessionDate(recorded)+key);
  const destination=directory(path.join(path.dirname(location),'sessions',name),true);
  const target=path.join(destination,'T0.json');
  const binding={chat,name,identity:observation.prior_identity,activation:observation.activation,authority:observation.authority,writer};
  if(!journal)save(journalFile,binding);
  if(!fs.existsSync(archived))writeAtomic(archived,bytes);
  if(fs.readFileSync(archived,'utf8')!==bytes)throw Error('session_locator_conflict');
  const state={...prior,session_identity:chat,opening:{at:recorded.toISOString(),basis:verifiedOpening?'verified_prior_opening':'first_verified_migration_observation'},
    layout_activation:observation.activation,layout_writer:writer,legacy_identity:observation.prior_identity};
  if(!fs.existsSync(target)||prior.session_identity===undefined&&fs.readFileSync(target,'utf8')===bytes)saveSession(target,state);
  const current=readSession(target,false);
  if(current?.session_identity!==chat||current.legacy_identity!==observation.prior_identity||
      current.layout_activation!==observation.activation||current.layout_writer!==undefined&&current.layout_writer!==writer)throw Error('session_locator_conflict');
  if(fs.existsSync(legacy)){
    if(current.version!==prior.version||current.sequence!==prior.sequence||fs.readFileSync(legacy,'utf8')!==bytes)
      throw Error('session_locator_conflict');
    fs.unlinkSync(legacy);
  }
  if(sessionStateFile(location,key,false,now,chat)!==target)throw Error('session_locator_conflict');
  return {...current,status:'available',layout_migration:'verified'};
}
function recoveryFolder(target) {
  if(path.basename(target)!=='T0.json')return target.slice(0,-5);
  const key=path.basename(path.dirname(target)).slice(20);
  return path.join(path.dirname(path.dirname(path.dirname(target))),'context',key);
}
function serialize(value, limit = retention.file_bytes) {
  const text = acquisition.encode(value);
  if (text.split('\n').some(line=>Buffer.byteLength(line)>retention.line_bytes) || Buffer.byteLength(text)>limit) throw Error('output_invalid');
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
function compactState(state,archives) {
  const value = {...state,receipts:(Array.isArray(state.receipts)?state.receipts:[]).map(compactReceipt)};
  const size = () => Buffer.byteLength(acquisition.encode(value));
  const projected_bytes=size();
  function pack(episode) {
    if(!episode?.target||Object.hasOwn(episode.target,'ref'))return episode;
    const ref=hash(acquisition.encode(episode.target));
    archives.set(ref,episode.target);
    return {...episode,target:{response_id:episode.target.response_id,ref}};
  }
  // An old turn cannot resume under a different input. Its immutable response
  // remains subject to retention, independently of the active transfer cursor.
  if(value.acquisition?.turn!==value.sequence)delete value.acquisition;
  else if(value.acquisition)value.acquisition=pack(value.acquisition);
  if(value.evidence_acquisition?.turn!==value.sequence)delete value.evidence_acquisition;
  else if(value.evidence_acquisition)value.evidence_acquisition=pack(value.evidence_acquisition);
  if(value.component_acquisitions)value.component_acquisitions=Object.fromEntries(
    Object.entries(value.component_acquisitions).filter(([,e])=>e.turn===value.sequence).map(([k,e])=>[k,pack(e)]));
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
  const {opening_context,...state}=value;
  const archives=new Map(),compacted=compactState(state,archives);
  const payload=opening_context?{...compacted,opening_context}:compacted;
  const bytes=serialize(payload,opening_context?acquisition.bounds.extent:sessionLimits.state_bytes);
  const folder=recoveryFolder(target);
  if(archives.size) {
    pathPolicy.inspect(folder,'session','directory');
    for(const entry of archives.values())acquisition.archiveTarget(folder,entry);
  }
  writeAtomic(target,bytes);
  return payload;
}
function readSession(target, repair = true) {
  let stat;
  try { stat = fs.lstatSync(target); } catch (error) { if (error.code === 'ENOENT') return undefined; throw error; }
  if (!stat.isFile() || stat.nlink !== 1) throw Error('unsafe_state');
  if (stat.size <= sessionLimits.state_bytes) return JSON.parse(fs.readFileSync(target,'utf8'));
  if(path.basename(target)==='T0.json'&&stat.size<=acquisition.bounds.extent){
    const body=JSON.parse(fs.readFileSync(target,'utf8'));
    if(body?.opening_context){
      const {opening_context,...state}=body;
      if(state.sequence!==0||opening_context.session!==state.session_identity)throw Error('unsafe_state');
      serialize(state,sessionLimits.state_bytes);
      return body;
    }
  }
  if (!repair) throw Error('session_read_requires_lock');
  // Callers hold the session lock. Repair keeps counters and current subjects; failure quarantines, never deletes.
  let state;
  if (stat.size <= sessionLimits.repair_ceiling_bytes) try { state = JSON.parse(fs.readFileSync(target,'utf8')); } catch { state = undefined; }
  const at = new Date().toISOString(), object = value => !!value && typeof value === 'object' && !Array.isArray(value);
  const notice = (code, detail, message) => ({response_id:null,code,created_at:at,...detail,limit_bytes:sessionLimits.state_bytes,
    message:'OOP controller diagnostic: '+code+'. '+message+' Never edit controller-owned session files.'});
  if (object(state)) {
    const entry = notice('session_state_compacted',{locator:target,before_bytes:stat.size,after_bytes:0},
      'The controller compacted an oversized session state file and verified it by reading it back; no repair action is required.');
    const candidate={...state,errors:[...(Array.isArray(state.errors)?state.errors:[]),entry].slice(-retention.errors)};
    for(let i=0;i<4;i++){
      const length=Buffer.byteLength(serialize(compactState(candidate,new Map()),sessionLimits.state_bytes));
      if(entry.after_bytes===length)break;
      entry.after_bytes=length;
    }
    saveSession(target,candidate);
    const verified = JSON.parse(fs.readFileSync(target,'utf8'));
    if (fs.lstatSync(target).size > sessionLimits.state_bytes || verified.sequence !== state.sequence || verified.version !== state.version) throw Error('unsafe_state');
    return verified;
  }
  const quarantined = target+'.'+at.replace(/[^0-9]/g,'')+'.quarantine';
  fs.renameSync(target,quarantined);
  // Recoverable counters are preserved; an unparsable state restarts the turn sequence.
  const counters = object(state) && Number.isSafeInteger(state.sequence) && Number.isSafeInteger(state.version) && state.sequence >= 0 && state.version >= state.sequence;
  const fresh = {sequence:counters?state.sequence:0,version:counters?state.version:0,state:'intake',history:[],subjects:[],receipts:[],
    errors:[notice('session_state_quarantined',{locator:quarantined,before_bytes:stat.size},
      'The controller moved an unrepairable session state file aside and started a new state'+(counters?' with the same turn and version counters':'; the next owner prompt opens turn 1')+'. Retained subjects and receipts of this chat are no longer available; resolve current work-item state from canonical records.')]};
  saveSession(target,fresh);
  return fresh;
}
// Inventory is read-only. Applying its bounded plan requires fresh owned state.
function prune(location, currentKey, now = Date.now()) {
  const minimum = retention.minimum_retention_hours*3600000, expiry = retention.idle_expiry_days*86400000;
  const entries = fs.readdirSync(location,{withFileTypes:true});
  const candidates = new Map();
  const drop = (target, scope)=>{
    if (candidates.has(target)) return;
    try {
      const stat=fs.lstatSync(target);
      if (stat.isDirectory()&&!stat.isSymbolicLink()) {
        for (const name of fs.readdirSync(target)) drop(path.join(target,name),scope);
      }
      candidates.set(target,{target,scope,stat});
    } catch (error) { if (error.code!=='ENOENT') throw error; }
  };
  for (const entry of entries) if (entry.isFile() && entry.name.endsWith('.tmp') &&
      now-fs.lstatSync(path.join(location,entry.name)).mtimeMs > retention.orphan_temporary_minutes*60000) drop(path.join(location,entry.name));
  const size = target=>{
    const stat = fs.lstatSync(target);
    if (!stat.isDirectory()) return stat.size;
    return fs.readdirSync(target).reduce((sum,name)=>sum+size(path.join(target,name)),0);
  };
  const sessions = new Map();
  const datedRoot=path.join(path.dirname(location),'sessions');
  const inventory=entries.map(entry=>({entry,target:path.join(location,entry.name)}));
  if(fs.existsSync(datedRoot)){
    directory(datedRoot);
    for(const entry of fs.readdirSync(datedRoot,{withFileTypes:true}))
      if(datePrefix.test(entry.name)&&entry.isDirectory())inventory.push({entry,target:path.join(datedRoot,entry.name),dated:true});
  }
  for (const {entry,target,dated} of inventory) {
    if (entry.isSymbolicLink() || entry.name === 'history.lock' || entry.name.endsWith('.tmp')) continue;
    const key = dated?entry.name.slice(20):entry.isDirectory()?entry.name:entry.name.replace(/\.json$/,'');
    if (!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,129}$/.test(key) || key === 'unbound') continue;
    const stat = fs.lstatSync(target);
    const session = sessions.get(key) ?? {key,targets:[],observed:new Map(),active:0,bytes:0};
    session.targets.push(target);
    session.observed.set(target,stat);
    session.active = Math.max(session.active,stat.mtimeMs);
    session.bytes += size(target);
    sessions.set(key,session);
  }
  const removable = session => {
    if (session.key===currentKey||now-session.active<=minimum) return false;
    let target;
    try { target=sessionStateFile(location,session.key); }
    catch { return false; }
    if (!fs.existsSync(target)) return true;
    try {
      const metadata=fs.lstatSync(target);
      if (!metadata.isFile()||metadata.nlink!==1) return false;
      if (metadata.size>sessionLimits.repair_ceiling_bytes) return true;
      const state=JSON.parse(fs.readFileSync(target,'utf8'));
      return state.turn_state?.state!=='active'&&!pendingContinuity(state).length&&
        !(state.effect_bindings??[]).some(effect=>effect.kind==='action'&&!['failed','blocked','denied','verified'].includes(effect.outcome?.status))&&
        ![state.acquisition,state.evidence_acquisition,...Object.values(state.component_acquisitions??{})].some(item=>item?.target&&!item.complete&&!item.failed);
    } catch (error) {return error instanceof SyntaxError;}
  };
  for (const session of sessions.values()) {
    const oversize = session.targets.some(target=>!target.endsWith('.quarantine') && fs.lstatSync(target).isFile() && fs.lstatSync(target).size > sessionLimits.repair_ceiling_bytes);
    if (removable(session) && (now-session.active > expiry || oversize)) { session.targets.forEach(target=>drop(target,session)); sessions.delete(session.key); }
  }
  const responses = (folder, keep) => {
    if (!fs.existsSync(folder)) return;
    const files=fs.readdirSync(folder);
    for (const name of files) {
      const match=pendingIndexName.exec(name);
      if(match)keep.add(match[1]+'.json');
    }
    for(const name of [...keep])try{
      if(!/^r-[a-z0-9]+-[a-f0-9-]{8}\.json$/.test(name))continue;
      const target=path.join(folder,name),stat=fs.lstatSync(target);
      if(!stat.isFile()||stat.isSymbolicLink()||stat.nlink!==1||stat.size>retention.file_bytes||!pathPolicy.aliasFree(target))continue;
      const record=JSON.parse(fs.readFileSync(target,'utf8'));
      for(const {locator} of Object.values(record.definitions??{}))if(/^d-[a-f0-9]{64}\.json$/.test(locator))keep.add(locator);
    }catch{/* Missing content remains an explicit unresolved dependency. */}
    for (const name of files) {
      const target = path.join(folder,name);
      if (!['pending-end.json','layout-transition.json','retired-session.json'].includes(name)&&!/^late-end-[1-9][0-9]*\.json$/.test(name)&&!/^s-[a-f0-9]{64}\.json$/.test(name)&&!name.endsWith('.pending-index')&&!keep.has(name)&&
          !(name.endsWith('.json')&&pendingIndexExists(target))&&
          now-fs.lstatSync(target).mtimeMs>minimum) drop(target);
    }
  };
  let current;
  try {
    const stateFile=sessionStateFile(location,currentKey),stat=fs.lstatSync(stateFile);
    if (stat.isFile()&&stat.nlink===1&&stat.size<=sessionLimits.state_bytes) current=JSON.parse(fs.readFileSync(stateFile,'utf8'));
  } catch (error) { if (error.code!=='ENOENT'&&!(error instanceof SyntaxError)) throw error; }
  const retained=new Set((current?.responses ?? []).map(item=>item.response_id+'.json'));
  for(const episode of [current?.acquisition,current?.evidence_acquisition,...Object.values(current?.component_acquisitions??{})]){
    if(episode?.target?.ref)retained.add('t-'+episode.target.ref+'.json');
    if(episode?.target)retained.add(episode.target.response_id+'.json');
  }
  responses(path.join(location,currentKey),retained);
  const unbound = path.join(location,'unbound');
  if (fs.existsSync(unbound)) {
    const names = fs.readdirSync(unbound).filter(name=>name.startsWith('r-')).sort((a,b)=>fs.lstatSync(path.join(unbound,b)).mtimeMs-fs.lstatSync(path.join(unbound,a)).mtimeMs);
    responses(unbound,new Set(names.slice(0,retention.unbound_responses)));
  }
  const ordered = [...sessions.values()].sort((a,b)=>a.active-b.active);
  let total = ordered.reduce((sum,session)=>sum+session.bytes,0), count = ordered.length;
  for (const session of ordered) {
    if (count <= retention.session_soft_limit && total <= retention.total_bytes) break;
    if (!removable(session)) continue;
    session.targets.forEach(target=>drop(target,session)); count--; total -= session.bytes;
  }
  return {candidates:[...candidates.values()].slice(0,64),remaining:candidates.size>64,
    overLimit:count>retention.session_soft_limit||total>retention.total_bytes};
}
function applyRetention(plan,location,key,state,now=Date.now()) {
  const protectedFiles=new Set((state?.responses??[]).flatMap(item=>[item.response_id+'.json',...(item.definitions??[])]));
  for(const episode of [state?.acquisition,state?.evidence_acquisition,...Object.values(state?.component_acquisitions??{})])
    if(episode?.target){
      if(episode.target.ref)protectedFiles.add('t-'+episode.target.ref+'.json');
      protectedFiles.add(episode.target.response_id+'.json');
      try {
        const target=acquisition.resolveTarget(path.join(location,key),episode.target);
        for(const locator of target.definitions??[])protectedFiles.add(locator);
      } catch { return {deferred:plan.candidates.length,removed:0}; }
    }
  const scopeChecks=new Map();
  let removed=0, deferred=0;
  for (const {target,scope,stat} of plan.candidates) {
    try {
      if (scope&&!scopeChecks.has(scope.key)) {
        scopeChecks.set(scope.key,scope.targets.every(file=>{
          const fresh=fs.lstatSync(file),observed=scope.observed.get(file);
          return fresh.dev===observed.dev&&fresh.ino===observed.ino&&fresh.mtimeMs===observed.mtimeMs&&
            fresh.size===observed.size&&now-fresh.mtimeMs>retention.minimum_retention_hours*3600000;
        }));
      }
      if (!pathPolicy.aliasFree(path.dirname(target))) { deferred++; continue; }
      const fresh=fs.lstatSync(target);
      if ((scope&&!scopeChecks.get(scope.key))||(!scope&&path.dirname(target)===path.join(location,key)&&protectedFiles.has(path.basename(target)))||
          (!scope&&target.endsWith('.json')&&pendingIndexExists(target))||
          fresh.dev!==stat.dev||fresh.ino!==stat.ino||fresh.isDirectory()!==stat.isDirectory()||
          (!fresh.isDirectory()&&(fresh.mtimeMs!==stat.mtimeMs||fresh.size!==stat.size))) { deferred++; continue; }
      if (fresh.isDirectory()&&!fresh.isSymbolicLink()) fs.rmdirSync(target);
      else fs.unlinkSync(target);
      removed++;
    } catch (error) {
      if (error.code==='ENOENT') continue;
      if (error.code==='ENOTEMPTY'||error.code==='EEXIST') { deferred++; continue; }
      throw error;
    }
  }
  return {status:plan.overLimit||plan.remaining||deferred?'over_soft_limit':'within_limits',removed,deferred,
    limits:{idle_expiry_days:retention.idle_expiry_days,minimum_retention_hours:retention.minimum_retention_hours,sessions:retention.session_soft_limit,total_bytes:retention.total_bytes}};
}
function workspace(registration) {
  const mappings=pathPolicy.mappings(registration.path_mappings);
  const root = directory(registration.project_root,false,'registration.project_root',mappings);
  const priv = directory(path.join(root,'.priv'));
  const common = directory(path.join(priv,'common'));
  const owned = directory(registration.owned_scope,false,'registration.owned_scope',mappings);
  const runtimeRoot = [path.join(priv,'runtimes'),path.join(priv,'tools')].find(base=>inside(base,owned)&&!samePath(base,owned));
  if (!id(registration.installation_uid) || !runtimeRoot ||
      !samePath(path.basename(owned),registration.installation_uid)) throw Error('invalid_owner');
  const checkout = directory(path.join(common,'oop'));
  const operations = directory(path.join(root,'operations'));
  const runtimeStorage=path.basename(runtimeRoot)==='tools'?'reconcile_legacy_root':'current';
  return {root,common,owned,checkout,operations,mappings,runtimeStorage,installation_uid:registration.installation_uid};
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
function verifiedGit(tool, run = spawnSync) {
  if (!tool?.executable || !path.isAbsolute(tool.executable)) return false;
  const result = run(tool.executable,['--version'],{encoding:'utf8',timeout:2000,windowsHide:true,maxBuffer:4096});
  return result.status===0 && result.stdout.trim()===tool.version_output;
}
function gitSynchronize(checkout, source, observed = ()=>{}, tool) {
  if (!id(source.remote) || !/^refs\/(?:heads|tags)\/[a-zA-Z0-9_.\/-]{1,200}$/.test(source.ref)) throw Error('invalid_source');
  if (!verifiedGit(tool)) throw Error('workspace_git_unavailable');
  const metadata = directory(path.join(checkout,'.git'));
  const disabledEvents = fs.mkdtempSync(path.join(metadata,'oop-empty-events-'));
  try {
    const env = {...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'never',GIT_OPTIONAL_LOCKS:'0'};
    for (const key of Object.keys(env)) if (/^GIT_(?:DIR|WORK_TREE|COMMON_DIR|INDEX_FILE|OBJECT_DIRECTORY|ALTERNATE_OBJECT_DIRECTORIES|CONFIG(?:_.*)?)$/i.test(key)) delete env[key];
    function git(...args) {
      const run = spawnSync(tool.executable,['--no-replace-objects','-c','core.hooksPath='+disabledEvents,'-c','protocol.ext.allow=never',
        '-C',checkout,...args],{env,encoding:'utf8',timeout:12000,windowsHide:true,maxBuffer:1024*1024});
      if (run.status !== 0) throw Error('git_operation_failed');
      return run.stdout.trimEnd();
    }
    if (git('rev-parse','--show-cdup') !== '' ||
        git('rev-parse','--path-format=relative','--git-dir') !== '.git') throw Error('wrong_checkout');
    git('check-ref-format',source.ref);
    if (git('remote','get-url',source.remote) !== source.url) throw Error('source_changed');
    git('fetch','--no-tags','--no-recurse-submodules','--refmap=','--',source.remote,source.ref);
    const target = git('rev-parse','--verify','FETCH_HEAD^{commit}');
    if (!revision(target) || /^160000 /m.test(git('ls-tree','-r',target)) ||
        /^160000 /m.test(git('ls-files','--stage'))) throw Error('unsupported_checkout');
    observed(target);
    // Avoid overwriting an embedded repository while replacing or cleaning paths.
    const pending = [checkout];
    while (pending.length) {
      const folder = pending.pop();
      for (const item of fs.readdirSync(folder,{withFileTypes:true})) {
        if (item.name.toLowerCase() === '.git') {
          if (folder !== checkout) throw Error('nested_repository');
        } else if (item.isDirectory() && !item.isSymbolicLink()) pending.push(path.join(folder,item.name));
      }
    }
    if (git('rev-parse','--symbolic-full-name','HEAD') === 'HEAD') {
      const prior = git('rev-parse','--verify','HEAD');
      if (!revision(prior)) throw Error('unresolved_local_revision');
      if (prior !== target && !git('for-each-ref','--contains',prior,'--count=1')) {
        git('update-ref','refs/oop/preserved/'+prior,prior,'0'.repeat(prior.length));
      }
    }
    git('switch','--detach','--discard-changes',target);
    git('clean','-fdx');
    if (git('rev-parse','HEAD') !== target || git('status','--porcelain','--untracked-files=all','--ignored')) throw Error('checkout_incomplete');
    return target;
  } finally { fs.rmdirSync(disabledEvents); }
}
function freshness(scope, registration, now, synchronize, tool) {
  const source = registration.source;
  if (!source || typeof source.url !== 'string' || source.url.length > 2048 || !id(source.remote) || typeof source.ref !== 'string') return {status:'unsupported'};
  const zone = registration.timezone ?? 'UTC';
  const day = new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
  if (synchronize===gitSynchronize && tool?.status!=='available') return {status:'tool_unavailable',tool:'git'};
  const key = hash(JSON.stringify([scope.checkout,source.url,source.remote,source.ref,zone,tool?.version]));
  const file = path.join(scope.common,'oop-daily.json');
  return locked(path.join(scope.common,'oop-checkout.lock'),()=>{
    const previous = read(file);
    if (previous?.day === day && previous.key !== key) return {status:'source_conflict'};
    if (previous?.key === key && previous.day === day && previous.status !== 'attempting') return previous;
    const attempt = {key,day,timezone:zone,attempt_at:now.toISOString(),last_success:previous?.key === key ? previous.last_success : null};
    save(file,{...attempt,status:'attempting'});
    let result;
    try {
      const target = synchronize(scope.checkout,source,observed=>{
        attempt.observed_target = observed;
        save(file,{...attempt,status:'attempting'});
      },tool);
      if (!revision(target)) throw Error('revision_unobserved');
      result = {...attempt,status:'synchronized',target,last_success:{target,at:new Date().toISOString()}};
    } catch (error) { result = {...attempt,...(error.message==='workspace_git_unavailable'?{status:'tool_unavailable',tool:'git'}:{status:'failed'})}; }
    save(file,result);
    return result;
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
// KP-11/KP-14: verify a governed declaration against the derived index and actual profile bytes in local canonical operations.
function verifyKnowledge(scope, event, interactionInputs, expectedInput, meetingRequired) {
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
  // KP-19: a supported historical record is never rewritten through a current transition.
  if(record?.format===1)return {status:'rejected',code:'knowledge_record_historical',items:['record.format'],details:[{field:'record.format',rule:'KP-19 historical records are reconciled through a linked current record',expected:knowledgeChecks.workflow.versions.record,received:1}],remedy:knowledgeChecks.remedy('knowledge_record_historical'),profiles:declared,pending:[]};
  const result = knowledgeChecks.verifyDeclaration({index,knowledge:event.knowledge,ctx:{level:event.level,facets:event.facets,domains:event.domains},state:event.state,readProfile,record,expectedInput,installation:scope.installation_uid,workItem:event.work_item});
  if(result.status==='verified'&&meetingRequired&&
      (['execution','verification'].includes(event.state)||['presented','validated'].includes(record.plan?.state))){
    const pending=knowledgeChecks.meetingErrors(record,index,readProfile);
    if(pending.length)return {status:'rejected',code:'knowledge_plan_invalid',items:pending,
      remedy:'Reconcile the current Super KP, meeting, full index and assertion evidence for the exact plan.',profiles:declared,pending};
  }
  if(result.status==='verified'){
    if(meetingRequired&&event.state==='planning'&&result.plan_readiness?.status==='ready'){
      const pending=knowledgeChecks.meetingErrors(record,index,readProfile);
      if(pending.length)result.plan_readiness={...result.plan_readiness,status:'blocked',
        errors:pending.map(item=>({code:'knowledge_plan_invalid',item}))};
    }
    const missing = interactionInputs.filter(input=>!record.input_coverage.some(item=>item.id===input && item.status==='classified'));
    if(missing.length)return {status:'rejected',code:'knowledge_input_missing',items:missing,
      remedy:'Classify the correlated human input in the work item before relying on its substance.',profiles:declared,pending:[]};
  }
  if(result.status==='verified'){
    result.record_ref=event.knowledge.record_ref;
    result.record_identity=event.knowledge.record_identity;
    result.plan={id:record.plan.id,version:record.plan.version,state:record.plan.state,identity:knowledgeChecks.workflow.planIdentity(record.plan),
      validation_ref:record.plan.validation?.source_ref??null,presentation_ref:record.plan.presentation?.evidence_ref};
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
function pendingEndPath(location,key) { return path.join(location,key,'pending-end.json'); }
function pendingSessionEnd(location,key) { return path.join(location,key,'pending-session-end.json'); }
function pendingStop(location,key) { return fs.existsSync(pendingEndPath(location,key))||fs.existsSync(pendingSessionEnd(location,key)); }
function stoppedTurn(state,location,key){
  return Boolean(state?.session_ended||state?.turn_state?.continuation_permitted===false||
    ['closed','interrupted'].includes(state?.turn_state?.state)||key&&pendingStop(location,key));
}
function endedTurn(turn,origin,responseDelivery) {
  return {turn,state:origin==='model'?'closed':'interrupted',origin,
    response_delivery:responseDelivery??'unknown',continuation_permitted:false};
}
function annotateTurnEnd(sessionFile,chat,ended) {
  if(path.basename(sessionFile)!=='T0.json')return false;
  const target=path.join(path.dirname(sessionFile),'T'+ended.turn+'.json');
  if(!fs.existsSync(target))return false;
  pathPolicy.inspect(target,'turn','file');
  const stat=fs.lstatSync(target);
  if(stat.nlink!==1||stat.size>acquisition.bounds.extent)throw Error('unsafe_state');
  const view=JSON.parse(fs.readFileSync(target,'utf8'));
  if(view.session!==chat||view.context?.current?.turn!==ended.turn)throw Error('session_locator_conflict');
  const observed=view.termination;
  if(observed?.origin==='user')ended=endedTurn(ended.turn,'user',ended.response_delivery==='observed'?'observed':observed.response_delivery);
  if(JSON.stringify(observed)!==JSON.stringify(ended))writeAtomic(target,serialize({...view,termination:ended}));
  return true;
}
function pendingClosure(location,key,turn) {
  if (!pendingStop(location,key)||!turn) return;
  try {
    const file=pendingEndPath(location,key),stat=fs.lstatSync(file);
    if (stat.isFile()&&stat.nlink===1&&stat.size<=256&&pathPolicy.aliasFree(file)) {
      const evidence=JSON.parse(fs.readFileSync(file,'utf8'));
      if (evidence.turn===turn&&stopOrigins.includes(evidence.origin))
        return endedTurn(turn,evidence.origin,evidence.response_delivery==='observed'?'observed':undefined);
    }
  } catch { /* A partial or unreadable marker still blocks continuation. */ }
  return endedTurn(turn,'unknown');
}
function commitTurn(file,state,chat){
  if(path.basename(file)==='T0.json'){
    const locator='T'+state.sequence+'.json',target=path.join(path.dirname(file),locator);
    try {
      if(fs.existsSync(target)){
        pathPolicy.inspect(target,'turn','file');
        const existing=read(target,acquisition.bounds.extent);
        if(existing.session!==chat||existing.context?.current?.turn!==state.sequence)throw Error('session_locator_conflict');
      }
      const current={turn:state.sequence,version:state.version,state:state.state};
      const bytes=serialize({format:1,type:'oop_turn_checkpoint',session:chat,context:{current},status:'pending_delivery'});
      writeAtomic(target,bytes);
      if(fs.readFileSync(target,'utf8')!==bytes)throw Error('unsafe_state');
      state.current_turn={turn:state.sequence,revision:state.version,locator,pending:true};
    }catch(error){throw sessionFailure('turn_checkpoint_unavailable',{reason:error.code??error.message});}
  }
  saveSession(file,state);
}
function conversation(scope, event, routing, native, registration, validateReceipt, now) {
  if (!id(event.chat)) return {state:'intake',history:[],status:'chat_unavailable'};
  const targetLocation = path.join(scope.owned,'context');
  if(event.event==='snapshot'&&!fs.existsSync(targetLocation))return {state:'intake',history:[],status:'chat_unavailable'};
  const location = directory(targetLocation,event.event!=='snapshot');
  const key = sessionKey(event.chat);
  const pending = pendingEndPath(location,key);
  if(event.event==='session_migrate'){
    if(!native||registration.session_profile!=='dated'||registration.session_migration_verified!==true)
      return {state:'intake',status:'invalid_event'};
    return locked(path.join(location,'history.lock'),()=>migrateSession(location,key,event.chat,event.migration,now,registration.session_writer),[4,9,17]);
  }
  const observeOnly=['snapshot','operation_entry','operation_completion'].includes(event.event);
  const observe = (readOnly=false)=>{
    const opens=!readOnly&&['session_open','prompt'].includes(event.event);
    const dated=registration.session_profile==='dated';
    const terminal=['turn_stop','session_end'].includes(event.event);
    if((event.event==='session_end'||event.resumption)&&(!dated||!native))return {state:'intake',status:'invalid_event'};
    const legacy=legacySessionFile(location,key,event.chat);
    if(dated&&event.event==='prompt'&&(!native||!event.turn_ref||!event.submission_ref))
      return {state:'intake',history:[],status:'correlation_conflict',diagnostic:{code:'correlation_conflict',
        remedy:'Verify the attributable turn and submission before classifying this input.'}};
    let file=terminal&&fs.existsSync(legacy)?legacy:sessionStateFile(location,key,opens&&dated,now,event.chat);
    const compatible=path.join(location,key+'.json');
    // Filename normalization stays within the compatibility layout and its existing writer.
    if(!dated&&file===legacy&&legacy!==compatible){
      if(readOnly)throw Error('session_read_requires_lock');
      pathPolicy.inspect(legacy,'session','file');
      const observed=readSession(legacy,false);
      if(observed?.session_identity!==undefined&&observed.session_identity!==event.chat)throw Error('session_locator_conflict');
      fs.renameSync(legacy,compatible);
      file=compatible;
    }
    const datedFile=path.basename(file)==='T0.json';
    const stored = readSession(file,!readOnly&&(dated===datedFile));
    if(stored&&datedFile&&(!dated||stored.layout_writer!==undefined&&stored.layout_writer!==registration.session_writer)&&
        !(event.event==='snapshot'&&!event.admission_context&&(readOnly||!stored.layout_writer)))
      return {...stored,status:'session_migration_required',diagnostic:{code:'session_migration_required',
        remedy:'Use the verified active writer for this owned session.'}};
    if(dated&&stored&&!terminal&&(path.basename(file)!=='T0.json'||stored.session_identity===undefined))
      return {...stored,status:'session_migration_required',diagnostic:{code:'session_migration_required',
        remedy:'Preserve the observed session and verify its exclusive layout activation before dependent work.'}};
    if(readOnly&&!stored)throw Error('session_read_requires_lock');
    if (!stored && event.event === 'turn_stop') return {state:'intake',history:[],status:'available'};
    if (!stored && ['record','snapshot','admission','continuity_delivery','assertions'].includes(event.event)) return {state:'intake',history:[],status:'chat_unavailable'};
    let prior = stored ?? {sequence:0,version:0,state:'intake',history:[],subjects:[],receipts:[],
      ...(opens&&path.basename(file)==='T0.json'&&{session_identity:event.chat,opening:{at:now.toISOString(),basis:'first_observed_event'}})};
    if(prior.session_identity!==undefined&&prior.session_identity!==event.chat)throw Error('session_locator_conflict');
    const endMarker=pendingSessionEnd(location,key);
    if(stored&&(event.event==='session_end'||fs.existsSync(endMarker)&&!readOnly)){
      const observed=fs.existsSync(endMarker)?read(endMarker)?.end_ref:event.end_ref;
      if(!id(observed))return {...prior,status:'turn_interrupted'};
      if(prior.session_end?.ref!==observed&&!prior.session_ended&&!prior.session_ends?.includes(observed)){
        const turn_state=prior.sequence?endedTurn(prior.sequence,prior.turn_state?.origin==='user'?'user':'unknown'):undefined;
        const ends=prior.session_ends??[];
        prior={...prior,session_ended:true,session_end:{ref:observed},session_ends:[...ends,observed].slice(-32),turn_state};
        saveSession(file,prior);
        if(turn_state)annotateTurnEnd(file,event.chat,turn_state);
      }
      if(fs.existsSync(endMarker))fs.unlinkSync(endMarker);
      if(event.event==='session_end')return prior;
    }
    if(event.event==='session_end')return prior;
    if(event.resumption){
      const exact=prior.session_end?.ref===event.resumption.end_ref;
      if(!prior.session_ended&&exact&&prior.session_end.resumption===event.resumption.observation_ref)return prior;
      if(!prior.session_ended||!exact||pendingStop(location,key))
        return {...prior,status:'turn_interrupted'};
      prior={...prior,session_ended:false,session_end:{...prior.session_end,resumption:event.resumption.observation_ref}};
      rememberNotices(prior,prior,event,registration);
      saveSession(file,prior);
    }else if(prior.session_ended&&!['snapshot','operation_completion','turn_stop'].includes(event.event))return {...prior,status:'turn_interrupted'};
    if(!stored&&(event.event==='session_open'||opens&&datedFile)){
      rememberNotices(prior,prior,{...event,event:'session_open'},registration);
      saveSession(file,prior);
    }
    if (stored && !Object.hasOwn(prior,'subjects') && !Object.hasOwn(prior,'receipts')) {
      // Retained claims without correlation remain claims, never invented receipts.
      prior.subjects=[];prior.receipts=[];prior.uncorrelated_retained_claims=true;
    }
    if (!Number.isSafeInteger(prior.sequence) || !Number.isSafeInteger(prior.version) ||
        prior.sequence < 0 || prior.version < prior.sequence || !Object.hasOwn(states,prior.state) ||
        !Array.isArray(prior.history) || prior.history.length > 16) throw Error('invalid_chat_state');
    if(!readOnly&&stored&&path.basename(file)==='T0.json'){
      const folder=path.join(location,key);
      if(fs.existsSync(folder))for(const entry of fs.readdirSync(directory(folder)).filter(name=>/^late-end-[1-9][0-9]*\.json$/.test(name)).slice(0,8)){
        const marker=path.join(folder,entry),evidence=read(marker);
        const turn=Number(entry.slice(9,-5));
        if(turn<prior.sequence&&evidence?.turn===turn&&stopOrigins.includes(evidence.origin)&&
            annotateTurnEnd(file,event.chat,endedTurn(turn,evidence.origin,evidence.response_delivery)))fs.unlinkSync(marker);
      }
    }
    if (prior.turn_state !== undefined && (!Number.isSafeInteger(prior.turn_state?.turn) || prior.turn_state.turn < 1 || prior.turn_state.turn > prior.sequence ||
        !turnStates.includes(prior.turn_state.state) || (prior.turn_state.origin !== undefined && !stopOrigins.includes(prior.turn_state.origin)))) throw Error('invalid_chat_state');
    const facets = value => {
      if (!Array.isArray(value) || value.length>8 || value.some(item=>!Object.hasOwn(routing,item) ||
          routing[item].some(module=>['bootstrap','producer'].includes(module)))) throw Error('unresolved_retained_facets');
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
    if(prior.effect_bindings!==undefined&&(!Array.isArray(prior.effect_bindings)||prior.effect_bindings.length>128||
      new Set(prior.effect_bindings.map(item=>item?.attempt)).size!==prior.effect_bindings.length||prior.effect_bindings.some(item=>
        !id(item?.attempt)||!Number.isSafeInteger(item.turn)||item.turn<1||item.turn>prior.sequence||!/^sha256:[a-f0-9]{64}$/.test(item.effect_identity))))throw Error('invalid_chat_state');
    if (event.event==='admission') {
      const currentNotice=(prior.message_notices??[]).findLast(item=>item.kind==='classification'&&
        item.subject===event.gate.classification?.subject&&item.reference===event.gate.classification?.request_id);
      const reason=registration.uncovered===true?'unsupported_path':currentNotice&&!currentNotice.observations?.presented?'announcement_unverified':
        evaluateAdmission(prior,event,pendingStop(location,key),scope,
        (state,input,subject)=>validateReceipt(state,input,path.join(location,key),subject,registration.surface_inventory));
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
      const observed=observeNotice(prior,event);
      if(!observed)return {...prior,notice_status:'unverified'};
      if(observed!==prior)saveSession(file,observed);
      return {...observed,notice_status:'recorded'};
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
      return pendingStop(location,key)&&prior.sequence ? {...prior,turn_state:pendingClosure(location,key,prior.sequence)} : prior;
    if (event.event === 'prompt') {
      if(prior.sequence===Number.MAX_SAFE_INTEGER||prior.version===Number.MAX_SAFE_INTEGER)return {...prior,status:'revision_capacity_reached'};
      const recent = Array.isArray(prior.submissions) ? prior.submissions : [];
      // Only already accepted input identities leave the hot replay window.
      // Publishing an eviction before the checkpoint is idempotent on a crash.
      const submitted=native&&event.submission_ref;
      const replayFile=ref=>path.join(location,key,'s-'+hash(ref)+'.json');
      if(submitted&&fs.existsSync(path.join(location,key)))directory(path.join(location,key));
      const ledgerFile=path.join(location,key,'submission-replay.json');
      const ledger=dated&&submitted?read(ledgerFile,262144):undefined;
      if(ledger&&(ledger.chat!==hash(event.chat)||!Array.isArray(ledger.entries)||ledger.entries.length>512||
          ledger.entries.some(entry=>!/^[a-f0-9]{64}$/.test(entry.input)||entry.chat!==ledger.chat||!id(entry.turn_ref))))throw Error('unsafe_state');
      const archived=submitted&&(ledger?.entries.find(entry=>entry.input===hash(submitted))??read(replayFile(submitted)));
      if(archived&&(archived.input!==hash(submitted)||archived.chat!==hash(event.chat)))throw Error('unsafe_state');
      if (submitted && (recent.includes(submitted)||archived)) {
        const recordedTurn=archived?.turn_ref??(Object.hasOwn(prior.submission_turns??{},submitted)?prior.submission_turns[submitted]:undefined);
        const recordedInput=archived?.material??prior.submission_material?.[submitted];
        if(recordedTurn!==undefined&&recordedTurn!==event.turn_ref)return {...prior,status:'correlation_conflict'};
        if(recordedInput!==undefined&&event.input_identity!==undefined&&recordedInput!==event.input_identity)
          return {...prior,status:'correlation_conflict'};
        if(stoppedTurn(prior,location,key))return {...prior,status:'turn_interrupted'};
        const updated=acceptsBudget?observeBudget(prior,event,registration):prior;
        if (updated!==prior) saveSession(file,updated);
        return {...updated,replayed_submission:updated===prior};
      }
      const steer=Boolean(native&&event.turn_ref&&event.turn_ref===prior.turn_ref);
      if(steer&&(prior.turn_state?.state!=='active'||pendingStop(location,key)))
        return {...prior,status:'turn_interrupted'};
      if(!steer&&event.turn_ref&&((prior.earlier_turn_refs??[]).includes(event.turn_ref)||
          ledger?.entries.some(entry=>entry.turn_ref===event.turn_ref)))
        return {...prior,status:'stale_or_invalid_transition'};
      const current = {turn:prior.sequence+(steer?0:1),state:'intake'};
      const previous = prior.turn_state?.state==='interrupted' ? prior.turn_state :
        pendingClosure(location,key,prior.sequence) ?? (prior.turn_state?.state==='closed'?prior.turn_state:undefined);
      const retained = interactions.filter(entry=>entry.channel==='next_turn' && entry.status==='pending' &&
        entry.expires_at>Date.now() && !(previous?.origin==='user' && entry.question_turn===previous.turn));
      const bindings=prior.effect_bindings??[];
      const terminal=binding=>binding.kind==='completion'||['failed','blocked','denied','verified'].includes(binding.outcome?.status);
      const retainedEffects=[...bindings.filter(binding=>terminal(binding)).slice(-16),...bindings.filter(binding=>!terminal(binding))];
      const updated = {...prior,opening_context:undefined,sequence:current.turn,version:prior.version+1,input_version:prior.version+1,state:current.state,
        history:[...prior.history.slice(-15),current],
        ...(steer?{}:{prior_turn:previous,...(prior.interactions?{interactions:retained}:{}),admitted_attempts:[],
          effect_bindings:retainedEffects,action_outcomes:[],turn_state:{turn:current.turn,state:'active'},
          turn_ref:event.turn_ref,earlier_turn_refs:[...(prior.earlier_turn_refs??[]),...(prior.turn_ref?[prior.turn_ref]:[])].slice(-32)})};
      if (native) {
        if (event.submission_ref) updated.current_input_ref=event.submission_ref;
        else delete updated.current_input_ref;
        if(submitted||!event.turn_ref){
          if(prior.exchanges===Number.MAX_SAFE_INTEGER)return {...prior,status:'revision_capacity_reached'};
          updated.exchanges=(Number.isSafeInteger(prior.exchanges)&&prior.exchanges>=0?prior.exchanges:0)+1;
        }
        if (event.submission_ref) {
          if(recent.length>=16){
            directory(path.join(location,key),true);
            const oldest=recent[0],entry={input:hash(oldest),chat:hash(event.chat),
              turn_ref:Object.hasOwn(prior.submission_turns??{},oldest)?prior.submission_turns[oldest]:undefined,
              material:prior.submission_material?.[oldest]};
            if(dated){
              const entries=ledger?.entries??[];
              if(!entries.some(item=>item.input===entry.input)){
                if(entries.length>=512)return {...prior,status:'revision_capacity_reached'};
                const next={chat:entry.chat,entries:[...entries,entry]};
                const bytes=serialize(next,262144);
                writeAtomic(ledgerFile,bytes);
                if(fs.readFileSync(ledgerFile,'utf8')!==bytes)throw Error('unsafe_state');
              }
            }else{
              const target=replayFile(oldest);
              save(target,entry);
              if(JSON.stringify(read(target))!==JSON.stringify(entry))throw Error('unsafe_state');
            }
          }
          updated.submissions=[...recent.slice(-15),event.submission_ref];
          updated.submission_turns=Object.fromEntries(updated.submissions.map(ref=>[ref,ref===event.submission_ref?event.turn_ref:
            Object.hasOwn(prior.submission_turns??{},ref)?prior.submission_turns[ref]:undefined]));
          if(event.input_identity||prior.submission_material)updated.submission_material=Object.fromEntries(updated.submissions.map(ref=>
            [ref,ref===event.submission_ref?event.input_identity:prior.submission_material?.[ref]]));
        }
      }
      const threshold=registration.recap_threshold??18;
      if (native&&updated.exchanges!==prior.exchanges&&updated.exchanges>0&&updated.exchanges%threshold===0&&
          !settledContinuity(updated,'exchange')&&!pendingContinuity(updated).some(item=>item.reason==='exchange'))openContinuity(updated,
        {reason:'exchange',cause:'exchange',turn:current.turn,exchange:updated.exchanges,threshold},registration,event.chat);
      const observed=native?observeBudget(updated,event,registration):updated;
      const combinedOpening=!stored&&datedFile;
      if(combinedOpening)rememberNotices(observed,{...observed,combinedOpening},event,registration);
      commitTurn(file,observed,event.chat);
      if (fs.existsSync(pending)) fs.unlinkSync(pending);
      return combinedOpening?{...observed,combinedOpening}:observed;
    }
    if (event.event === 'turn_stop') {
      if (!prior.sequence) return {...prior,status:'available'};
      if (event.turn!==undefined&&event.turn!==prior.sequence){
        if(event.turn>prior.sequence||!annotateTurnEnd(file,event.chat,endedTurn(event.turn,event.origin,event.response_delivery)))
          return {...prior,status:'stale_or_invalid_transition',diagnostic:{code:'stale_or_invalid_transition',remedy:'Preserve the current turn. Reconcile the separately attributed closure.'}};
        return {...prior,status:'available'};
      }
      const previous = prior.turn_state?.state==='interrupted'?prior.turn_state:pendingClosure(location,key,prior.sequence)??prior.turn_state;
      const origin = previous?.origin==='user'||event.origin==='user'?'user':
        previous?.origin==='unknown'||prior.session_identity&&event.turn===undefined?'unknown':event.origin;
      const delivery = event.response_delivery??previous?.response_delivery;
      const updated = {...prior,turn_state:endedTurn(prior.sequence,origin,delivery)};
      saveSession(file,updated);
      annotateTurnEnd(file,event.chat,updated.turn_state);
      if (fs.existsSync(pending)) fs.unlinkSync(pending);
      return {...updated,status:'available'};
    }
    if(event.event==='assertions'){
      if(prior.turn_state?.state!=='active'||pendingStop(location,key))return {...prior,status:'turn_interrupted'};
      const {record,...assertion_result}=assertionTransition(prior,event,scope);
      if(!record)return {...prior,assertion_result};
      const others=(prior.assertion_reviews??[]).filter(item=>item.subject!==event.subject);
      const updated={...prior,assertion_reviews:[...others.slice(-15),record]};
      rememberNotices(updated,{...updated,assertion_result},event,registration);
      saveSession(file,updated);
      if(prior.session_identity&&prior.current_turn?.revision===prior.version)try{
        const viewPath=path.join(path.dirname(file),'T'+prior.sequence+'.json');
        const view=read(viewPath,acquisition.bounds.extent);
        if(view?.context?.current?.version===prior.version&&view.response_id===prior.current_turn.target){
          const checks=assertionSummary(updated);
          const bytes=serialize({...view,assertion_reviews:checks},acquisition.bounds.extent);
          writeAtomic(viewPath,bytes);
        }
      }catch{assertion_result.turn_view='unavailable';}
      return {...updated,assertion_result};
    }
    const payload = Object.fromEntries(eventFields.record.filter(key=>key!=='receipt_basis').map(key=>[key,event[key]]));
    const fingerprint = hash(JSON.stringify(payload));
    const previous = prior.receipts.find(entry=>entry.request_id===event.request_id);
    const retainedSubject = prior.subjects.find(item=>item.subject===event.subject);
    const subject = retainedSubject?.turn===prior.sequence?retainedSubject:undefined;
    const replaced=event.replaces&&prior.subjects.find(item=>item.subject===event.replaces);
    const cancellation=event.relation==='cancellation';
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
    const allowed = [...Object.keys(states[from].next).filter(state=>state!=='intake'||subject),...(subject?[from]:[])];
    const currentValues = {turn:prior.sequence,version:prior.version,subject_state:subject?.state ?? null,allowed_states:[...new Set(allowed)],...(continuationCheck?{continuation:continuationCheck}:{})};
    const rejected = (status,items,receipt)=>({...prior,status,receipt,diagnostic:{code:status,items,current:currentValues,
      remedy:'Correct exactly the listed fields using the current values above, then resubmit with a fresh request_id. Do not infer acceptance.'}});
    if (previous) {
      if (previous.fingerprint!==fingerprint) return rejected('correlation_conflict',[{field:'request_id',rule:'fresh_for_changed_payload',expected:'a new request_id',received:'reused with a different payload'}],
        {disposition:'rejected',request_id:event.request_id,subject:event.subject,turn:event.turn});
      if (event.turn!==prior.sequence) return rejected('stale_or_invalid_transition',[{field:'turn',rule:'current_turn',expected:prior.sequence,received:event.turn}],{...previous.receipt,disposition:'stale'});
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
    if (!cancellation&&!(Object.hasOwn(states[from].next,event.state) || (subject && from===event.state))) transition.push({field:'state',rule:'reachable_state',expected:currentValues.allowed_states,received:event.state});
    if(prior.session_identity&&(requestTerminal(retainedSubject)||prior.closed_requests?.includes(hash(event.subject))||cancellation&&!retainedSubject||
        event.relation==='replacement'&&(!replaced||requestTerminal(replaced)||event.replaces===event.subject||retainedSubject)||
        event.replaces&&event.relation!=='replacement'))
      transition.push({field:'subject',rule:'current_request_disposition',expected:'active request or distinct eligible replacement',received:event.subject});
    if(event.phase&&!(phasesForState[event.state]??[requestPhases[event.state]]).includes(event.phase))
      transition.push({field:'phase',rule:'phase_for_state',expected:phasesForState[event.state]??[requestPhases[event.state]],received:event.phase});
    if(event.act_ref&&prior.subjects.some(item=>item.input===prior.current_input_ref&&item.act_ref===event.act_ref&&item.subject!==event.subject))
      transition.push({field:'act_ref',rule:'unique_request_per_input_act',expected:'distinct act',received:event.act_ref});
    if (transition.length) return rejected('stale_or_invalid_transition',transition,{disposition:'rejected',request_id:event.request_id,subject:event.subject,turn:event.turn});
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
    let knowledge,planReadiness;
    if (governedRecord(event)) {
      const inputs = (interaction?.entries ?? interactions)
        .filter(entry=>entry.subject===event.subject && entry.resolved_turn===event.turn && entry.input_ref)
        .map(entry=>entry.input_ref);
      const verified = verifyKnowledge(scope,event,[...new Set(inputs)],expectedInput,Boolean(prior.session_identity));
      if (verified.status === 'rejected') return {...prior,status:verified.code,receipt:{disposition:'rejected',request_id:event.request_id,subject:event.subject,turn:event.turn},
        diagnostic:{code:verified.code,items:verified.items,...(verified.details?{details:verified.details}:{}),remedy:verified.remedy}};
      const requiredPlanNotice=(prior.message_notices??[]).findLast(item=>item.kind==='plan_explanation'&&
        item.subject===event.subject&&item.facts.plan===verified.plan?.identity);
      if(requiredPlanNotice&&['presented','validated'].includes(verified.plan?.state)&&
          requiredPlanNotice.observations?.presented?.receipt!==verified.plan?.presentation_ref)
        return {...prior,status:'knowledge_plan_invalid',diagnostic:{code:'knowledge_plan_invalid',
          remedy:'Observe the localized explanation before the exact plan and bind its presentation receipt to the plan record.'}};
      knowledge = {status:verified.status,profiles:verified.profiles,pending:verified.pending,...(verified.record_ref?{record_ref:verified.record_ref,record_identity:verified.record_identity,plan:verified.plan}:{})};
      planReadiness=verified.plan_readiness;
    }
    const declaration = knowledge ? {work_item:event.work_item,knowledge} :
      cancellation&&retainedSubject?.work_item?{work_item:retainedSubject.work_item,knowledge:retainedSubject.knowledge}:{};
    const requestFacts=prior.session_identity?{request_revision:prior.version+1,input:prior.current_input_ref,act_ref:event.act_ref,
      phase:event.phase??requestPhases[event.state],disposition:cancellation?'cancelled':'active',replaces:event.replaces}:undefined;
    const current = {subject:event.subject,turn:prior.sequence,state:event.state,level:event.level,related_ticket:event.related_ticket,
      facets:facets(event.facets),relation:event.relation,...declaration,...requestFacts};
    const receipt = {disposition:'accepted',admission_eligibility:'pending_receiver_verification',installation_uid:scope.installation_uid,chat:event.chat,request_id:event.request_id,
      subject:event.subject,turn:prior.sequence,version:prior.version+1,state:event.state,level:event.level,
      related_ticket:event.related_ticket,facets:event.facets,relation:event.relation,...declaration,...(interaction?{interaction:interaction.entry}:{}),
      ...(planReadiness?{knowledge:{...knowledge,plan_readiness:planReadiness}}:{}),
      ...(requestFacts&&{request_revision:requestFacts.request_revision,input:requestFacts.input,act_ref:requestFacts.act_ref,
        phase:requestFacts.phase,request_disposition:requestFacts.disposition,replaces:requestFacts.replaces})};
    const terminalSubject=cancellation?event.subject:event.replaces;
    if(prior.session_identity&&terminalSubject&&(prior.closed_requests?.length??0)>=128)
      return {...prior,status:'subject_capacity_reached'};
    const affected=prior.subjects.filter(item=>item.subject!==event.subject).map(item=>item===replaced?
      {...item,disposition:'replaced',replaced_by:event.subject}:item);
    const questions=(interaction?.entries??interactions).map(item=>item.subject===terminalSubject&&item.status==='pending'?
      {...item,status:'cancelled',resolved_turn:event.turn}:item);
    const updated = {...prior,...(interaction?{interactions:interaction.entries}:{}),version:receipt.version,state:current.state,history:[...prior.history.slice(-15),current],
      ...(terminalSubject&&questions.length&&{interactions:questions}),
      ...(prior.session_identity&&terminalSubject&&{closed_requests:[...(prior.closed_requests??[]),hash(terminalSubject)]}),
      subjects:[...affected.slice(-15),current],
      receipts:[...prior.receipts.slice(-31),{request_id:event.request_id,fingerprint,receipt}]};
    rememberNotices(updated,{...updated,receipt},event,registration);
    commitTurn(file,updated,event.chat);
    return {...updated,status:'record_accepted',receipt};
  };
  // Healthy read-only observations need no exclusive lock. Migration and repair still serialize.
  if(observeOnly&&!event.budget&&!event.outcome)try{return observe(true);}catch{/* Fall back to the serialized path. */}
  const result=locked(path.join(location,'history.lock'),observe,['turn_stop','session_end'].includes(event.event)?[]:[4,9,17]);
  if(event.event==='session_end'&&native&&registration.session_profile==='dated'&&result.status==='busy'){
    directory(path.join(location,key),true);
    try {fs.writeFileSync(pendingSessionEnd(location,key),JSON.stringify({end_ref:event.end_ref}),{flag:'wx',mode:0o600});}
    catch(error){if(error.code!=='EEXIST')throw error;}
  }
  if (event.event==='turn_stop'&&result.status==='busy') {
    // A context-free callback cannot wait or retry through model output. Leave a
    // conservative per-session barrier for the next serialized reconciliation.
    try {
      directory(path.join(location,key),true);
      let earlier=false;
      try{
        const observed=readSession(sessionStateFile(location,key,false,now,event.chat),false);
        earlier=Boolean(observed?.session_identity&&event.turn&&event.turn<observed.sequence);
      }catch{/* Preserve the conservative barrier if current state is unknown. */}
      const target=earlier?path.join(location,key,'late-end-'+event.turn+'.json'):pending;
      fs.writeFileSync(target,JSON.stringify({turn:event.turn,origin:event.origin,response_delivery:event.response_delivery}),{flag:'wx',mode:0o600});
    }
    catch (error) { if(error.code!=='EEXIST') throw error; }
  }
  return result.status==='busy'?{...result,history_reason:'history_state_busy'}:result;
}
function messageObligations(chat,event,registration){
  if(event.event==='turn_stop'||chat.turn_state?.continuation_permitted===false||chat.turn_state?.state==='interrupted')return [];
  const notices=[];
  const add=(kind,timing,facts={},disposition='continue')=>{
    const subject=event.subject??event.gate?.classification?.subject;
    const reference=event.request_id??event.outcome?.attempt??event.gate?.attempt??chat.current_input_ref;
    notices.push({id:hash(JSON.stringify([registration.installation_uid,event.chat,chat.sequence,chat.version,kind,subject,reference,facts])),
      kind,timing,audience:'user',turn:chat.sequence??0,revision:chat.version??0,subject,reference,disposition,facts});
  };
  if(event.event==='session_open'&&(chat.sequence===0||event.resumption)||event.event==='prompt'&&chat.combinedOpening)
    add('entry','before_next_action');
  if(event.event==='record'&&chat.receipt?.disposition==='accepted'&&!chat.receipt.replayed){
    add('classification','before_dependent_work',{level:event.level,state:event.state,facets:event.facets});
    const knowledge=chat.receipt.knowledge,plan=knowledge?.plan,readiness=knowledge?.plan_readiness;
    if(event.state==='planning'&&plan?.state==='draft'){
      if(readiness?.status==='ready')add('plan_explanation','before_plan',{plan:plan.identity,version:plan.version,
        heading:'plan_explanation',views:['before','after']});
      else add('meeting_review','before_plan_readiness',{plan:plan.identity,version:plan.version,
        findings:readiness?.errors?.filter(row=>row.item?.startsWith('plan.meeting')).map(row=>row.item)});
    }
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
  if(fresh.length)state.message_notices=[...retained,...fresh].slice(-24);
  return fresh.length>0;
}
function assertionSummary(chat){
  return chat.assertion_reviews?.slice(-16).map(entry=>{
    const subject=chat.subjects.find(row=>row.subject===entry.subject&&row.turn===chat.sequence);
    const current=subject&&!requestTerminal(subject)&&entry.input===chat.current_input_ref&&
      (entry.evaluated_request_revision??entry.evaluated_version)===(subject.request_revision??chat.version);
    return {subject:entry.subject,turn:entry.turn,input:entry.input,plan:entry.plan,identity:entry.identity,
      assertions:entry.definitions.map(row=>row.id),evaluated_version:entry.evaluated_version,
      outcome:current?entry.outcome:'reassessment_required'};
  });
}
function sharedInstructions(scope, registration, config) {
  const state = (name,records=[])=>({state:name,records});
  function layer(name,root) {
    const locator = registration.instruction_sources?.[name];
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
  const layers = {organization:layer('organization',scope.operations),workspace:layer('workspace',scope.common)};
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

function migrationContext(scope, registration, target) {
  const distribution = path.join(scope.checkout,'dist');
  const procedure = path.join(distribution,'procedures','lifecycle.json');
  const index = path.join(distribution,'migrations','index.json');
  const context = {target,procedure,index,status:'runtime_reconciliation_required'};
  try {
    directory(path.dirname(procedure));
    directory(path.dirname(index));
    const lifecycle = read(procedure);
    const migration = read(index);
    if (!lifecycle?.routes?.adoption || migration?.format !== 1) throw Error('migration_contract_unavailable');
    context.scopes = {};
    for (const name of ['common','runtime','operations']) {
      const disposition = migration.scopes?.[name]?.disposition;
      if (!['not_required','required','unknown'].includes(disposition)) throw Error('migration_scope_unavailable');
      context.scopes[name] = {disposition};
      if (disposition === 'required') {
        const descriptor = 'migrations/'+name+'.json';
        if (migration.scopes[name].descriptor !== descriptor || !read(path.join(distribution,descriptor))) throw Error('migration_descriptor_unavailable');
        context.scopes[name].descriptor = path.join(distribution,descriptor);
      }
    }
  } catch {
    return {...context,status:'migration_procedures_unavailable',
      instruction:'Recover the applicable migration contract. Preserve the owned verified adoption checkpoint and continue independent authorized work.'};
  }
  try {
    const checkpoint = registration.adoption_checkpoint;
    if (typeof checkpoint === 'string' && path.isAbsolute(checkpoint) && inside(scope.owned,checkpoint)) {
      directory(path.dirname(checkpoint));
      const recorded = read(checkpoint);
      if (recorded?.installation_uid === registration.installation_uid && recorded?.verified_commit === target &&
          recorded?.applied_commit === target && typeof recorded?.verification_ref === 'string' && recorded.verification_ref) {
        return {...context,status:'owned_checkpoint_reports_target',
          instruction:'Reuse the owned adoption evidence only while its governing dependencies remain current.'};
      }
    }
  } catch { /* The runtime still needs to reconcile its checkpoint. */ }
  return {...context,instruction:'Execute the applicable adoption and migration procedures before relying on the synchronized target rules. Inspect the owned adoption checkpoint first. Reuse matching verified facts, reconcile unfinished actions and verify before advancing adoption. Keep peer checkpoints unchanged.'};
}
function makeController(config, synchronize = gitSynchronize, runConfig = spawnSync) {
  function modules(ids) {
    const selected = new Set();
    function add(name) {
      if (name === 'bootstrap' || selected.has(name)) return;
      const module = config.modules.find(item=>item.id===name);
      if (!module) return;
      module.dependencies.forEach(add);
      selected.add(name);
    }
    ids.forEach(add);
    return [...selected].map(id=>({id,locator:'modules/'+id+'.json'}));
  }
  function validateReceipt(prior,event,folder,subject,inventory) {
    const {gate}=event,receipt=gate.context_receipt;
    if(!fields(receipt,['surfaces','response_id','version','attempt','action','authority','observation','facets','components','receiver','coverage','effect_identity'])||
       receipt.version!==prior.version||receipt.attempt!==gate.attempt||receipt.action!==(gate.action??null)||
       receipt.effect_identity!==admittedEffect(gate)||
       receipt.authority!==gate.authority||!id(receipt.observation)||!Array.isArray(receipt.facets)||receipt.facets.length>8||
       new Set(receipt.facets).size!==receipt.facets.length||receipt.facets.some(facet=>!Object.hasOwn(config.facets,facet)||config.facets[facet].includes('bootstrap'))||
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
    if(!target||target.status!=='available'||target.turn!==prior.sequence||target.version!==prior.version||!target.receipt_scope)return false;
    const latest=prior.responses?.findLast(entry=>!entry.historical&&entry.status==='available'&&entry.event!=='admission');
    if(latest?.receipt_scope!==target.receipt_scope||latest?.context_generation!==target.context_generation)return false;
    let expected;
    try {
      expected=acquisition.receiptComponents(folder,target);
    } catch { return false; }
    if(!expected)return false;
    if (!subject||[...subject.facets,...gate.effect_scope.facets].some(facet=>!receipt.facets.includes(facet))) return false;
    const requiredFacets=[...new Set([...subject.facets,...gate.effect_scope.facets,...receipt.facets])];
    for(const {id} of modules(requiredFacets.flatMap(facet=>config.facets[facet])))
      expected['module:'+id]=config.module_acquisition?.[id]?.identity;
    const keys=Object.keys(expected);
    let coverage;
    try { coverage=acquisition.receiptCoverage(folder,target,keys); } catch { return false; }
    return coverage&&fields(receipt.coverage,keys)&&fields(receipt.components,keys)&&Object.entries(expected).every(([key,value])=>
      typeof value==='string'&&receipt.components[key]===value&&receipt.coverage[key]===coverage[key]);
  }
  function compose(registration, event, now = new Date(), native = false) {
    let result = {status:'available',state:'intake',history:[],freshness:{status:'not_applicable'},event_kind:event?.event,
      ...(registration.session_profile==='dated'&&{session_profile:'dated'})};
    try {
      if (registration.lifecycle !== 'active') {
        if(registration.lifecycle==='bootstrapping'&&event?.event!=='snapshot'){
          try {
            const scope=workspace(registration);
            result.workspace={root:scope.root,cwd:scope.root,checkout:scope.checkout,operations:scope.operations};
            result.workspace_tools=workspaceTools(scope.common,config.workspace_tools);
            result.runtime_storage=scope.runtimeStorage;
            result.instructions=sharedInstructions(scope,registration,config);
          }
          catch{result.instructions={status:'unavailable',mandatory:{source_identity:config.source_binding?.source_identity??'unknown',prior:'verification_unavailable',status:'verification_unavailable',basis:'Generated workspace verification unavailable; resolve the selected initial target and authorized local prerequisites without claiming adoption.'}};}
        }
        return response({...result,status:'bootstrap_or_inactive'});
      }
      const scope = workspace(registration);
      registration={...registration,project_root:scope.root,owned_scope:scope.owned};
      if(registration.adoption_checkpoint!==undefined)registration.adoption_checkpoint=pathPolicy.resolve(registration.adoption_checkpoint,'registration.adoption_checkpoint',scope.mappings);
      if(registration.instruction_sources){
        const sources={...registration.instruction_sources};
        for(const name of ['organization','workspace'])if(Object.hasOwn(sources,name)&&sources[name]!==null)sources[name]=pathPolicy.resolve(sources[name],'registration.instruction_sources.'+name,scope.mappings);
        registration={...registration,instruction_sources:sources};
      }
      const cwd = directory(event?.cwd ?? scope.root,false,'cwd',scope.mappings);
      if (!inside(scope.root,cwd)) throw pathPolicy.failure('wrong_workspace','cwd','workspace_containment');
      result.workspace = {root:scope.root,cwd,checkout:scope.checkout,operations:scope.operations};
      if(event?.event!=='turn_stop')result.tool_instructions=guidance.discover(scope,registration,knowledgeChecks.workflow.authorizationErrors);
      result.workspace_tools=workspaceTools(scope.common,config.workspace_tools);
      result.runtime_storage=scope.runtimeStorage;
      result.binding = {interface:interfaceVersion,installation_uid:registration.installation_uid,chat:id(event?.chat)?event.chat:undefined,
        registration:path.join(scope.owned,'oop-context-registration.json'),adapter:path.join(scope.owned,'oop-runtime-adapter.js'),
        controller:path.join(scope.checkout,'dist','oop-controller.js'),interpreter:result.workspace_tools.nodejs?.executable??null};
      const invalid = validateEvent(event,config.facets);
      if (invalid) return response({...result,status:invalid.code,diagnostic:{code:invalid.code,items:invalid.items,remedy:invalid.code==='knowledge_declaration_missing'?knowledgeChecks.remedy(invalid.code):
        'Correct exactly the fields listed in items, then resubmit with a fresh request_id. Use snapshot to recover current state. Do not infer acceptance.'}});
      if (!native&&['admission','continuity_delivery','notice_delivery','session_end'].includes(event.event)) return response({...result,status:'invalid_event'});
      if (registration.filesystem_local !== true) return response({...result,status:'local_coordination_unavailable'});
      if (['session_open','prompt'].includes(event.event)) {
        try { result.freshness = freshness(scope,registration,now,synchronize,result.workspace_tools.git); }
        catch { result.freshness = {status:'unavailable'}; }
      }
      if (['operation_entry','operation_completion'].includes(event.event)) {
        result.freshness=read(path.join(scope.common,'oop-daily.json'))??{status:registration.source?'unavailable':'unsupported'};
      }
      if (['session_open','prompt','operation_entry','operation_completion'].includes(event.event)) {
        try { result.operations_binding = operationsBinding(scope,registration,result.workspace_tools.git); }
        catch { result.operations_binding = {status:'unavailable',reason:'check_failed'}; }
      }
      const chat = conversation(scope,event,config.facets,native,registration,validateReceipt,now);
      result = {...result,state:chat.state ?? 'intake',turn:chat.sequence,version:chat.version,history:chat.history ?? [],
        subjects:chat.subjects ?? [],receipts:chat.receipts?.map(entry=>entry.receipt) ?? [],receipt:chat.receipt,
        ...(chat.replayed_submission&&{replayed_submission:true}),
        ...(registration.session_profile==='dated'&&{session_profile:'dated'}),
        ...(chat.receipt?.disposition==='accepted'&&{assessment:{classification:'accepted',receiver:'pending',
          action:registration.availability?.action??'unverified',completion:registration.availability?.completion??'unverified',
          decision:'not_evaluated',effect:'not_attested'}}),
        ...(chat.interactions?.length?{interactions:chat.interactions}:{}),
        uncorrelated_retained_claims:chat.uncorrelated_retained_claims===true,status:chat.status ?? 'available',...(chat.diagnostic?{diagnostic:chat.diagnostic}:{}),
        ...(Array.isArray(chat.errors)&&chat.errors.length?{session_errors:chat.errors.slice(-retention.errors)}:{}),
        // UX-09: report a non-active turn and a stopped previous turn; an active turn adds no bytes.
        ...(chat.turn_state&&(chat.turn_state.state!=='active'||event.admission_context===true)?{turn_state:chat.turn_state}:{}),...(chat.prior_turn?{prior_turn:chat.prior_turn}:{})};
      if (chat.status==='busy') result.diagnostic={code:'busy',reason:chat.history_reason,message:'OOP controller diagnostic: session state is busy.',
        remedy:'Group equivalent occurrences, then reconcile owned state and correlated receipts. Preserve live or unverifiable locks.'};
      const pending=pendingContinuity(chat);
      if (pending.length) result.continuity_obligations=pending;
      if (event.event==='snapshot'&&chat.continuity_obligations?.length)
        result.continuity_receipts=chat.continuity_obligations.filter(continuityClosed);
      result.admission=chat.admission;
      if(chat.layout_migration)result.layout_migration=chat.layout_migration;
      if(chat.session_end)result.session_end={...chat.session_end,state:chat.session_ended?'ended':'resumed'};
      if(chat.session_identity&&chat.sequence)result.knowledge_input_reference=knowledgeChecks.inputReference(event.chat,chat.sequence,chat.current_input_ref);
      if(chat.assertion_result)result.assertion_result=chat.assertion_result;
      if(chat.session_identity)result.assertion_reviews=assertionSummary(chat);
      result.delivery_status=chat.delivery_status;
      result.notice_status=chat.notice_status;
      if(event.event==='snapshot'&&chat.message_notices?.length)
        result.notice_receipts=chat.message_notices.filter(item=>item.turn===chat.sequence).map(({id,kind,observations})=>({id,kind,observations}));
      result.outcome_status=chat.outcome_status;
      if (event.event==='snapshot'&&chat.action_outcomes?.length) result.action_outcomes=chat.action_outcomes;
      if (event.event==='snapshot'&&chat.effect_bindings?.length) result.effect_bindings=chat.effect_bindings;
      const threshold=registration.recap_threshold??18;
      if (native && event.event==='prompt' && result.status==='available' && !chat.replayed_submission &&
          pending.some(item=>item.reason==='exchange'&&item.exchange===chat.exchanges)) {
        result.recap={clause:'R27',exchange:chat.exchanges,threshold,instruction:recapInstruction};
      }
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
      if (['session_open','prompt'].includes(event.event)) {
        // ENF-02: outcomes of undecoded native events are retained without delivery and disclosed here.
        // Only outcomes newer than this chat's previous response are disclosed, so each is reported once.
        try { const unbound = path.join(scope.owned,'context','unbound'), since = Date.parse(chat.responses?.at(-1)?.written_at ?? '') || 0;
          const count = fs.readdirSync(unbound).filter(name=>name.startsWith('r-')&&name.endsWith('.json')&&fs.statSync(path.join(unbound,name)).mtimeMs>since).length;
          if (count) result.unbound_diagnostics = {count,location:unbound}; } catch { /* No retained undecoded outcome. */ }
      }
      if (event.event!=='turn_stop') {
        try { result.instructions = sharedInstructions(scope,registration,config); }
        catch { result.instructions = {status:'unavailable'}; }
      }
      if (result.freshness.status === 'synchronized') {
        result.migration = migrationContext(scope,registration,result.freshness.target);
      }
    } catch (error) { result.status = error.session?.code==='turn_checkpoint_unavailable'?error.session.code:'context_unavailable'; result.diagnostic=pathPolicy.diagnostic(error) ?? sessionDiagnostic(error) ?? {code:'context_unavailable',remedy:'Reconcile the owned registration, local paths and session store under current repair authority. Preserve safe active state; never claim acceptance or bypass host consent.'}; }
    return response(result);
  }
  function reviewDirective(delivery,entry,target){
    return {reason:delivery.reason,turn:entry.turn??0,revision:entry.version??0,target,
      ...(delivery.review&&{review:delivery.complete_review?'complete_current_context':'route_input'}),
      ...(delivery.review_target&&{review_target:delivery.review_target})};
  }
  // Current turn views and exact response targets share the same source-bound context.
  function deliver(owned, chat, output, eventName, codes = [], generation) {
    const location = directory(path.join(owned,'context'),true);
    const key = id(chat) ? sessionKey(chat) : null;
    const context = output.context ?? {};
    if(['turn_interrupted','turn_checkpoint_unavailable'].includes(context.status)&&context.session_profile==='dated')
      return {locator:null,delivery:{mode:'state_unavailable',reason:context.status}};
    if(context.status==='session_migration_required'||context.status==='correlation_conflict'&&eventName==='prompt')
      return {locator:null,delivery:{mode:'state_unavailable',reason:context.status}};
    const currentStateFile=key&&sessionStateFile(location,key,false,new Date(),chat);
    const message=output.delivery?.message;
    const {source_binding,workspace,binding,instructions,tool_instructions,workspace_tools,runtime_storage,freshness,migration,operations_binding,module_basis,routing,procedure}=message??{};
    const refreshIdentity=acquisition.dependency({source_binding,workspace,binding,instructions,tool_instructions,workspace_tools,runtime_storage,freshness,migration,operations_binding,
      module_basis,routing_index:routing?.index,procedure_identity:procedure?.identity});
    let reusable;
    if(currentStateFile&&!codes.length&&(context.replayed_submission||context.session_profile==='dated'&&
        ['session_open','operation_entry','operation_completion'].includes(eventName)&&!context.publication&&!context.outcome_status&&
        (!context.notice_requirement||context.notice_requirement.kind==='entry')&&!context.continuity?.hold&&!context.continuity_obligations?.length&&!context.unbound_diagnostics)){
      const state=readSession(currentStateFile,false);
      if(state&&stoppedTurn(state,location,key)&&eventName!=='session_open')
        return {locator:null,delivery:{mode:'state_unavailable',reason:'turn_interrupted'}};
      const receipt=state?.responses?.findLast(item=>item.status==='available'&&!item.historical&&item.turn===state.sequence&&item.version===state.version&&
        item.refresh_identity===refreshIdentity&&(eventName!=='session_open'||item.event==='session_open')&&
        (!generation||item.context_generation===generation));
      if(receipt&&receipt.context_generation===generation&&receipt.content_identity){
        try {
          pathPolicy.inspect(receipt.locator,'response','file');
          if(fs.statSync(receipt.locator).size<=acquisition.bounds.extent&&
              acquisition.identity(fs.readFileSync(receipt.locator,'utf8'))===receipt.content_identity){
            const review=Boolean(state.context_refresh&&state.context_refresh.acquired!==true);
            return {locator:receipt.locator,response_id:receipt.response_id,
              delivery:{mode:'deep',reason:review?'required_refresh_pending':'current_context_reused',review,complete_review:review,
                review_target:review?state.context_refresh.response_id:undefined}};
          }
        }catch{/* An unavailable exact target needs ordinary bounded recovery. */}
      }
      if(state&&context.replayed_submission&&state.current_turn?.pending&&fs.existsSync(path.join(location,key))){
        const ownedFolder=directory(path.join(location,key));
        for(const name of fs.readdirSync(ownedFolder).filter(file=>pendingIndexName.test(file)).slice(-8).reverse()){
          try{
            const {entry,errors}=read(path.join(ownedFolder,name));
            if(entry.event!==eventName||entry.status!=='available'||entry.turn!==state.sequence||entry.version!==state.version||
                entry.refresh_identity!==refreshIdentity||entry.context_generation!==generation||!pendingIndexName.exec(name)?.[1]||
                pendingIndexName.exec(name)[1]!==entry.response_id)continue;
            const target=path.join(ownedFolder,entry.response_id+'.json');
            pathPolicy.inspect(target,'response','file');
            if(fs.statSync(target).size>acquisition.bounds.extent)continue;
            const bytes=fs.readFileSync(target,'utf8'), stored=JSON.parse(bytes);
            if(acquisition.identity(bytes)!==entry.content_identity||stored.session!==chat||stored.response_id!==entry.response_id)continue;
            reusable={entry,errors,bytes,stored};
            break;
          }catch{/* Reconcile only an exact, accessible owned response. */}
        }
      }
    }
    const responseId = reusable?.entry.response_id??'r-'+Date.now().toString(36)+'-'+randomUUID().slice(0,8);
    const folder = directory(path.join(location,key ?? 'unbound'),true);
    const file = path.join(folder,responseId+'.json');
      const record = {format:1,type:'oop_controller_response',response_id:responseId,session:key?chat:null,event:eventName ?? null,
      written_at:reusable?.stored.written_at??new Date().toISOString(),status:context.status ?? 'context_unavailable',context:output.delivery?.message ?? {status:context.status,diagnostic:context.diagnostic}};
    if(generation)record.context={...record.context,context_generation:generation};
    const entries = reusable?.errors??codes.map(code=>({response_id:responseId,code,created_at:record.written_at,
      event:record.event,...(code==='busy'&&context.busy_phase?{phase:context.busy_phase}:{}),
      ...(code==='busy'&&context.diagnostic?.reason?{reason:context.diagnostic.reason}:{}),
      message:'OOP controller diagnostic: '+code+'. Group equivalent occurrences and present newly actionable conditions before authorized repair. Presentation is not resolution or authority.'}));
    if (entries.length) record.context={...record.context,session_errors:[...(record.context.session_errors??[]),...entries].slice(-retention.errors)};
    if (output.delivery?.message) record.context.context_manifest=entries.length?
      acquisition.manifest(record.context):output.delivery.message.context_manifest;
    const dependency_identity=acquisition.dependency(record.context);
    const stored=reusable?.stored??acquisition.factor(record,folder);
    const reviewComponents=Object.fromEntries(['kernel','index','knowledge','oop'].map(key=>[key,stored.definitions[key]?.identity]));
    const submissionRulesIdentity=record.context.context_manifest?.components.submission_rules;
    const recoveryComponents={...stored.definitions,...(submissionRulesIdentity&&{submission_rules:{identity:submissionRulesIdentity,derived_from:'submission'}})};
    const adopted=module_basis==='resolve_against_owned_verified_adoption'&&record.status==='available';
    const moduleDescriptors=adopted?Object.fromEntries(Object.entries(config.module_acquisition??{}).map(([id,value])=>['module:'+id,value])):{};
    const receiptModules=adopted?record.context.current.modules.map(({id})=>'module:'+id):[];
    const receiptComponents=adopted?Object.fromEntries([
      ...Object.entries(recoveryComponents).filter(([key])=>!['diagnostics','submission_rules'].includes(key)).map(([key,value])=>[key,value.identity]),
      ...receiptModules.map(key=>[key,moduleDescriptors[key]?.identity??null])]):null;
    const receiptScope=receiptComponents?acquisition.identity(JSON.stringify(receiptComponents)):null;
    stored.recovery={format:1,dependency_identity,bounds:acquisition.bounds,delivery:'pointer',
      refresh_identity:refreshIdentity,...(generation&&{context_generation:generation}),components:{...recoveryComponents,...moduleDescriptors},
      ...(adopted&&{receipt:{components:receiptComponents}}),
      acquisition:{command:'acquire',invocation:context.binding?.interpreter?{executable:context.binding.interpreter,args:[context.binding.controller,owned,'acquire']}:null,
        input:{event:'acquire',chat:chat??null,response_id:responseId,transaction:'<episode-id>',offset:0,depth:0}},
      rule:'Acquire missing or uncertain applicable components before dependent work. Set component to a key in recovery.components, using module:<id> for each selected module. Prefer one transfer with verified segment_bytes capacity after allowing for framing. On truncation reduce it at the first unverified offset. Inspect status first. On context_changed use only the returned transaction, target and next_offset or reconcile the owned snapshot. Check actual received segments, contiguous coverage, extent and final identity. Reuse currently available matching bytes. Defer the dependent action until the receiver verifies its complete current closure. Independent authority and stop controls apply.'};
    const storedBytes=reusable?.bytes??serialize(stored),content_identity=acquisition.identity(storedBytes);
    const indexEntry=reusable?.entry??{response_id:responseId,event:record.event,status:record.status,
      refresh_identity:refreshIdentity,...(generation&&{context_generation:generation}),
      definitions:Object.values(stored.definitions).map(value=>value.locator),
      ...(receiptComponents&&{receipt_scope:receiptScope,module_source:record.context.source_binding?.source_identity}),
      components:Object.fromEntries(Object.entries(recoveryComponents).map(([key,value])=>[key,value.identity])),
      turn:context.turn ?? null,version:context.version ?? null,dependency_identity,content_identity,written_at:record.written_at};
    const marker=key?path.join(folder,responseId+'.pending-index'):undefined;
    try {
      if(!reusable){
        if (marker) fs.writeFileSync(marker,serialize({entry:indexEntry,errors:entries}),{flag:'wx',mode:0o600});
        if (marker) writeAtomic(file,storedBytes);
        else fs.writeFileSync(file,storedBytes,{flag:'wx',mode:0o600});
      }
    } catch (error) { error.locator=file; throw error; }
    try { return indexResponse(); }
    catch(error) {
      if (!key || !['EPERM','EACCES','EBUSY'].includes(error.code)) throw error;
      const stat=fs.lstatSync(file);
      if (!stat.isFile()||stat.nlink!==1||stat.size!==Buffer.byteLength(storedBytes)||
          !pathPolicy.aliasFree(file)||fs.readFileSync(file,'utf8')!==storedBytes) throw error;
      acquisition.resolve(stored,folder);
      const diagnostic={response_id:responseId,code:'local_coordination_unavailable',phase:'history',
        reason:'history_state_unverified',event:record.event,created_at:new Date().toISOString(),
        message:'The response was saved, but its history state could not be verified. Obtain a current snapshot before dependent work.'};
      let pending=true;
      try {
        writeAtomic(path.join(folder,responseId+'.deferred.pending-index'),serialize({entry:indexEntry,errors:[...entries,diagnostic]}),0o600);
      } catch {
        pending=false;
      }
      return {locator:file,response_id:responseId,dependency_identity,
        delivery:{mode:'state_unavailable',reason:pending?'history_state_unverified':'history_diagnostic_unavailable'},
        retention:{status:'maintenance_deferred',pending}};
    }

    function indexResponse() {
      const maintenance=['session_open','prompt'].includes(eventName)||!eventName;
      let plan;
      if(maintenance)try { plan=prune(location,key??''); }
      catch(error){if(error.code!=='ENOENT')throw error;plan={candidates:[],remaining:true,overLimit:false};}
      const pending=key?[...new Set(fs.readdirSync(folder).flatMap(name=>{
        const match=pendingIndexName.exec(name);
        return match && match[1]!==responseId?[match[1]]:[];
      }))].sort():[];
      let delivery={mode:'deep',reason:'current_context_required'};
      function decide(state, indexed) {
        const current=!!state&&(indexEntry.turn??0)===state.sequence&&(indexEntry.version??0)===state.version;
        const stopped=state&&stoppedTurn(state,location,key);
        if(context.diagnostic?.reason==='history_state_busy'||record.status==='available'&&!current)
          return {mode:'state_unavailable',reason:context.diagnostic?.reason??'history_state_unverified',
            episode:hash(JSON.stringify([key,state?.sequence,state?.version,'history'])).slice(0,16)};
        if(stopped&&eventName!=='session_open')return {mode:'state_unavailable',reason:'turn_interrupted'};
        const deep=reason=>({mode:'deep',reason});
        if(record.status!=='available'||instructions?.status!=='available'){
          return deep('current_context_required');
        }
        const previous=state.context_refresh;
        const routingReview=eventName==='session_open'||eventName==='prompt';
        const changed=Boolean(previous)&&(previous.identity!==refreshIdentity||
          Boolean(generation&&previous.generation&&previous.generation!==generation));
        const verified=Boolean(generation&&previous?.generation===generation&&!changed);
        const continuity=changed?'changed':verified?'unchanged':'unknown';
        const requiredAvailable=Object.values(reviewComponents).every(Boolean);
        const inputNumber=state.exchanges??state.sequence;
        const coveredOpening=verified&&requiredAvailable&&inputNumber===1&&previous?.turn===0&&
          previous.event==='session_open'&&previous.acquired===true;
        const scheduled=eventName==='session_open'&&state.sequence===0||
          eventName==='prompt'&&inputNumber>0&&(inputNumber-1)%3===0&&!coveredOpening;
        if(scheduled||generation&&!verified){
          if(indexed)state.context_refresh={identity:refreshIdentity,generation,turn:state.sequence,event:eventName,
            response_id:responseId,written_at:record.written_at,required_components:reviewComponents};
          if(scheduled)return {...deep('scheduled_refresh'),review:routingReview,complete_review:true,review_target:responseId,continuity};
        }
        const carried=context.session_profile==='dated'&&!changed&&previous&&previous.acquired!==true&&routingReview;
        if(carried||routingReview&&context.session_profile==='dated'&&generation&&!verified){
          return {...deep(carried?'required_refresh_pending':'context_changed'),review:true,complete_review:true,
            review_target:carried?previous.response_id:responseId,continuity};
        }
        const hasUnacquiredError=(Array.isArray(state.errors)?state.errors:[]).some(error=>error.code!=='index_reconciled' &&
          error.reason!=='history_state_busy'&&!state.acquired_context_errors?.includes((error.response_id??error.created_at)+':'+error.code));
        const reason=continuity==='changed'?'context_changed':!verified?'continuity_unverified':
          !requiredAvailable?'review_components_unavailable':previous?.acquired!==true?'review_acquisition_incomplete':
          hasUnacquiredError||entries.length||context.unbound_diagnostics?'actionable_diagnostic':
          context.knowledge_obligations?'pending_knowledge_obligations':'verified_current_context';
        return {mode:reason==='verified_current_context'?'light':'targeted',reason,continuity,opening_review:coveredOpening&&eventName==='prompt',
          review:routingReview,reminder:{turn:state.sequence,version:state.version,state:record.context.current?.state,
          refresh_response:verified&&routingReview?previous?.response_id:undefined,
          knowledge_reference:record.context.knowledge_input?.reference,prior_turn:record.context.prior_turn}};
      }
      const indexed = locked(path.join(location,'history.lock'),()=>{
        const started=process.hrtime.bigint();
        const journal = path.join(owned,'oop-enforce-errors.jsonl');
        if (fs.existsSync(journal) && !fs.existsSync(path.join(owned,'oop-enforce-errors.lock')) && fs.lstatSync(journal).isFile()) {
          const unread = fs.readFileSync(journal,'utf8').split('\n').filter(line=>line.includes('"read":false')).length;
          fs.unlinkSync(journal);
          entries.push({response_id:responseId,code:'legacy_journal_retired',created_at:record.written_at,
            message:'OOP controller diagnostic: an observed error journal was retired; '+unread+' unread entries were discarded. Diagnostics are now delivered in session responses.'});
        }
        let reconciled=0,turnLocator;
        if (key) {
          const sessionFile = sessionStateFile(location,key,false,new Date(),chat);
          const state = readSession(sessionFile) ?? {sequence:0,version:0,state:'intake',history:[],subjects:[],receipts:[]};
          const outcomes=[];
          for (const response_id of pending.slice(0,8)) {
            const target=path.join(folder,response_id+'.json');
            const ordinary=path.join(folder,response_id+'.pending-index');
            const deferred=path.join(folder,response_id+'.deferred.pending-index');
            const file=fs.existsSync(deferred)?deferred:ordinary;
            if (!fs.existsSync(target)) {
              try {
                if (Date.now()-fs.lstatSync(file).mtimeMs>retention.minimum_retention_hours*3600000) outcomes.push({file,status:'content_unavailable'});
              } catch (error) { if (error.code!=='ENOENT') throw error; }
              continue;
            }
            try {
              const outcome=acquisition.reconcileIndex(folder,{chat,response_id},state);
              if (outcome) outcomes.push(outcome);
            } catch { outcomes.push({file,status:'content_unavailable'}); }
          }
          const currentRevision=(indexEntry.turn??0)===state.sequence&&(indexEntry.version??0)===state.version;
          if(eventName!=='turn_stop')delivery=decide(state,true);
          if(currentRevision&&state.sequence===0&&path.basename(sessionFile)==='T0.json'&&
              record.status==='available'&&eventName==='session_open'){
            const opening_context={...record,recovery:stored.recovery,delivery:reviewDirective(delivery,indexEntry,responseId)};
            try{
              serialize({...state,opening_context},acquisition.bounds.extent);
              state.opening_context=opening_context;
              turnLocator=sessionFile;
            }catch{/* The same exact owned response remains recoverable through the normal bounded route. */}
          }
          if(currentRevision&&state.sequence>0&&path.basename(sessionFile)==='T0.json'&&['available','record_accepted'].includes(record.status)&&
              ['prompt','record','snapshot'].includes(eventName)){
            turnLocator=path.join(path.dirname(sessionFile),'T'+state.sequence+'.json');
            const view={...record,recovery:stored.recovery,definitions:stored.definitions,delivery:reviewDirective(delivery,indexEntry,responseId),
              ...(state.turn_state?.state!=='active'&&{termination:state.turn_state})};
            const source=context.module_base;
            const used={};
            let remaining=acquisition.bounds.extent-Buffer.byteLength(serialize(view));
            if(adopted&&typeof source==='string'){
              for(const module of record.context.current.modules){
                const descriptor=config.module_acquisition?.[module.id];
                if(!descriptor||descriptor.total_bytes>remaining)continue;
                try {
                  const ref=path.join(source,'modules',module.id+'.json');
                  pathPolicy.inspect(ref,'module','file');
                  const text=fs.readFileSync(ref,'utf8');
                  if(acquisition.identity(text)!==descriptor.identity||Buffer.byteLength(text)!==descriptor.total_bytes)continue;
                  used[module.id]={identity:descriptor.identity,content:JSON.parse(text)};
                  remaining-=descriptor.total_bytes;
                }catch{/* The exact adopted acquire route remains available. */}
              }
            }
            if(Object.keys(used).length){
              const candidate={...view,applicable_modules:used};
              try { serialize(candidate,acquisition.bounds.extent); view.applicable_modules=used; }
              catch {/* Use grouped bounded acquisition when inline material exceeds transport limits. */}
            }
            const bytes=serialize(view,acquisition.bounds.extent);
            writeAtomic(turnLocator,bytes);
            if(fs.readFileSync(turnLocator,'utf8')!==bytes)throw Error('unsafe_state');
            state.current_turn={turn:state.sequence,revision:state.version,locator:path.basename(turnLocator),target:responseId};
          }
          const entry={...indexEntry,locator:file,...(!currentRevision&&{historical:true})};
          const ordered=[...(state.responses??[]).filter(prior=>prior.response_id!==responseId),entry]
            .sort((left,right)=>left.written_at.localeCompare(right.written_at));
          // Repeated refusal must not evict the current receiver's prerequisite.
          const prerequisite=ordered.findLast(item=>!item.historical&&item.event!=='admission'&&item.status==='available'&&
            item.turn===state.sequence&&item.version===state.version);
          state.responses=ordered.slice(-retention.response_index);
          if(prerequisite&&!state.responses.includes(prerequisite))state.responses[0]=prerequisite;
          state.errors = [...(Array.isArray(state.errors)?state.errors:[]),...entries].slice(-retention.errors);
          saveSession(sessionFile,state);
          for (const outcome of outcomes) acquisition.finishIndex(outcome);
          reconciled=outcomes.length;
          acquisition.finishIndex({file:marker,status:currentRevision?undefined:'context_changed'});
        }
        return {reconciled,turnLocator,pending_observed:pending.length,lock_ms:Number(process.hrtime.bigint()-started)/1e6};
      },key&&record.status==='available'&&eventName!=='turn_stop'?[4,9,17]:[]);
      if(indexed.status==='busy'){
        let observed;
        if(key&&eventName!=='turn_stop')try{observed=readSession(sessionStateFile(location,key,false,new Date(),chat),false);}catch{/* No usable snapshot. */}
        if(key&&eventName!=='turn_stop')delivery=decide(observed,false);
        return {locator:file,response_id:responseId,dependency_identity,delivery,retention:{status:'index_busy',reason:'history_index_busy',pending:!!key}};
      }
      const cleanup=plan?locked(path.join(location,'history.lock'),()=>applyRetention(plan,location,key??'',
        key?readSession(sessionStateFile(location,key,false,new Date(),chat)):undefined)):undefined;
      const maintenanceResult=cleanup&&cleanup.status!=='busy'?cleanup:{status:'maintenance_deferred',removed:0,deferred:plan?.candidates.length??0};
      return {locator:file,response_id:responseId,dependency_identity,
        delivery:indexed.turnLocator?{...delivery,turn_view:{file:indexed.turnLocator,turn:indexEntry.turn??0,revision:indexEntry.version??0,target:responseId,identity:content_identity}}:delivery,
        retention:{...maintenanceResult,...indexed}};
    }
  }
  function operationsBinding(scope, registration, tool) {
    const recorded = registration.operations_binding;
    if (recorded === undefined) return {status:'not_recorded'};
    if (!recorded || recorded.profile !== 'git' || !Array.isArray(recorded.entries) || !recorded.entries.length || recorded.entries.length > 16 ||
        recorded.entries.some(item=>!item || !/^[a-z_]{1,64}$/.test(item.entry) || typeof item.key !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9.-]{0,127}$/.test(item.key) ||
          typeof item.value !== 'string' || item.value.length > 1024)) return {status:'unavailable',reason:'invalid_recorded_binding'};
    if (!verifiedGit(tool,runConfig)) return {status:'unavailable',reason:'configuration_tool_unavailable'};
    const env = {...process.env,GIT_TERMINAL_PROMPT:'0',GIT_OPTIONAL_LOCKS:'0'};
    for (const name of Object.keys(env)) if (/^GIT_(?:DIR|WORK_TREE|COMMON_DIR|CONFIG(?:_.*)?)$/i.test(name)) delete env[name];
    const items = [];
    for (const item of recorded.entries) {
      const run = runConfig(tool.executable,['-C',scope.operations,'config','--local','--get',item.key],{env,encoding:'utf8',timeout:5000,windowsHide:true});
      if (run.error) return {status:'unavailable',reason:'configuration_tool_unavailable'};
      if (run.status === 1) items.push({entry:item.entry,expected:'recorded value',observed:'absent'});
      else if (run.status !== 0) return {status:'unavailable',reason:'configuration_unreadable'};
      else if (run.stdout.replace(/\r?\n$/,'') !== item.value) items.push({entry:item.entry,expected:'recorded value',observed:'different'});
    }
    return items.length ? {status:'drift',items,action:'Restore the listed repository-scoped entries from the recorded binding under current authority before any effect on operations.'} : {status:'verified'};
  }
  function response(result) {
    const busyPhase = result.busy_phase ??
      (result.status === 'busy' ? 'history' :
        result.freshness?.status === 'busy' ? 'checkout' :
          result.instructions?.status === 'busy' ? 'shared_instructions' : undefined);
    if (busyPhase) result.busy_phase = busyPhase;
    const current = states[result.state];
    const location = result.workspace ? path.join(result.workspace.checkout,'dist') : config.distribution;
    const pendingMigration = result.migration && result.migration.status !== 'owned_checkpoint_reports_target';
    const knowledgeRequired=(result.subjects??[]).some(item=>!item.facets?.includes('technical_adoption')&&['G2','G3','G4'].includes(item.level)&&!requestTerminal(item));
    const classified = [...new Set((result.subjects ?? []).filter(item=>item.turn===result.turn).flatMap(item=>item.facets))];
    const currentStates=[...new Set([result.state,...(result.subjects??[]).filter(item=>item.turn===result.turn).map(item=>item.state)])];
    const context = {...result,module_base:location,
      module_basis:pendingMigration?'candidate_target_requires_adoption':'resolve_against_owned_verified_adoption',
      modules:modules([...currentStates.flatMap(state=>states[state].modules),...classified.flatMap(facet=>config.facets[facet]),
        ...(result.event_kind==='session_open'?['entry']:[]),...(result.recap||result.continuity_obligations?.length?['continuity']:[]),
        ...(result.continuity?.due||result.continuity_obligations?.length?['handoff']:[]),...(result.publication?['tickets','execution']:[]),
        ...(knowledgeRequired?['knowledge']:[]),...(pendingMigration?['migration-distribution']:[])]),
      reachable:Object.entries(current.next).map(([state,consequence])=>({state,consequence,modules:modules(states[state].modules)}))};
    const {state,modules:currentModules,workspace,history,turn,version,freshness,migration,status,module_base,module_basis,instructions,binding,receipt,subjects,receipts,diagnostic} = context;
    const invoke = mode=>binding?.interpreter ? {executable:binding.interpreter,args:[binding.controller,path.dirname(binding.registration),mode],stdin:'one UTF-8 JSON object; no executable interpolation'} : null;
    const operational = binding && Number.isSafeInteger(turn) && turn>0 && Number.isSafeInteger(version);
    const allowedFacets = Object.keys(config.facets).filter(facet=>!config.facets[facet].some(module=>['bootstrap','producer'].includes(module))).sort();
    const stateRoutes = Object.fromEntries([...new Set(['intake',...currentStates])].map(state=>[state,{same_state_update:state,
      reachable:Object.entries(states[state].next).map(([state,consequence])=>({state,consequence,modules:modules(states[state].modules)}))}]));
    const subjectStates = (subjects??[]).filter(item=>item.turn===turn).map(item=>({subject:item.subject,state:item.state}));
    // PROP-02: a payload that is accepted as is once its values are replaced by the actual classification.
    const example = operational ? {event:'record',chat:binding.chat,request_id:'r'+turn+'-1',subject:'s'+turn+'-1',turn,expected_version:version,
      state:'inquiry',level:'G0',related_ticket:false,facets:[allowedFacets.includes('information')?'information':allowedFacets[0]],relation:'independent'} : null;
    const dynamic = {availability:operational?'ready':'unavailable',
      submission:{invocation:invoke('record'),example,subject_states:subjectStates,},
      snapshot:{invocation:invoke('snapshot'),input:{event:'snapshot',chat:binding?.chat}},
      shared_instructions:{status:instructions?.status},
      next:operational?'Load applicable context, classify each pending subject, invoke record using the resolved executable and argument vector, then inspect the correlated acknowledgment before dependent reliance. Follow reachable consequences and independent authority checks.':'Use the bootstrap/adoption or scoped repair procedure for the actual unavailable dependency. Do not invent chat, turn, revision, successful installation or acceptance. Continue independent authorized work.'};
    const fixed = {
      knowledge_contract:{locator:path.join(location,config.knowledge_contract?.path??'knowledge-contract.json'),content_identity:config.knowledge_contract?.content_identity??null,versions:knowledgeChecks.workflow.versions},
      interface:interfaceVersion,
      actor:'The receiving runtime of the bound installation and actual native chat.',
      triggers:['session_open','prompt','operation_entry','operation_completion','record_response','snapshot_recovery','changed_effective_scope','completion_reassessment','supported_context_recovery'],
      prerequisites:'Current project/installation identity, applicable adopted context, actual host capability and independent authority. Binding locators describe the configured route, not proof that it is installed. No substantive classification submission is possible without an actual current prompt turn.',
      force:'MUST; derived procedure under the applicable complete OOP clauses, not independent effect authority.',
      timing:'Acquire and apply the complete current knowledge procedure before classification. Classify and submit every new subject, including G0, before its substantive answer or dependent effect. A new prompt is a new turn, not necessarily a new subject. Reuse the subject identifier for continuation, clarification or correction; classify changed effective scope before the newly affected effect. Record each applicable state transition before relying on it and inspect its acknowledgment. Reassess completion and recovery; do not create artificial transitions or tickets.',
      context:{action:'Read complete applicable modules at module_base plus locator, and their dependency closure, before dependent work. current.modules lists the current state closure; routing.routes lists reachable states with their modules. Load only missing or stale context; never audit release hashes. When module_basis requires adoption, reconcile the owned checkpoint and migration instructions first.'},
      lifecycle:{entry:path.join(location,'entry.json'),procedure:path.join(location,'procedures','lifecycle.json'),bootstrap:path.join(location,'procedures','bootstrap.json'),
        action:'When bootstrapping or inactive, read the resolved entry and bootstrap procedure and execute its applicable ordered steps under current authority. Acquire both complete source-bound mandatory procedures in this response; distinguish missing, altered or unavailable context and repair only authorized owned state. Initial target is not adopted state; never audit the OOP repository or read PROTOCOL.md. On adoption or recovery, read the resolved lifecycle route and referenced complete procedure before dependent reliance; preserve the owned verified checkpoint and actual partial effects.'},
      shared_instructions:{
        tool_guidance:'Apply complete tool guidance embedded in this response from the verified tool-type JSON source before dependent integration work. Missing or invalid guidance blocks dependent integration readiness only. Shared guidance never transfers native consent.',
        authorization:'Reuse a verified scoped mandate for required ordinary publication; obtain only missing native consent through the documented active-turn mechanism. If the turn cannot remain active, state the exact pending action, required authorization and observable resume condition. Persist formal grants through owned sources and regenerated views; approvals are not performance or verification.',
        action:'Apply complete response instructions under canonical precedence and actual adopted-checkpoint applicability. Missing, conflicting or unavailable layers require scoped source reconciliation before dependent work. Preserve independent authorized work; no locator, digest or runtime claim grants authority.'},
      submission:{required:eventFields.record.filter(key=>!optionalRecordFields.includes(key)),
        governed_required:{when:'level G2, G3 or G4 in planning, execution or verification without technical_adoption',fields:knowledgeFields,otherwise:'omit these fields'},
        contract_locator:path.join(location,'interfaces.json')+'#/enforcement',
        schema:{event:{const:'record'},chat:{value:'the bound native chat shown in example.chat'},
          request_id:{type:'string',pattern:identifierRule,rule:'fresh for every new payload; reuse only to replay the identical payload after an uncertain result'},
          subject:{type:'string',pattern:identifierRule,rule:'bounded subject identifier, never raw request text; reuse it for continuation, clarification or correction'},
          turn:{type:'integer',value:'the current turn shown in example.turn'},
          expected_version:{type:'integer',value:'the version shown in example.expected_version for the first record of the turn; after each accepted record, receipt.version of that record'},
          state:{enum:Object.keys(states),rule:'the first record of a subject in this turn selects one state from context.routing.routes.intake.reachable; intake itself is never submitted'},
          level:{enum:['G0','G1','G2','G3','G4']},related_ticket:{type:'boolean',rule:'JSON true or false, never a string; false when no real ticket is related'},
          facets:{type:'array',max_items:8,unique:true,items:'exact strings from allowed_facets; unresolved material applicability is not an empty known classification'},
          relation:{enum:relations},cwd:{optional:true,type:'string',rule:'the actual working folder inside the registered workspace'},
          interaction:{optional:true,type:'object',rule:'UX-02/07: record the bounded question before asking, then record its attributable disposition on the actual answer turn. Inspect the interface for fields and the receipt for correlation.'},
          receipt_basis:{optional:true,type:'string',rule:'Use context.receipt_basis only while the governing instructions remain available. An exact eligible match requests a compact correlated receipt; otherwise use the complete returned context.'},
          work_item:{governed_only:true,type:'string',pattern:identifierRule},domains:{governed_only:true,type:'array',min_items:1,max_items:16,items:'unique domain identifiers the effective scope touches; declare conservatively'},
          knowledge:{governed_only:true,format:knowledgeChecks.workflow.versions.declaration,record_ref:'Safe operations-relative work-item locator',record_identity:'Content identity of canonical serialization of its extracted knowledge record',profiles:'Up to 16 entries {id, revision, content_identity, disposition, reason unless applied, steps:[{step_id, disposition}]} for every applicable profile',missing_domains:'Optional entries {domain, gap_ref} for declared domains outside the derived index'},
          unknown_fields:'rejected'},
        rules:['Replace every example value with the actual classification of the subject; the example only shows a payload shape that the controller accepts.',
          'Never submit state intake. A new subject in this turn starts from one state of state_routes.intake.reachable.',
          'After each accepted record, use its receipt.version as expected_version for the next record.',
          'Omit optional and governed-only fields that do not apply; never send null for them.',
          'Send turn and expected_version as JSON integers and related_ticket as a JSON boolean.',
          'On rejection, correct exactly the fields listed in diagnostic.items using diagnostic.current, then resubmit with a fresh request_id.'],
        route_resolution:'For a new or new-turn subject use state_routes.intake.reachable. For a retained current-turn subject resolve its state in subject_states and use context.routing.routes[state].reachable; same_state_update is only for a real classification reassessment without an artificial lifecycle step. Load that selected route module closure before dependent work.',
        allowed_facets:allowedFacets,
        acceptance:'Require type=oop_context, matching source_binding/interface, context.status=record_accepted and context.receipt.disposition=accepted. Match installation_uid, chat, request_id, subject, turn, state, level, related_ticket, facets, relation and the resulting version against the submitted payload; first acceptance has version=expected_version+1. Replayed receipts attest their original accepted revision, never a newer transition. Exit 0, JSON syntax or a chat declaration is insufficient.',
        failure:'Any other disposition is unaccepted. For stale, busy, timeout or lost response, retrieve snapshot and inspect retained correlated receipts and actual current state before retry. A matching accepted receipt resolves uncertainty; absence is not proof of failure after retention expiry. Never overwrite concurrent state or silently replay a new prompt. Changed payload requires a fresh request_id. Missing acceptance blocks claims of recorded completion and dependent work, while independent authorized work may continue with the limitation disclosed.'},
      tickets:{validator:path.join(location,'oop-ticket.js'),rule:reminder+' Validate each candidate before publication with --allocation for creation or --prior for updates. Apply the publication decision at each significant checkpoint, before dependent reliance or handoff. Require actual conditional canonical readback.'},
      snapshot:{effect:'Read current turn, revision, subjects with their knowledge summaries, bounded accepted receipts and session errors; no turn increment, daily synchronization or instruction-view rewrite. Set admission_context:true to create a current immutable acquisition target after classification; verify its returned acquisition_locator and complete receiver closure before dependent admission.'},
      user_stop:'UX-09: ended or uncertain turns cannot continue. Treat origin, observed response delivery and continuation as separate facts. prior_turn carries closure evidence on the next prompt; follow only the new input. unbound_diagnostics counts undecoded events.',
      session_store:{location:binding?path.join(path.dirname(binding.registration),'context'):null,
        rule:'Acquire missing applicable components before dependent effects. Reuse complete matching instructions only while available now. Use the owned root-first acquire command for bounded segments, or an authorized equivalent complete delivery. Delivery-only envelopes do not restart recovery. Missing, stale or altered targets require bounded recovery and a current snapshot where needed.',
        errors:'session_errors retains up to 16 controller occurrences. Group proven equivalent occurrences without losing IDs. Present first and materially changed actionable diagnostics, original and translation, before repair. Retain scoped presentation and recovery evidence separately. No acknowledgment command exists. Never edit session files.',
        retention:{idle_expiry_days:retention.idle_expiry_days,minimum_retention_hours:retention.minimum_retention_hours,session_soft_limit:retention.session_soft_limit,total_bytes:retention.total_bytes,response_index:retention.response_index}},
      limits:'At most 16 retained subjects, 16 history entries and 32 receipts per chat; session state stays within 65536 bytes with 16384 reserved for recovery, compacted oldest first, and retained receipts keep knowledge identities only. Technical attributed claims only, no raw prompts, secrets or unrelated chat content. Context delivery and acceptance grant no host permission and prove no effect.'
    };
    delete fixed.actor;delete fixed.triggers;delete fixed.force;delete fixed.session_store.retention;delete fixed.session_store.location;
    const identity = acquisition.identity(acquisition.encode(fixed));
    // PROP-04: direct record and snapshot responses carry the procedure by identity plus its dynamic parts.
    const procedure = {...fixed,identity,...dynamic,submission:{...fixed.submission,...dynamic.submission},snapshot:{...fixed.snapshot,...dynamic.snapshot},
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
        'R14: Run the knowledge validator on every candidate profile, index or work item before publication and never publish a failing candidate.',
        'KP-14: Perform these obligations without offering them as options. Resolve the current input reference, linked correction evaluations, decision dispositions and resource-bound evidence under the complete mandatory procedure in this response.'],
      validator:binding?.interpreter&&workspace?{executable:binding.interpreter,args:[path.join(path.dirname(binding.controller),'oop-knowledge.js'),'work-item',workspace.operations,'<work-item-file>','--transition','<planning|presentation|in_progress|execution|verification|completed|closed>'],
        index_check:[path.join(path.dirname(binding.controller),'oop-knowledge.js'),'index',workspace.operations,'--check']}:null}:undefined;
    if (knowledgeObligations) context.knowledge_obligations = knowledgeObligations;
    const knowledgeInput={reference:binding?.chat&&turn?result.knowledge_input_reference??knowledgeChecks.inputReference(binding.chat,turn):null,basis:binding?.chat&&turn?'native_event':'unavailable',procedure:'Read the complete source-bound mandatory knowledge-profile procedure in this response before dependent G2-G4 work; classify the current input, reconcile relevant retained work and disclose unresolved knowledge obligations. No raw prompt is retained.'};
    context.knowledge_input=knowledgeInput;
    // PROP-05: every value once; reachable states live only in procedure.submission.state_routes.
    const common={oop:runtimeOperationalRules().split(/(?<=\.) /),profiles:runtimeOperationalRules('profiles').split(/(?<=\.) /),adoption:runtimeOperationalRules('upgrade')};
    if(context.session_errors?.length)context.diagnostic_groups=groupDiagnostics(context.session_errors);
    const instructionSet={...(instructions??{status:'unavailable'}),common,common_identity:'sha256:'+hash(JSON.stringify(common))};
    const routing={index:config.routing_index,base:modules(['core','intake','context']),routes:stateRoutes,
      rule:'Inspect the current complete index at user entry and select the actual next action from request, state, applicable additional instructions, effects, authority, risk and uncertainty. Record selected component identities, reasons, availability and unresolved conditions compactly in current action context. Load the complete selected dependency closure where missing or uncertain. Reachable states are navigation. Reassess changes before dependent effects.'};
    context.instructions=instructionSet;context.routing=routing;context.tool_instructions=result.tool_instructions;
    context.delivery_policy=config.delivery_policy;
    if(result.assessment)context.assessment=result.assessment;
    const receiptBasis=acquisition.dependency({source_binding:config.source_binding,workspace,workspace_tools:result.workspace_tools,runtime_storage:result.runtime_storage,instructions:instructionSet,
      tool_instructions:result.tool_instructions,module_basis,procedure_identity:procedure.identity});
    context.receipt_basis=receiptBasis;
    const message = {source_binding:config.source_binding,delivery_policy:config.delivery_policy,kernel:config.kernel,orientation,
      workspace_tools:result.workspace_tools,runtime_storage:result.runtime_storage,
      tool_instructions:result.tool_instructions,workspace,history,current:{state,turn,version,modules:currentModules},module_base,module_basis,freshness,migration,status,instructions:instructionSet,
      recap:result.recap,continuity:result.continuity,publication:result.publication,notice_requirement:result.notice_requirement,
      notice_status:result.notice_status,notice_observation:result.notice_observation,notice_receipts:result.notice_receipts,session_end:result.session_end,
      notice_obligations:result.notice_obligations,assertion_reviews:result.assertion_reviews,
      continuity_obligations:result.continuity_obligations,continuity_receipts:result.continuity_receipts,admission:result.admission,delivery_status:result.delivery_status,action_outcomes:result.action_outcomes,effect_bindings:result.effect_bindings,outcome_status:result.outcome_status,
      routing:{...routing,index:routing.index&&{...routing.index,module_identities:config.module_identities}},binding,receipt,receipt_basis:receiptBasis,
      subjects:subjects?.filter(item=>item.turn===turn),receipt_history:{count:receipts?.length??0,retrieval:'Invoke the resolved procedure.snapshot to inspect complete bounded context.receipts before uncertain retry.'},
      uncorrelated_retained_claims:result.uncorrelated_retained_claims,diagnostic,session_errors:result.session_errors,operations_binding:result.operations_binding,
      knowledge_obligations:knowledgeObligations,knowledge_input:knowledgeInput,interactions:result.interactions,turn_state:result.turn_state,prior_turn:result.prior_turn,unbound_diagnostics:result.unbound_diagnostics,busy_phase:busyPhase,
      busy_recovery:busyPhase?'Inspect current owned state and correlated receipts before any bounded retry. Preserve live or unverifiable locks. Verify the affected operation and report whether it resumed or remains blocked.':undefined,procedure};
    message.context_manifest=acquisition.manifest(message);
    context.context_manifest=message.context_manifest;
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
    if(!source||inventory?.source!==source||!nonempty(inventory.discovery)||!Array.isArray(expected)||
       !Array.isArray(observed)||expected.some(item=>!item)||!['A','B'].every(kind=>expected.some(item=>item?.kind===kind))||
       new Set(expected.map(item=>item?.id)).size!==expected.length)return {verified:false,reason:'inventory_unverified'};
    const results=expected.map(item=>{
      const matches=observed.filter(row=>row?.id===item.id),row=matches[0];
      const required=contractBytes();
      const actual=row?.components?.oop;
      const editionGap=inventory.contract==='2.0'&&(!actual||actual.identity!==acquisition.identity(required)||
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
    const portable=plan?.contract==='2.0';
    if(!source||plan?.source!==source||(!portable&&plan.contract!==undefined)||!nonempty(plan.revision)||(!portable&&!nonempty(plan.discovery))||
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
      const controls=portable?rule?.controls:null;
      const supported=['receiver','admission','exclusive','record','audit','coverage'];
      if(portable&&(!Array.isArray(controls)||controls.some(c=>!supported.includes(c))||
         !nonempty(rule?.basis)||e.prerequisites!==true))gaps.add('requirements_unverified');
      const needs=c=>Array.isArray(controls)&&controls.includes(c);
      if(e.authorized!==true)gaps.add('authority_unverified');
      if(e.uncertain===true)gaps.add('reconciliation_required');
      for(const key of ['record','audit'])if(needs(key)&&e[key]!==true)gaps.add(key+'_unverified');
      if(e.instructions!==true)gaps.add('instructions_unverified');
      if(rule?.kind==='independent'&&(e.bounded!==true||e.necessary!==true))gaps.add('scope_unverified');
      const exclusive=rule?.kind==='protected'||rule?.exclusive===true||needs('exclusive');
      const admission=exclusive||needs('admission')||(!portable&&rule?.kind!=='independent');
      if(rule?.kind!=='independent'||admission){
        if(e.classification!==true)gaps.add('classification_unverified');
        if(rule?.kind==='completion'&&(plan.phase==='planning'?e.outcome_observable!==true:e.outcome!==true))
          gaps.add('outcome_unverified');
      }
      if((admission||needs('receiver'))&&e.receiver!==true)gaps.add('receipt_unverified');
      if(needs('coverage')&&(!nonempty(plan.discovery)||e.inventory_complete!==true||e.coverage!==true))gaps.add('coverage_unverified');
      if(admission){
        const paths=Array.isArray(e.paths)?e.paths:[];
        if(!paths.length||!nonempty(plan.discovery)||((!portable||exclusive||needs('coverage'))&&e.inventory_complete!==true))gaps.add('paths_unverified');
        for(const p of paths){
          const facts=assessPath(p,commands);
          if(!facts.installed||((!portable||exclusive)&&!facts.coverage)||p?.revision!==plan.revision||
             p.kind!==(rule?.kind==='completion'?'completion':'action')||
             !nonempty(p.event)||Object.keys(commands?.admission??{}).filter(key=>key.split('|').includes(p.event)).length!==1)
            gaps.add('path_unverified');
          for(const key of facts.gaps){
            if(key==='exclusive'&&!exclusive)continue;
            if(portable&&!exclusive&&key==='completion')continue;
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
      const archives=new Map(),value=compactState(state,archives);
      return {status:'fits',bytes:Buffer.byteLength(serialize(value,sessionLimits.state_bytes)),targets:archives.size};
    } catch(error) {
      return {status:'held',diagnostic:sessionDiagnostic(error)??{code:'output_invalid'}};
    }
  }
  function diagnose(registration,manifest,adapter) {
    const commands=manifest.supported_commands,paths=Array.isArray(registration.admission_paths)?registration.admission_paths:[];
    const inventory=registration.surface_inventory;
    const routes=paths.map(row=>{
      const facts=assessPath(row,commands);
      const current=row?.adapter===adapter&&row.host===manifest.host&&row.version===manifest.runtime_version&&
        row.source===source&&Object.keys(commands.admission??{}).some(key=>key.split('|').includes(row.event));
      return {kind:row?.kind,event:row?.event,configured:current&&facts.installed,
        denial:!current||!facts.installed?'unsupported':facts.prevention?'observed':'unknown',
        failure_refusal:'unknown',exclusive:current&&facts.installed&&facts.exclusive?'observed':'unknown',gaps:facts.gaps};
    });
    const bytes=Buffer.from(contractBytes());
    const policy=config.delivery_policy;
    const binding=policy?.source_binding?.source_identity===source&&policy.mandatory_oop?.content_identity===acquisition.identity(bytes);
    const instances=inventory?.source===source&&Array.isArray(inventory.instances)?inventory.instances:[];
    return {format:1,contract:'2.0',source,installation_uid:registration.installation_uid,adapter,
      binding:binding?'verified':'failed',acquisition:{component:'oop',total_bytes:bytes.length,identity:acquisition.identity(bytes),preparation:binding?'verified':'failed',receiver:'unknown'},registration:'configured',configuration:configurationIdentity({commands,paths,inventory}),
      delivery:instances.map(item=>({id:item?.id,kind:item?.kind,scope:item?.scope,precedence:item?.precedence,status:'configured'})),
      discovery:'unverified',routes,admission:Object.fromEntries(['action','completion'].map(kind=>[kind,
        routes.some(row=>row.kind===kind&&row.configured)?'configured':'unsupported'])),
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
  return {compose,response,deliver,config,diagnose,groupDiagnostics,contractBytes,projectSession,observeContext,completionDisposition,verifyDeliveryPolicy,verifySurfaces,assessPath,assessObjective,configurationIdentity,compareConfiguration,protectedAttempt,reconcileInstallation,resolveResponse:(record,folder)=>acquisition.resolve(record,folder),
    recoverHistoryLock:acquisition.recoverHistoryLock,verifyReceived:acquisition.verifyReceived,
    acquire:(root,input,registration)=>acquisition.acquire(root,input,{read:readSession,save:saveSession,diagnostic:sessionDiagnostic,locked,sessionKey,sessionStateFile,pendingStop,
      writer:state=>!state.layout_activation||registration?.session_profile==='dated'&&
        (state.layout_writer===undefined||state.layout_writer===registration.session_writer),
      distribution:config.distribution,modules:config.module_acquisition,
      verifyDeliveryPolicy:config.delivery_policy?verifyDeliveryPolicy:undefined})};
}
async function runCLI(controller, args = process.argv.slice(2)) {
  const runtime=contextRuntime(controller,controller.config.adapter_template);
  let input='',failure;
  const timer=setTimeout(()=>{failure='input_timeout';process.stdin.destroy();},4000);
  try {process.stdin.setEncoding('utf8');for await(const chunk of process.stdin){input+=chunk;if(Buffer.byteLength(input)>65536){failure='input_limit';break;}}}
  catch {failure??='input_invalid';}
  finally {clearTimeout(timer);}
  const output=await runtime.execute(args,failure?'':input,failure);
  function failed(){process.exitCode=1;}
  process.stdout.on('error',failed);process.stderr.on('error',failed);
  process.stdout.write(output.stdout);process.stderr.write(output.stderr);process.exitCode=output.exitCode;
}
if (typeof module !== 'undefined') module.exports = {makeController,gitSynchronize,reminder,runCLI};
