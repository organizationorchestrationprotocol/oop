'use strict';
// Producer-only fixture authoring. No supplied fact is authenticated by this helper.
const fs=require('node:fs'),path=require('node:path');
const k=require('../knowledge-records.cjs').knowledgeRecords();
const {sessionFile}=require('./context-session.cjs');
const observed='2026-01-02T00:00:00Z';
const workflow=k.workflow;
const phases=workflow.contract().$defs.waterfall.properties.phases.items.properties.id.enum;
function flow(phase,label){
 return {format:'oop-view-graph-1',graph:{kind:'flow',phase,nodes:[
  {id:'activity',role:'activity',label},{id:'outcome',role:'outcome',label:'Work item checked'}
 ],links:[{from:'activity',to:'outcome'}]}};
}
function assurePlan(plan){
 const attribution={plan_identity:workflow.planIdentity(plan),actor:'fixture-runtime',observed_at:observed};
 plan.review={...attribution,outcome:'passed',evidence_ref:'fixture://semantic-review',readability:{plain_language:true,complete_cases:true,example_guidance:true,presentation_fidelity:true,visual_aids:true}};
 plan.presentation={...attribution,audience:'fixture-owner',evidence_ref:'fixture://presentation'};
 return plan;
}
const waterfall={summary:'Check and update the work item.',
 phases:['Check scope.','Check effects.','Plan the edit.','Ask the owner.','Edit the item.','Read back the item.','Share the result.'].map((outcome,index)=>({id:phases[index],outcome})),
 components:{affected:[{target:'Work item',consequence:'The record is updated.',verification:'Read back the record.'}]},
 people:{none_reason:'The test item has no users.'},
 use_cases:{status:'unavailable',reason:'No actors in this fixture.',evidence:'Fixture scope excludes user interaction.',reassess_when:'An actor is added.'},
 flow:{status:'ready',before:flow('before','Inspect manually'),after:flow('after','Inspect the updated record')},
};
const retainedProvenance=()=>({kind:'retained_source',plans:[],research:[],source_refs:['fixture://retained-method']});
function fixturePlan(profiles,workItem){
 const perspective=p=>({profile:p.id,revision:p.revision,steps:p.steps.map(s=>s.step_id),conclusions:['Apply the declared method within its scope.'],findings:[],
  trace:p.steps.filter(step=>step.disposition!=='not_applicable').map(step=>({control:step.step_id,activities:['INSPECT']}))});
 const views=profiles.map(perspective);if(!views.length)views.push({profile:'KP-PREPARATION',revision:1,steps:[],conclusions:['No applicable profile declared.'],findings:[]});
 const plan=assurePlan({format:1,id:'PLAN-'+workItem,version:1,work_item:workItem,objective:'Perform the scoped fixture work.',interpretation:[],perspectives:{lead:views[0],consultations:views.slice(1)},profiles:profiles.map(p=>({id:p.id,revision:p.revision,content_identity:p.content_identity,publication:'published'})),scoped_entries:[],draft_profiles:[],steps:[{id:'INSPECT',action:'Inspect the item.',effect_refs:[],verification:'A current item is visible.',expected_evidence:'An observed item identifier.'}],effects:[],decisions:[],candidate_concepts:[],state:'validated',waterfall:structuredClone(waterfall)});
 plan.validation={plan_identity:workflow.planIdentity(plan),source_ref:'fixture://owner-validation',owner:'fixture-owner',observed_at:observed,statement_en:'The identified fixture plan is approved.',original_ref:'fixture://original-validation',conditions_satisfied:true};return plan;
}
function currentRecord(record,index,{input='input-1',workItem='WI-1'}={}){
  record={format:1,schema_ref:'oop-knowledge-record-1',plan_history:[],incorporations:[],publications:[],work_item:workItem,scopes:[],work_state:{id:'state-1',resources:[{id:'artifact',revision:'1'}]},
    input_coverage:[{id:input,source_ref:'fixture://input',observed_at:observed,basis:'runtime_declared',status:'classified',event_refs:['input-information']}],
    events:[{id:'input-information',input_ref:input,kind:'information',statement:'Inspect the current work.',source_ref:'fixture://input',observed_at:observed,affected_profiles:[]}],decisions:[],...record};
  record.profiles=record.profiles.map(p=>({...p,read_at:p.read_at??observed,steps:(p.steps??[]).map(s=>s.disposition!=='applied'?s:{...s,evidence:typeof s.evidence==='object'?s.evidence:{reference:s.evidence??'fixture://observation',observed_at:observed,profile_revision:p.revision,step_identity:index.profiles.find(e=>e.id===p.id)?.steps.find(e=>e.step_id===s.step_id)?.step_identity??'sha256:'+'0'.repeat(64),work_state:record.work_state.id,resources:structuredClone(record.work_state.resources)}})}));
  if(!record.plan)record.plan=fixturePlan(record.profiles,workItem);
  if(!record.coverage)record.coverage=[{id:'NEED-1',need:'Inspect the item.',domain:record.domains[0],
    competency:'Result verification',status:'covered',method:'Inspect the current result.',activity_ref:record.plan.steps[0].id,
    source:{locator:'fixture://verification',part:'Inspection criteria',observed_at:observed,version:'1',
      contribution:'Defines the scoped observation.',limitations:'Fixture only.',class:'reference_practice'}}];
  return record;
}
function bindRecord(w,event){
  if(!event.knowledge||event.knowledge.format!==undefined)return event;
  let index;try{index=JSON.parse(fs.readFileSync(path.join(w.operations,k.INDEX),'utf8'));}catch{index=k.emptyIndex();}
  const profiles=event.knowledge.profiles.map(p=>({...p,steps:p.steps??[]}));
  const gaps=(event.knowledge.missing_domains??[]).map(m=>({id:m.gap_ref,description:'Missing domain.',affected_work:'Fixture work.',action:'new_profile',action_ref:m.domain,resume_condition:'Profile available.',status:'open'}));
  for(const p of profiles)for(const s of p.steps)if(s.disposition==='gap'){s.gap_ref='GAP-STEP';if(!gaps.some(g=>g.id===s.gap_ref))gaps.push({id:s.gap_ref,description:'External observation.',affected_work:'Fixture work.',action:'external_dependency',action_ref:'WI-DEPENDENCY',resume_condition:'Observation available.',status:'open'});}
  const record=currentRecord({classification:{level:event.level,facets:event.facets},domains:event.domains,profiles,missing_domains:event.knowledge.missing_domains??[],gaps,profile_changes:[],evaluations:[],next_action:'Inspect the result.',updated_at:observed,installation_uid:w.registration.installation_uid},index,{input:k.inputReference(event.chat,event.turn,fs.existsSync(sessionFile(w.owned,event.chat))?JSON.parse(fs.readFileSync(sessionFile(w.owned,event.chat),'utf8')).session_state?.current_input_ref:undefined),workItem:event.work_item});
  if(event.state==='planning'){
    record.plan.state='draft';
    delete record.plan.validation;
    delete record.plan.presentation;
  }
  const record_ref=event.work_item+'.json';
  fs.writeFileSync(path.join(w.operations,record_ref),JSON.stringify({id:event.work_item,state:'in_progress',knowledge:record}));
  return {...event,knowledge:{format:1,record_ref,record_identity:k.identity(k.canonical(record)),profiles:profiles.map(p=>({...p,steps:p.steps.map(s=>({step_id:s.step_id,disposition:s.disposition}))})),...(event.knowledge.missing_domains?{missing_domains:event.knowledge.missing_domains}:{})}};
}
module.exports={currentRecord,bindRecord,fixturePlan,retainedProvenance,assurePlan};
