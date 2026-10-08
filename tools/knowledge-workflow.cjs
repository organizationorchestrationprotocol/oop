'use strict';
// Shared structural contracts. Valid records are attributed declarations, not authenticated consent or effect evidence.
function knowledgeWorkflow(){
  const {createHash}=process.getBuiltinModule('node:crypto');
  const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v),text=v=>typeof v==='string'&&!!v.trim(),id=v=>text(v)&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(v);
  const list=v=>Array.isArray(v),unique=v=>list(v)&&new Set(v).size===v.length;
  const ordered=v=>list(v)?v.map(ordered):object(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,ordered(v[k])])):v;
  const identity=v=>'sha256:'+createHash('sha256').update(JSON.stringify(ordered(v))).digest('hex');
  const date=v=>text(v)&&Number.isFinite(Date.parse(v));
  const only=(v,keys)=>object(v)&&Object.keys(v).every(k=>keys.includes(k));
  const nonblank=value=>typeof value==='string'?text(value):Object.values(value).every(nonblank);
  const versions=Object.freeze({declaration:1,profile:1,index:1,record:1,plan:1,authorization:1});
  const planEvidence=['review','presentation','validation'];
  const planFields=['format','id','version','work_item','objective','interpretation','perspectives','profiles','scoped_entries','draft_profiles','steps','effects','decisions','candidate_concepts','research','waterfall','meeting','assertions','state',...planEvidence];
  const optionalPlanFields=['research','waterfall','meeting','assertions',...planEvidence];
  const phases=['requirements','impact_analysis','design','approval','implementation','verification','transition'];
  const recordFields=['format','work_item','classification','domains','scopes','work_state','input_coverage','events','decisions','profiles','missing_domains','gaps','profile_changes','evaluations','next_action','updated_at','installation_uid','plan','plan_history','incorporations','publications','schema_ref'];
  // Single source of string limits: the contract schema and the validator read the same table.
  const textLimits=Object.freeze({'locator':512,'declaration.profiles.reason':512,'resource.revision':256,'evidence.reference':4096,
    'profile.sources.locator':1024,'profile.sources.observed':256,'profile.sources.observed_at':64,'profile.staleness_triggers.reference':1024,
    'record.input_coverage.source_ref':1024,'record.input_coverage.reason':1024,'record.decisions.statement':2048,'record.decisions.none_reason':1024,
    'record.next_action':2048,'record.updated_at':64,'record.gaps.action_ref':512,'record.profiles.read_at':64,'record.profiles.reason':1024,
    'record.profiles.steps.reason':1024,'record.profile_changes.publication_ref':512,'record.profile_changes.reason':1024,
    'event.source_ref':1024,'event.statement':2048,'event.deliverable_ref':1024,'event.reason':1024,'event.decision_ref':1024,
    'evaluation.trigger':1024,'evaluation.finding':2048,'reconciliation.search':2048,'reconciliation.differences':2048,
    'reconciliation.sources_read':2048,'reconciliation.unavailable':2048,'reconciliation.conflicts':2048,'reconciliation.exemption.reason':1024});
  const planIdentity=p=>identity(Object.fromEntries(Object.entries(p??{}).filter(([k])=>k!=='state'&&!planEvidence.includes(k))));
  const contentIdentity=content=>'sha256:'+createHash('sha256').update(content).digest('hex');
  function meetingErrors(plan,index,readResource,{record,inspectDraft,inspectPublication,requireAssertions=true}={}){
    const meeting=plan?.meeting;
    if(!meeting||requireAssertions&&!plan.assertions?.length)return ['plan.meeting_or_assertions'];
    const problems=[];
    const reviewedVersion=meeting.reviewed_version??plan.version;
    if(reviewedVersion!==plan.version){
      try {
        const prior=record.plan_history.find(row=>row.id===plan.id&&row.version===reviewedVersion);
        const snapshot=JSON.parse(readResource(prior.reference));
        const {reviewed_version,...basis}=meeting;
        if(reviewedVersion>=plan.version||!prior||snapshot.version!==reviewedVersion||snapshot.work_item!==plan.work_item||
            planIdentity(snapshot)!==prior.identity||identity(snapshot.meeting)!==identity(basis))throw Error('meeting_history');
      } catch {problems.push('plan.meeting.reviewed_version');}
    }
    let reviewedIndex=index;
    try {
      const bytes=readResource(meeting.super_ref);
      if(typeof bytes!=='string'||contentIdentity(bytes)!==meeting.super_identity)throw Error('identity');
      const superProfile=JSON.parse(bytes);
      if(schemaErrors(superProfile,'superProfile').length||superProfile.index_identity!==meeting.index_identity)throw Error('coverage');
      for(const source of superProfile.strategy){
        if(!text(source.ref)||!['canonical','prompt'].includes(source.provenance)||
            contentIdentity(readResource(source.ref))!==source.content_identity)throw Error('strategy');
        if(source.provenance==='prompt'&&!strategyConfirmed(source,record,readResource))throw Error('confirmation');
      }
      const drafts=superProfile.drafts??[];
      const expected=plan.profiles.filter(profile=>profile.publication==='draft');
      if(drafts.length!==expected.length||!unique(drafts.map(draft=>draft.id))||expected.some(profile=>
          !drafts.some(draft=>draft.id===profile.id&&draft.revision===profile.revision&&
            draft.content_identity===profile.content_identity&&inspectDraft?.(draft))))throw Error('drafts');
      if(meeting.index_identity!==identity(index)){
        const baseline=JSON.parse(readResource(superProfile.index_ref));
        if(identity(baseline)===meeting.index_identity&&inspectPublication&&
            reconciledMeetingIndex(plan,baseline,index,superProfile.drafts,record,inspectPublication))reviewedIndex=baseline;
      }
    }catch{problems.push('plan.meeting.super_profile');}
    if(meeting.index_identity!==identity(reviewedIndex))problems.push('plan.meeting.index_identity');
    const coverage=new Map(meeting.coverage.map(row=>[row.id,row]));
    if(coverage.size!==meeting.coverage.length||coverage.size!==reviewedIndex.profiles.length||
        reviewedIndex.profiles.some(row=>coverage.get(row.id)?.revision!==row.revision||
          coverage.get(row.id)?.content_identity!==row.content_identity))
      problems.push('plan.meeting.coverage');
    const participants=new Map(meeting.participants.map(row=>[row.id,row]));
    if(participants.size!==meeting.participants.length||
        meeting.coverage.some(row=>row.disposition==='relevant'&&!participants.has(row.id))||
        plan.profiles.some(row=>!participants.has(row.id))||
        meeting.participants.some(row=>!plan.profiles.some(profile=>profile.id===row.id&&profile.revision===row.revision&&
          profile.content_identity===row.content_identity)))
      problems.push('plan.meeting.participants');
    if(meeting.super_before===meeting.super_after||meeting.participants.some(row=>row.before===row.after))
      problems.push('plan.meeting.working_revisions');
    const observed=(ref,expected,perspective,phase,profile)=>{
      try{
        const bytes=readResource(ref),wrapper=JSON.parse(bytes);
        return contentIdentity(bytes)===expected&&!schemaErrors(wrapper,'meetingContribution').length&&
          wrapper.work_item===plan.work_item&&wrapper.plan_version===reviewedVersion&&wrapper.perspective===perspective&&
          wrapper.phase===phase&&wrapper.profile_identity===profile&&date(wrapper.observed_at)&&text(wrapper.summary);
      }catch{return false;}
    };
    if(!observed(meeting.super_before_ref,meeting.super_before,'super','before')||
        !observed(meeting.super_after_ref,meeting.super_after,'super','after')||meeting.participants.some(row=>
          !observed(row.report,row.before,row.id,'before',row.content_identity)||
          !observed(row.response,row.after,row.id,'after',row.content_identity)))problems.push('plan.meeting.contributions');
    if(meeting.findings.some(row=>row.disposition==='unresolved'||row.knowledge_changed&&
        (!row.rereview||row.refreshed_super!==meeting.super_after||!reviewScope(plan,meeting,row,readResource))))
      problems.push('plan.meeting.rereview');
    if(requireAssertions&&(!unique(plan.assertions.map(row=>row.id))||plan.steps.some(step=>!plan.assertions.some(row=>row.requirement===step.id))))
      problems.push('plan.assertions.coverage');
    return problems;
  }
  function reviewScope(plan,meeting,finding,readResource){
    const trace=finding.dependencies;
    if(!trace||schemaErrors(trace,'meetingDependencies').length||finding.disposition==='owner_decision'&&
        !plan.decisions.some(item=>trace.decisions.includes(item.id)))return false;
    const resolvable=(refs,rows)=>unique(refs)&&refs.every(ref=>rows.some(row=>row.id===ref));
    if(!resolvable(trace.profiles,meeting.participants)||!resolvable(trace.findings,meeting.findings.filter(row=>row.id!==finding.id))||
        !resolvable(trace.steps,plan.steps)||!resolvable(trace.decisions,plan.decisions)||!resolvable(trace.assertions,plan.assertions??[]))
      return false;
    if(trace.change!=='bounded'&&finding.rereview!=='full')return false;
    if(trace.change==='bounded'&&(!trace.profiles.length||!trace.steps.length&&!trace.decisions.length&&!trace.assertions.length))return false;
    try {return trace.sources.length>0&&trace.sources.every(source=>contentIdentity(readResource(source.ref))===source.identity);}
    catch{return false;}
  }
  function strategyConfirmed(source,record,readResource){
    if(!record?.installation_uid||!text(source.confirmation_ref))return false;
    const approval=JSON.parse(readResource(source.confirmation_ref));
    if(authorizationErrors(approval).length||approval.decision!=='granted'||approval.revocation.status!=='current'||
        !approval.scope.installations.includes(record.installation_uid)||!approval.actions.includes('confirm_strategy')||
        approval.conditions.length||approval.plan_ref!==null||approval.source_ref===source.confirmation_ref||
        Date.parse(approval.observed_at)>Date.now()||approval.expires_at&&Date.parse(approval.expires_at)<=Date.now()||
        !approval.scope.resources.some(row=>row.target==='organizational_knowledge'&&row.ref===source.ref)||
        !approval.scope.resources.some(row=>row.target==='strategy_content'&&row.ref===source.content_identity))return false;
    const decision=JSON.parse(readResource(approval.source_ref));
    return schemaErrors(decision,'strategyConfirmationObservation').length===0&&
      decision.authorization===approval.id&&decision.authority===approval.granted_by&&
      decision.installation_uid===record.installation_uid&&decision.workspace===approval.scope.workspace&&
      decision.destination===source.ref&&decision.content_identity===source.content_identity&&decision.observed_at===approval.observed_at;
  }
  function reconciledMeetingIndex(plan,baseline,index,drafts,record,inspectPublication){
    if(plan.state!=='validated'||plan.validation?.plan_identity!==planIdentity(plan)||!list(drafts)||
        !list(baseline.profiles)||!list(record?.incorporations))return false;
    const prior=new Map(baseline.profiles.map(row=>[row.id,row]));
    const current=new Map(index.profiles.map(row=>[row.id,row]));
    if(prior.size!==baseline.profiles.length||current.size!==index.profiles.length||
        [...prior.keys()].some(id=>!current.has(id))||['format','type','identity'].some(key=>baseline[key]!==index[key]))return false;
    return index.profiles.every(row=>{
      const old=prior.get(row.id);
      if(old&&identity(old)===identity(row))return true;
      const reviewed=plan.profiles.find(profile=>profile.id===row.id&&profile.revision===row.revision&&profile.publication==='draft');
      const draft=drafts.find(entry=>entry.id===row.id&&entry.revision===row.revision&&entry.content_identity===reviewed?.content_identity);
      const concepts=plan.candidate_concepts.filter(concept=>concept.target.id===row.id);
      return row.publication==='published'&&(!old||row.revision>old.revision)&&reviewed&&draft&&concepts.length>0&&
        concepts.every(concept=>concept.target.from_revision===(old?.revision??null)&&record.incorporations.some(item=>
          item.concept_id===concept.id&&item.plan_identity===planIdentity(plan)&&item.target===row.id&&
          item.revision===row.revision&&item.content_identity===row.content_identity&&text(item.publication_ref)&&
          text(item.readback_ref)&&date(item.observed_at)))&&inspectPublication(draft,row);
    });
  }
  function graphValid(graph,kind,phase){
    if(schemaErrors(graph,'viewGraph').length||graph.kind!==kind||graph.phase!==phase)return false;
    const nodes=new Map(graph.nodes.map(node=>[node.id,node]));
    if(nodes.size!==graph.nodes.length||!graph.links.length||graph.nodes.some(node=>!id(node.id)||!text(node.label)))return false;
    const roles=new Set(kind==='use_cases'?['actor','action']:['activity','decision','outcome']);
    if(graph.nodes.some(node=>!roles.has(node.role)))return false;
    if(graph.links.some(link=>!nodes.has(link.from)||!nodes.has(link.to)))return false;
    if(kind==='use_cases')return graph.nodes.every(node=>graph.links.some(link=>
      nodes.get(link.from).role==='actor'&&nodes.get(link.to).role==='action'&&[link.from,link.to].includes(node.id)));
    const outgoing=new Map(graph.nodes.map(node=>[node.id,[]]));
    for(const {from,to} of graph.links)outgoing.get(from).push(to);
    if(!graph.nodes.some(node=>node.role==='activity')||!graph.nodes.some(node=>node.role==='outcome'))return false;
    return graph.nodes.every(node=>{
      const targets=new Set(outgoing.get(node.id));
      if(node.role==='outcome')return !targets.size&&graph.links.some(link=>link.to===node.id);
      if(node.role==='decision'&&targets.size<2)return false;
      const seen=new Set(),pending=[...targets];
      while(pending.length){
        const next=pending.pop();
        if(seen.has(next))continue;
        if(nodes.get(next).role==='outcome')return true;
        seen.add(next);pending.push(...outgoing.get(next));
      }
      return false;
    });
  }
  // The format registry exposes a neutral graph. Other renderings may project the
  // same graph under their own reviewed format handler.
  const viewFormats=new Map([['oop-view-graph-1',{
    extract:(content,selector)=>{
      const document=JSON.parse(content);
      if(!object(document)||!Object.hasOwn(document,selector))throw Error('missing_view');
      return document[selector];
    },
    valid:graphValid
  }]]);
  function viewResult(view,kind,phase,readArtifact){
    const format=viewFormats.get(view.format);
    if(!format)return {received:'unsupported format'};
    try{
      let graph=view.graph;
      if(view.reference){
        const content=readArtifact(view.reference);
        if(typeof content!=='string')return {received:'unresolved reference'};
        if(contentIdentity(content.replace(/\r\n/g,'\n'))!==view.content_identity)return {received:'resource identity mismatch'};
        graph=format.extract(content,view.selector);
        if(identity(graph)!==view.view_identity)return {received:'selected view identity mismatch'};
      }
      if(!format.valid(graph,kind,phase))return {received:'missing structure, wrong kind or wrong phase'};
      const {phase:declaredPhase,...structure}=graph;
      return {graphIdentity:identity(structure)};
    }catch{return {received:'unreadable resource or selector'};}
  }
  function planAssurance(p,{profiles,incorporations,gaps,readArtifact,state,bad}){
    const issue=(field,code,expected,received,remedy)=>bad(field,code,{expected,received,remedy});
    for(const kind of ['use_cases','flow']){
      const slot='plan.waterfall.'+kind,assessment=p.waterfall?.[kind];
      if(assessment?.status==='unavailable'){
        if(!text(assessment.evidence))issue(slot,'knowledge_view_unavailable','reason, evidence and reassessment condition','missing evidence','Record the observation or reference that supports unavailability.');
        continue;
      }
      const checks=['before','after'].map(phase=>{
        const view=assessment?.[phase];
        const result=view?viewResult(view,kind,phase,readArtifact):{received:'missing view'};
        if(!result.graphIdentity)issue(slot+'.'+phase,'knowledge_view_unverified','verifiable '+kind+' '+phase+' view',result.received,'Supply a supported graph or an immutable resource, selector and selected view identity.');
        return result.graphIdentity;
      });
      if(checks[0]&&checks[0]===checks[1]&&!text(assessment.same_reason))
        issue(slot,'knowledge_view_unchanged','reviewable explanation for equal views','missing explanation','Record why the plan leaves this view unchanged.');
    }
    const steps=new Map(p.steps.map(step=>[step.id,step]));
    if(steps.size!==p.steps.length)issue('plan.steps','knowledge_trace_invalid','unique activity identifiers','duplicate identifier','Assign unique identifiers and update their links.');
    const content=planIdentity(p);
    for(const profile of profiles.filter(entry=>entry.disposition==='applied')){
      const perspective=[p.perspectives.lead,...p.perspectives.consultations].find(entry=>entry.profile===profile.id);
      const trace=perspective?.trace??[];
      const controls=new Map(trace.map(link=>[link.control,link]));
      const incorporated=incorporations.filter(entry=>entry.target===profile.id&&entry.revision===profile.revision&&entry.plan_identity===content);
      const newControl=control=>!perspective?.steps.includes(control.step_id)&&p.candidate_concepts.some(concept=>
        concept.target.id===profile.id&&concept.target.step_id===control.step_id&&concept.target.change==='add'&&
        incorporated.some(entry=>entry.concept_id===concept.id));
      if(!incorporated.length&&!p.profiles.some(entry=>entry.id===profile.id&&entry.revision===profile.revision&&entry.content_identity===profile.content_identity))
        issue('plan.profiles.'+profile.id,'knowledge_identity_mismatch','current bound profile revision and identity','profile identity mismatch','Bind the plan to the applicable profile bytes.');
      if(controls.size!==trace.length||trace.some(link=>!perspective.steps.includes(link.control)))
        issue('plan.perspectives.'+profile.id,'knowledge_trace_invalid','unique links to declared profile controls','unknown or duplicate control','Correct the profile control references.');
      for(const control of profile.steps.filter(step=>step.disposition!=='not_applicable'&&!newControl(step))){
        const field='plan.perspectives.'+profile.id+'.'+control.step_id,link=controls.get(control.step_id);
        if(!link||!link.activities.length||!unique(link.activities)||link.activities.some(id=>!text(steps.get(id)?.verification)||!text(steps.get(id)?.expected_evidence)))
          issue(field,'knowledge_trace_invalid','current activities with verification criteria and expected evidence','missing or unresolvable links','Link the control to identified activities, their criteria and expected evidence.');
        if(['planning','presentation','in_progress','execution'].includes(state)&&control.disposition==='gap'&&gaps.find(gap=>gap.id===control.gap_ref)?.status!=='resolved')
          issue(field,'knowledge_trace_gap','resolved gap for linked activities','open or missing gap evidence','Resolve the gap before advancing its dependent plan.');
      }
    }
    for(const [field,required] of [['review',true]]){
      const evidence=p[field];
      if(required||evidence){
        if(evidence?.plan_identity!==content||!date(evidence?.observed_at)||!text(evidence?.actor)||!text(evidence?.evidence_ref)||
            field==='review'&&evidence?.outcome!=='passed'||field==='presentation'&&(!text(evidence?.audience)||Date.parse(evidence?.observed_at)<Date.parse(p.review?.observed_at)))
          issue('plan.'+field,'knowledge_plan_'+field+'_unverified','attributed evidence for exact plan identity','missing, negative or mismatched evidence','Record the observed '+field+' for this exact plan.');
      }
    }
    const readability=p.review?.readability;
    if(p.review?.outcome==='passed'&&(!readability||!['plain_language','complete_cases','example_guidance','presentation_fidelity','visual_aids'].every(key=>readability[key]===true)))
      issue('plan.review.readability','knowledge_plan_readability_unverified','attributed review of plain language, relevant cases, examples, presentation fidelity, tables and flow diagrams','missing or incomplete review','Review the exact plan and its readable presentation; resolve missing cases and necessary visual aids and mark examples as illustrative.');
    if(state==='presentation'&&p.state==='superseded')
      issue('plan.state','knowledge_plan_presentation_unverified','current candidate','superseded plan','Select the current plan.');
  }
  function provenanceErrors(p,publication){
    const errors=schemaErrors(p,'provenance');
    if(!only(p,['kind','plans','research','source_refs'])||!['validated_plan','retained_source','draft_research'].includes(p?.kind)||!list(p?.plans)||!list(p?.research)||!list(p?.source_refs))return ['provenance'];
    if(p.kind==='validated_plan'&&!p.plans.length)errors.push('provenance.plans');
    if(p.kind==='retained_source'&&!p.source_refs.length)errors.push('provenance.source_refs');
    if(publication==='published'&&p.kind==='draft_research')errors.push('provenance.unvalidated_draft');
    for(const a of p.plans)if(!only(a,['work_item','plan_id','version','identity','validation_ref','validated_at','concept_ids'])||!id(a.work_item)||!id(a.plan_id)||!Number.isSafeInteger(a.version)||a.version<1||!/^sha256:[a-f0-9]{64}$/.test(a.identity)||!text(a.validation_ref)||!date(a.validated_at)||!unique(a.concept_ids)||!a.concept_ids.every(id))errors.push('provenance.plan');
    for(const r of p.research)if(!only(r,['locator','observed_at','part','class'])||!text(r.locator)||!date(r.observed_at)||!text(r.part)||!['standard','primary','reference_practice','inspiration'].includes(r.class))errors.push('provenance.research');
    if(p.source_refs.some(r=>!text(r)))errors.push('provenance.source_refs');
    return errors;
  }
  function authorizationErrors(a){
    if(!only(a,['format','id','decision','granted_by','source_ref','observed_at','scope','actions','conditions','expires_at','revocation','plan_ref','native_receipts'])||a?.format!==1||!id(a?.id)||!['granted','refused','revoked','superseded'].includes(a?.decision)||!text(a?.granted_by)||!text(a?.source_ref)||!date(a?.observed_at))return ['authorization'];
    const errors=schemaErrors(a,'authorization');
    if(!only(a.scope,['workspace','tool_type','installations','resources'])||!text(a.scope?.workspace)||!unique(a.scope?.installations)||!list(a.scope?.resources)||!a.scope.resources.length||a.scope.resources.some(r=>!only(r,['target','ref'])||!text(r.target)||!text(r.ref)))errors.push('authorization.scope');
    if(a.scope?.tool_type!==undefined&&!id(a.scope.tool_type)||a.scope?.installations?.some(v=>!id(v))||!unique(a.actions)||!a.actions.length||a.actions.some(v=>!id(v))||!list(a.conditions)||a.conditions.some(v=>!text(v)))errors.push('authorization.actions');
    if(!(a.expires_at===null||date(a.expires_at))||!only(a.revocation,['status','reference'])||!['current','revoked','superseded'].includes(a.revocation?.status)||!text(a.revocation?.reference))errors.push('authorization.validity');
    if(a.plan_ref!==null&&(!only(a.plan_ref,['id','version','identity'])||!id(a.plan_ref?.id)||!Number.isSafeInteger(a.plan_ref?.version)||!/^sha256:[a-f0-9]{64}$/.test(a.plan_ref?.identity)))errors.push('authorization.plan_ref');
    if(!list(a.native_receipts)||a.native_receipts.some(r=>!only(r,['installation_uid','reference','status'])||!id(r.installation_uid)||!text(r.reference)||!['observed','pending','unavailable'].includes(r.status)))errors.push('authorization.native_receipts');
    return errors;
  }
  function applicableAuthorization(a,{workspace,installation,tool_type,action,target,ref,now=new Date().toISOString(),plan_ref=null}){
    if(authorizationErrors(a).length||a.decision!=='granted'||a.revocation.status!=='current'||a.scope.workspace!==workspace||
      a.scope.tool_type&&a.scope.tool_type!==tool_type||a.scope.installations.length&&!a.scope.installations.includes(installation)||!a.actions.includes(action)||!a.scope.resources.some(r=>r.target===target&&r.ref===ref)||a.expires_at&&Date.parse(a.expires_at)<=Date.parse(now)||a.plan_ref&&identity(a.plan_ref)!==identity(plan_ref))return false;
    // Conditions and native consent require independent observations; this predicate only selects candidates.
    return true;
  }
  function planErrors(p,{workItem,state='planning',profiles=[],scopes=[],incorporations=[],gaps=[],readProfile=()=>null,readArtifact=()=>null}={}){
    const errors=[],bad=(item,code='knowledge_plan_invalid',details)=>errors.push({code,item,...details});
    if(!only(p,planFields)||p?.format!==1||!id(p?.id)||!Number.isSafeInteger(p?.version)||p.version<1||p.work_item!==workItem||!text(p?.objective)||!['draft','validated','superseded'].includes(p?.state))return [{code:'knowledge_plan_missing',item:'plan'}];
    for(const key of planFields.filter(k=>!optionalPlanFields.includes(k)))if(!Object.hasOwn(p,key))bad('plan.'+key);
    for(const key of ['interpretation','profiles','scoped_entries','draft_profiles','steps','effects','decisions','candidate_concepts'])if(!list(p[key])||p[key].length>128)bad('plan.'+key);
    if(errors.length)return errors;
    for(const item of schemaErrors(p,'plan'))bad(item);
    if(errors.length)return errors;
    if(!p.waterfall&&p.state==='validated')bad('plan.waterfall');
    if(p.waterfall){
      if(p.waterfall.phases.some((phase,index)=>phase.id!==phases[index]))bad('plan.waterfall.phases');
      for(const field of ['summary','components','people','use_cases','flow'])if(!nonblank(p.waterfall[field]))bad('plan.waterfall.'+field);
      if(p.waterfall.phases.some(phase=>!text(phase.outcome)))bad('plan.waterfall.phases');
    }
    if(p.candidate_concepts.length||p.draft_profiles.length){
      const r=p.research;
      if(!r||r.status==='performed'&&(!r.sources_read.length||r.exemption!==undefined)||r.status==='exempt'&&(!r.exemption||r.exemption.code==='sources_inaccessible'&&!r.unavailable.length))bad('plan.research');
    }
    if(errors.length)return errors;
    const lead=p.perspectives?.lead,consulted=p.perspectives?.consultations;
    const perspective=v=>only(v,['profile','revision','steps','conclusions','findings','trace'])&&id(v.profile)&&Number.isSafeInteger(v.revision)&&v.revision>0&&unique(v.steps)&&v.steps.every(id)&&list(v.conclusions)&&v.conclusions.every(text)&&list(v.findings)&&v.findings.every(f=>only(f,['id','statement','resolution','decision_ref'])&&id(f.id)&&text(f.statement)&&['resolved','owner_decision'].includes(f.resolution)&&text(f.decision_ref));
    if(!only(p.perspectives,['lead','consultations'])||!perspective(lead)||!list(consulted)||consulted.some(v=>!perspective(v))||new Set([lead?.profile,...(consulted??[]).map(v=>v.profile)]).size!==(consulted?.length??0)+1)bad('plan.perspectives');
    const all=[lead,...(consulted??[])].filter(Boolean);
    if(p.waterfall){
      for(const profile of p.profiles.filter(profile=>profile.publication==='draft')){
        if(!all.some(view=>view.profile===profile.id&&view.revision===profile.revision&&view.conclusions.length))bad('plan.perspective:'+profile.id);
      }
    }
    for(const profile of profiles.filter(v=>v.disposition==='applied')){
      const view=all.find(v=>v.profile===profile.id&&(v.revision===profile.revision||p.profiles.some(r=>r.id===v.profile&&r.revision===v.revision)&&incorporations.some(i=>i.target===profile.id&&i.revision===profile.revision&&i.plan_identity===planIdentity(p))));
      if(!view||p.waterfall&&!view.conclusions.length||!p.profiles.some(r=>r.id===view.profile&&r.revision===view.revision)||profile.steps.some(s=>!view.steps.includes(s.step_id)&&!p.candidate_concepts.some(c=>c.target.id===profile.id&&c.target.step_id===s.step_id&&incorporations.some(i=>i.concept_id===c.id&&i.target===profile.id&&i.revision===profile.revision&&i.plan_identity===planIdentity(p)))))bad('plan.perspective:'+profile.id);
    }
    for(const v of all)for(const f of v.findings??[])if(f.resolution==='owner_decision'&&!p.decisions.some(d=>d.id===f.decision_ref))bad('plan.conflict:'+f.id);
    for(const term of p.interpretation)if(!only(term,['term','kind','criteria','alternatives','selected_ref'])||!text(term.term)||!['criteria','choice'].includes(term.kind)||!list(term.criteria)||term.criteria.some(v=>!text(v))||!list(term.alternatives)||term.kind==='criteria'&&!term.criteria.length||term.kind==='choice'&&term.alternatives.length<2)bad('plan.interpretation');
    for(const effect of p.effects)if(!only(effect,['id','kind','action','target','reversibility','risk','verification','authorization_ref'])||!id(effect.id)||!['local','outward'].includes(effect.kind)||!text(effect.action)||!text(effect.target)||!text(effect.reversibility)||!text(effect.risk)||!text(effect.verification)||!text(effect.authorization_ref))bad('plan.effects');
    if(new Set(p.effects.map(e=>e.id)).size!==p.effects.length||new Set(p.candidate_concepts.map(c=>c.id)).size!==p.candidate_concepts.length)bad('plan.duplicate_ids');
    for(const step of p.steps)if(!only(step,['id','action','effect_refs','verification','expected_evidence'])||!id(step.id)||!text(step.action)||!list(step.effect_refs)||step.effect_refs.some(r=>!p.effects.some(e=>e.id===r))||!text(step.verification))bad('plan.steps');
    for(const concept of p.candidate_concepts)if(!only(concept,['id','statement','domains','target'])||!id(concept.id)||!text(concept.statement)||!unique(concept.domains)||!concept.domains.length||!only(concept.target,['kind','id','from_revision','change','step_id'])||!['profile','scoped_entry'].includes(concept.target?.kind)||!id(concept.target.id)||!['add','change','remove'].includes(concept.target.change)||!id(concept.target.step_id)||!(concept.target.from_revision===null||Number.isSafeInteger(concept.target.from_revision)&&concept.target.from_revision>0))bad('plan.candidate_concepts');
    const v=p.validation;
    if(state==='presentation'||p.state==='validated')
      planAssurance(p,{profiles,incorporations,gaps,readArtifact,state,bad});
    if(p.state==='validated'&&(!only(v,['plan_identity','source_ref','owner','observed_at','statement_en','original_ref','conditions_satisfied'])||v?.plan_identity!==planIdentity(p)||!text(v?.source_ref)||!text(v?.owner)||!date(v?.observed_at)||!text(v?.statement_en)||!text(v?.original_ref)||v?.conditions_satisfied!==true))bad('plan.validation','knowledge_plan_unvalidated');
    if(p.state!=='validated'&&v!==undefined)bad('plan.validation');
    if(['execution','in_progress','verification','completed','closed'].includes(state)){
      if(p.state!=='validated')bad('plan.validation','knowledge_plan_unvalidated');
      for(const c of p.candidate_concepts){
        const entries=incorporations.filter(i=>i.concept_id===c.id&&i.plan_identity===planIdentity(p));
        if(entries.length!==1){bad('concept:'+c.id,'knowledge_incorporation_pending');continue;}
        const i=entries[0];
        if(!text(i.publication_ref)||!text(i.readback_ref)||!date(i.observed_at)||!Number.isSafeInteger(i.revision)||i.revision<1||i.target!==c.target.id||c.target.from_revision!==null&&i.revision<=c.target.from_revision){bad('concept:'+c.id,'knowledge_incorporation_pending');continue;}
        try{
          const header=readProfile(i.target,i.revision,i.content_identity);
          const source=header?.provenance?.plans?.find(r=>r.work_item===workItem&&r.plan_id===p.id&&r.version===p.version&&r.identity===planIdentity(p)&&r.validation_ref===v?.source_ref&&r.concept_ids.includes(c.id));
          const step=header?.steps?.find(s=>s.step_id===c.target.step_id);
          if(!source||!c.domains.every(d=>header.domains.includes(d))||c.target.kind==='scoped_entry'&&!header.applies_when.some(a=>a.scopes?.some(s=>scopes.includes(s)))||c.target.change==='remove'&&step||c.target.change!=='remove'&&step?.text!==c.statement)bad('concept:'+c.id,'knowledge_incorporation_pending');
        }catch{bad('concept:'+c.id,'knowledge_incorporation_pending');}
      }
      if(incorporations.some(i=>i.plan_identity===planIdentity(p)&&!p.candidate_concepts.some(c=>c.id===i.concept_id)))bad('incorporations.unvalidated_concept');
    }
    return errors;
  }
  function contract(){
    const s={type:'string',minLength:1,maxLength:4096},i={type:'integer',minimum:1},arr=items=>({type:'array',maxItems:128,items}),obj=(properties,required=Object.keys(properties))=>({type:'object',additionalProperties:false,properties,required});
    const ref=name=>({$ref:'#/$defs/'+name}),resource=obj({id:s,revision:s});
    const impact={anyOf:[obj({affected:{...arr(obj({target:s,consequence:s,verification:s})),minItems:1}}),obj({none_reason:s})]};
    const digest={type:'string',pattern:'^sha256:[a-f0-9]{64}$'};
    const diagram={anyOf:[
      obj({format:s,graph:ref('viewGraph')}),
      obj({format:s,reference:s,content_identity:digest,selector:s,view_identity:digest}),
      obj({text:s}),obj({reference:s,content_identity:digest})
    ]};
    const diagramReview={anyOf:[obj({status:{const:'ready'},before:diagram,after:diagram,same_reason:s},['status','before','after']),obj({status:{const:'unavailable'},reason:s,reassess_when:s,evidence:s},['status','reason','reassess_when'])]};
    const attribution={plan_identity:digest,actor:s,observed_at:s,evidence_ref:s};
    const assertion=obj({id:s,requirement:s,expected:s,scope:s,evidence:s,failure:s});
    const reviewMeeting=obj({reviewed_version:i,index_identity:digest,super_ref:s,super_identity:digest,super_before:digest,super_after:digest,
      super_before_ref:s,super_after_ref:s,
      coverage:{...arr(obj({id:s,revision:i,content_identity:digest,disposition:{enum:['relevant','outside_scope']},reason:s})),maxItems:512},
      participants:{...arr(obj({id:s,revision:i,content_identity:digest,before:digest,after:digest,report:s,response:s})),maxItems:128},
      findings:{...arr(obj({id:s,challenge:s,response:s,disposition:{enum:['resolved','owner_decision','unresolved']},knowledge_changed:{type:'boolean'},
        rereview:{enum:['affected','full']},refreshed_super:digest,dependencies:ref('meetingDependencies')},['id','challenge','response','disposition','knowledge_changed'])),maxItems:128}},
      ['index_identity','super_ref','super_identity','super_before','super_after','coverage','participants','findings']);
    const observationSource=obj({session:s,notice:{type:'string',pattern:'^[a-f0-9]{64}$'},turn:i});
    const defs={resource,validation:obj({plan_identity:s,source_ref:s,owner:s,observed_at:s,statement_en:s,original_ref:s,conditions_satisfied:{const:true}}),
      viewGraph:obj({kind:{enum:['use_cases','flow']},phase:{enum:['before','after']},nodes:arr(obj({id:s,role:s,label:s})),links:arr(obj({from:s,to:s}))}),
      review:obj({...attribution,outcome:{enum:['passed','failed','indeterminate']},readability:obj(Object.fromEntries(['plain_language','complete_cases','example_guidance','presentation_fidelity','visual_aids'].map(key=>[key,{type:'boolean'}])))},[...Object.keys(attribution),'outcome']),
      presentation:obj({...attribution,audience:s,explanation_ref:s},[...Object.keys(attribution),'audience']),
      planExplanation:obj({format:{const:1},work_item:s,plan_identity:digest,version:i,audience:s,language:s,
        heading_id:{const:'plan_explanation'},heading:s,observed_at:s,observer:s,channel:s,observation_ref:s,
        before_plan:{const:true},presentation_ref:s,source:observationSource}),
      planPresentation:obj({format:{const:1},work_item:s,plan_identity:digest,version:i,audience:s,language:s,
        observed_at:s,presenter:s,observer:s,channel:s,observation_ref:s,explanation_ref:s,source:observationSource}),
      waterfall:obj({summary:s,phases:{...arr(obj({id:{enum:phases},outcome:s})),minItems:phases.length,maxItems:phases.length},components:impact,people:impact,use_cases:diagramReview,flow:diagramReview}),
      perspective:obj({profile:s,revision:i,steps:arr(s),conclusions:arr(s),findings:arr(obj({id:s,statement:s,resolution:{enum:['resolved','owner_decision']},decision_ref:s})),trace:arr(obj({control:s,activities:arr(s)}))},['profile','revision','steps','conclusions','findings']),
      effect:obj({id:s,kind:{enum:['local','outward']},action:s,target:s,reversibility:s,risk:s,verification:s,authorization_ref:s}),
      concept:obj({id:s,statement:s,domains:arr(s),target:obj({kind:{enum:['profile','scoped_entry']},id:s,from_revision:{type:['integer','null'],minimum:1},change:{enum:['add','change','remove']},step_id:s})}),
      plan:obj({format:{const:1},id:s,version:i,work_item:s,objective:s,interpretation:arr(obj({term:s,kind:{enum:['criteria','choice']},criteria:arr(s),alternatives:arr(obj({id:s,description:s,criteria:arr(s)})),selected_ref:s},['term','kind','criteria','alternatives'])),perspectives:obj({lead:ref('perspective'),consultations:arr(ref('perspective'))}),profiles:arr(obj({id:s,revision:i,content_identity:s,publication:{enum:['draft','published']}})),scoped_entries:arr(s),draft_profiles:arr(s),steps:arr(obj({id:s,action:s,effect_refs:arr(s),verification:s,expected_evidence:s},['id','action','effect_refs','verification'])),effects:arr(ref('effect')),decisions:arr(obj({id:s,statement:s,options:arr(s),decision_ref:s})),candidate_concepts:arr(ref('concept')),research:ref('reconciliation'),waterfall:ref('waterfall'),state:{enum:['draft','validated','superseded']},review:ref('review'),presentation:ref('presentation'),validation:ref('validation')},planFields.filter(k=>!optionalPlanFields.includes(k))),
      evidence:obj({reference:s,observed_at:s,profile_revision:i,step_identity:s,work_state:s,resources:arr(resource)}),
      declaration:obj({format:{const:versions.declaration},record_ref:s,record_identity:s,profiles:arr(obj({id:s,revision:i,content_identity:s,disposition:{enum:['applied','not_applicable','missing','stale','uncertain','inaccessible']},reason:s,steps:arr(obj({step_id:s,disposition:{enum:['planned','applied','not_applicable','gap']}}))},['id','revision','content_identity','disposition'])),missing_domains:arr(obj({domain:s,gap_ref:s}))},['format','record_ref','record_identity','profiles'])};
    defs.plan.properties.meeting=reviewMeeting;
    defs.plan.properties.assertions={...arr(assertion),minItems:1,maxItems:24};
    defs.meetingContribution=obj({format:{const:1},work_item:s,plan_version:i,perspective:s,actor:s,phase:{enum:['before','after']},
      observed_at:s,summary:s,profile_identity:digest},['format','work_item','plan_version','perspective','actor','phase','observed_at','summary']);
    defs.meetingDependencies=obj({change:{enum:['bounded','objective','scope','risk','premise','unknown']},
      profiles:arr(s),findings:arr(s),steps:arr(s),decisions:arr(s),assertions:arr(s),sources:arr(obj({ref:s,identity:digest}))});
    defs.superProfile=obj({format:{const:1},index_identity:digest,index_ref:s,
      drafts:arr(obj({id:s,revision:i,ref:s,content_identity:digest})),
      strategy:{...arr({anyOf:[
        obj({ref:s,provenance:{const:'canonical'},content_identity:digest}),
        obj({ref:s,provenance:{const:'prompt'},content_identity:digest,confirmation_ref:s})
      ]}),minItems:1}},['format','index_identity','strategy']);
    defs.strategyConfirmationObservation=obj({decision:{const:'confirmed'},authorization:s,authority:s,installation_uid:s,
      workspace:s,destination:s,content_identity:digest,observed_at:s});
    const statement={...s,pattern:'\\S'};
    const need = {id:statement,need:statement,domain:statement,competency:statement};
    const inspectedSource = obj({locator:statement,part:statement,observed_at:statement,version:statement,contribution:statement,limitations:statement,
      class:{enum:['canonical','standard','primary','reference_practice']}});
    const coverage = status => ({...need,status:{const:status}});
    const appliedCoverage = {...coverage('covered'),method:statement,activity_ref:statement};
    defs.specialistCoverage = {...arr({anyOf:[
      obj({...appliedCoverage,profile:obj({id:s,revision:i,step_id:s})}),
      obj({...appliedCoverage,source:inspectedSource}),
      obj({...coverage('excluded'),reason:statement}),
      obj({...coverage('gap'),gap_ref:s})
    ]}),minItems:1};
    defs.record=obj({format:{const:versions.record},work_item:s,classification:obj({level:{enum:['G2','G3','G4']},facets:arr(s)}),domains:arr(s),scopes:arr(s),work_state:obj({id:s,resources:arr(resource)}),input_coverage:arr(obj({id:s,source_ref:s,observed_at:s,basis:{enum:['native_event','runtime_declared']},status:{enum:['classified','not_retrievable','runtime_notice']},event_refs:arr(s),reason:s},['id','source_ref','observed_at','basis','status','event_refs'])),events:arr({type:'object'}),decisions:arr(obj({id:s,statement:s,step_refs:arr(obj({profile:s,step_id:s})),none_reason:s},['id','statement'])),profiles:arr(obj({id:s,revision:i,content_identity:s,read_at:s,disposition:s,reason:s,steps:arr(obj({step_id:s,disposition:s,evidence:ref('evidence'),reason:s,gap_ref:s},['step_id','disposition']))},['id','revision','content_identity','disposition','steps'])),missing_domains:arr(obj({domain:s,gap_ref:s})),gaps:arr(obj({id:s,description:s,affected_work:s,action:{enum:['new_profile','new_revision','owner_deferral','external_dependency']},action_ref:s,resume_condition:s,status:{enum:['open','resolved']}})),profile_changes:arr(obj({id:s,from_revision:{type:['integer','null']},to_revision:i,reason:s,publication_ref:s})),evaluations:arr({type:'object'}),next_action:s,updated_at:s,installation_uid:s,plan:ref('plan'),plan_history:arr(obj({id:s,version:i,identity:s,reference:s})),incorporations:arr(obj({concept_id:s,plan_identity:s,target:s,revision:i,content_identity:s,publication_ref:s,readback_ref:s,observed_at:s})),publications:arr(obj({id:s,target:s,status:{enum:['pending','published','uncertain']},deciding_authority:s,reason:s,partial_effects:arr(s),resume_condition:s})),schema_ref:{const:'oop-knowledge-record-1'},coverage:ref('specialistCoverage')},recordFields);
    defs.selector=obj({levels:arr({enum:['G0','G1','G2','G3','G4']}),facets:arr(s),domains:arr(s),scopes:arr(s)},[]);
    defs.step=obj({step_id:s,kind:{enum:['method','check','decision','record']},criticality:{enum:['mandatory','conditional']},condition:arr(ref('selector')),evidence_kind:{enum:['observation','command_result','simulation','measurement','document','reference']},text:s},['step_id','kind','criticality','evidence_kind','text']);
    defs.provenance=obj({kind:{enum:['validated_plan','draft_research','retained_source']},plans:arr(obj({work_item:s,plan_id:s,version:i,identity:s,validation_ref:s,validated_at:s,concept_ids:arr(s)})),research:arr(obj({locator:s,observed_at:s,part:s,class:{enum:['standard','primary','reference_practice','inspiration']}})),source_refs:arr(s)});
    const predecessor=obj({id:s,revision:i});
    defs.profile=obj({format:{const:versions.profile},id:s,revision:i,domains:arr(s),applies_when:arr(ref('selector')),steps:arr(ref('step')),sources:arr(obj({locator:s,observed:s,observed_at:s})),staleness_triggers:arr(obj({kind:s,reference:s})),provenance:ref('provenance'),supersedes:predecessor,superseded_by:predecessor,publication:{enum:['draft','published','retired']}},['format','id','revision','domains','applies_when','steps','sources','staleness_triggers','provenance']);
    defs.reconciliation=obj({status:{enum:['performed','exempt']},search:s,sources_read:arr(obj({locator:s,observed_at:s,part:s})),unavailable:arr(obj({locator:s,reason:s})),differences:s,conflicts:arr(obj({owner_statement:s,source_statement:s,report_ref:s})),exemption:obj({code:{enum:['capability_unavailable','not_authorized','no_relevant_source_found','sources_inaccessible','pure_preference']},reason:s})},['status','search','sources_read','unavailable','differences','conflicts']);
    defs.event=obj({id:s,input_ref:s,kind:{enum:['decision','correction','confirmation','question','information','finding']},statement:s,source_ref:s,observed_at:s,affected_profiles:arr(s),disposition:{enum:['incorporated','scoped_decision','subject_matter','not_generalizable','deferred_by_owner']},target:obj({id:s,revision:i,step_id:s}),deliverable_ref:s,reason:s,decision_ref:s,reconciliation:ref('reconciliation')},['id','input_ref','kind','statement','source_ref','observed_at','affected_profiles']);
    defs.evaluation=obj({event_ref:s,profile_revision:i,outcome:{enum:['missing_step','wrong_step','not_applied','adequate_applied','outside_scope']},step_id:s,trigger:s,profile:s,deficient:{type:'boolean'},finding:s,gap_ref:s},['event_ref','profile_revision','outcome','trigger','profile','deficient','finding']);
    defs.record.properties.events=arr(ref('event'));defs.record.properties.evaluations=arr(ref('evaluation'));
    defs.authorization=obj({format:{const:1},id:s,decision:{enum:['granted','refused','revoked','superseded']},granted_by:s,source_ref:s,observed_at:s,scope:obj({workspace:s,tool_type:s,installations:arr(s),resources:arr(obj({target:s,ref:s}))},['workspace','installations','resources']),actions:arr(s),conditions:arr(s),expires_at:{type:['string','null']},revocation:obj({status:{enum:['current','revoked','superseded']},reference:s}),plan_ref:{anyOf:[{type:'null'},obj({id:s,version:i,identity:s})]},native_receipts:arr(obj({installation_uid:s,reference:s,status:{enum:['observed','pending','unavailable']}}))});
    defs.index=obj({format:{const:versions.index},type:{const:'oop_knowledge_index'},identity:s,domains:arr(s),profiles:arr(obj({id:s,revision:i,locator:s,content_identity:s,domains:arr(s),applies_when:arr(ref('selector')),provenance:ref('provenance'),publication:{enum:['published','unverified']},steps:arr(obj({step_id:s,criticality:{enum:['mandatory','conditional']},step_identity:s,condition:arr(ref('selector'))},['step_id','criticality','step_identity']))}))});defs.index.properties.profiles.maxItems=512;defs.index.properties.domains.maxItems=16384;
    defs.tool_instruction=obj({format:{const:1},record_type:{const:'oop_runtime_instruction'},layer:{const:'runtime'},
      id:s,title:s,text:s,applies_to:s,status:{const:'active'},effect:{enum:['adds','strengthens']},refines:s,
      authority:obj({granted_by:s,evidence_ref:s,granted_at:s}),author_runtime:s,created_at:s,supersedes:arr(s),authorization:ref('authorization')},
      ['format','record_type','layer','id','title','text','applies_to','status','effect','authority','author_runtime','created_at','supersedes']);
    defs.tool_instructions=obj({status:{const:'available'},tool_type:s,locator:s,content_identity:digest,workspace_ref:s,
      source_ref:s,applicability:s,assurance:s,instructions:arr(ref('tool_instruction'))},
      ['status','tool_type','locator','content_identity','workspace_ref','assurance','instructions']);
    const requiredWhen=(field,value,required)=>({if:{properties:{[field]:{const:value}},required:[field]},then:{required}});
    // Shared schema fragments are copied before a limit applies, so each limit binds only its own field.
    const owner=node=>{const base=node?.type==='array'?node.items:node;return base?.$ref?defs[base.$ref.split('/').at(-1)]:base;};
    for(const [key,limit]of Object.entries(textLimits)){
      if(key==='locator'){defs.declaration.properties.record_ref={...s,maxLength:limit};continue;}
      const [name,...fields]=key.split('.'),last=fields.pop();let parent=defs[name];
      for(const field of fields){const next=owner(parent)?.properties?.[field];if(!next)throw Error('Unresolved contract limit '+key);if(next.type==='array')next.items={...next.items};parent=next;}
      const holder=owner(parent),node=holder?.properties?.[last];
      if(node?.type==='array'&&node.items?.properties){holder.properties[last]={...node,maxItems:32,items:{...node.items,properties:Object.fromEntries(Object.entries(node.items.properties).map(([k,v])=>[k,v.type==='string'?{...v,maxLength:limit}:v]))}};}
      else if(node?.type==='string')holder.properties[last]={...node,maxLength:limit};
      else throw Error('Unresolved contract limit '+key);
    }
    defs.step.allOf=[requiredWhen('criticality','conditional',['condition'])];
    defs.plan.allOf=[requiredWhen('state','validated',['validation']),...['candidate_concepts','draft_profiles'].map(field=>({if:{properties:{[field]:{type:'array',minItems:1}},required:[field]},then:{required:['research']}}))];
    defs.record.properties.profiles.items.allOf=[requiredWhen('disposition','applied',['read_at']),...['not_applicable','missing','stale','uncertain','inaccessible'].map(v=>requiredWhen('disposition',v,['reason']))];
    defs.record.properties.profiles.items.properties.steps.items.allOf=[requiredWhen('disposition','applied',['evidence']),requiredWhen('disposition','not_applicable',['reason']),requiredWhen('disposition','gap',['gap_ref'])];
    defs.event.allOf=[...['incorporated','scoped_decision'].map(v=>requiredWhen('disposition',v,['target','reconciliation'])),{if:{properties:{disposition:{const:'subject_matter'}},required:['disposition']},then:{properties:{kind:{const:'decision'}},required:['deliverable_ref']}},requiredWhen('disposition','not_generalizable',['reason']),requiredWhen('disposition','deferred_by_owner',['decision_ref'])];
    defs.record.properties.input_coverage.items.allOf=[requiredWhen('status','not_retrievable',['reason']),requiredWhen('status','runtime_notice',['reason'])];
    defs.plan.properties.interpretation.items.allOf=[{if:{properties:{kind:{const:'choice'}},required:['kind']},then:{properties:{alternatives:{type:'array',minItems:2}}}},
      {if:{properties:{kind:{const:'criteria'}},required:['kind']},then:{properties:{criteria:{type:'array',minItems:1}}}}];
    defs.declaration.properties.profiles.maxItems=16;defs.record.properties.profiles.maxItems=128;
    defs.record.properties.events.maxItems=64;defs.record.properties.input_coverage.maxItems=64;defs.record.properties.scopes.maxItems=32;
    defs.profile.properties.sources.maxItems=64;defs.profile.properties.staleness_triggers.maxItems=64;defs.profile.properties.applies_when.maxItems=16;
    defs.declaration.properties.missing_domains.maxItems=16;defs.declaration.properties.profiles.items.properties.steps.maxItems=64;
    for(const field of ['domains','scopes'])defs.record.properties[field].maxItems=32;
    for(const field of ['plan_history','incorporations','publications'])defs.record.properties[field].maxItems=64;
    for(const array of [defs.profile.properties.domains,defs.profile.properties.applies_when,defs.profile.properties.steps,defs.record.properties.domains,defs.record.properties.work_state.properties.resources,defs.evidence.properties.resources,defs.authorization.properties.actions,defs.authorization.properties.scope.properties.resources])array.minItems=1;
    defs.profile.properties.domains.maxItems=32;defs.profile.properties.steps.maxItems=128;
    const exampleView=(kind,phase,label)=>({format:'oop-view-graph-1',graph:{kind,phase,nodes:kind==='flow'?
      [{id:'activity',role:'activity',label},{id:'outcome',role:'outcome',label:'Status known'}]:
      [{id:'activity',role:'actor',label:'Staff'},{id:'outcome',role:'action',label}],
      links:[{from:'activity',to:'outcome'}]}});
    const observed='2026-01-02T00:00:00Z',examplePlan={format:1,id:'PLAN-EXAMPLE',version:1,work_item:'WI-EXAMPLE',objective:'Help staff find the status of their request.',interpretation:[],perspectives:{lead:{profile:'KP-EXAMPLE',revision:1,steps:['CHECK'],conclusions:['Resolve coverage before execution.'],findings:[]},consultations:[]},profiles:[],scoped_entries:[],draft_profiles:[],steps:[],effects:[],decisions:[],candidate_concepts:[],state:'draft',waterfall:{
      summary:'Staff can find their request status without asking support.',
      phases:phases.map((id,index)=>({id,outcome:['Confirm what status staff need to see.','Check the request view and the effect on staff and support.','Show the status on each request.','Ask the owner to approve this plan.','Add the status to the request view.','Check that staff see only their own request status.','Explain the new view to staff.'][index]})),
      components:{affected:[{target:'Request view',consequence:'The page displays request status.',verification:'Open the page and check the visible status.'}]},
      people:{affected:[{target:'Staff and support',consequence:'Staff can check status without contacting support.',verification:'Observe a staff member finding their own request status.'}]},
      use_cases:{status:'ready',before:exampleView('use_cases','before','Ask support for the status'),after:exampleView('use_cases','after','View own request status')},
      flow:{status:'ready',before:exampleView('flow','before','Contact support and wait for status'),after:exampleView('flow','after','Open own request and read status')},
    }};
    const exampleAttribution={plan_identity:planIdentity(examplePlan),actor:'example-runtime',observed_at:observed};
    const exampleRecord={format:1,schema_ref:'oop-knowledge-record-1',work_item:'WI-EXAMPLE',classification:{level:'G2',facets:['managed_change']},domains:['example'],scopes:[],work_state:{id:'state-1',resources:[{id:'artifact',revision:'1'}]},input_coverage:[{id:'input-1',source_ref:'example://input',observed_at:observed,basis:'runtime_declared',status:'classified',event_refs:['event-1']}],events:[{id:'event-1',input_ref:'input-1',kind:'information',statement:'Prepare the method.',source_ref:'example://input',observed_at:observed,affected_profiles:[]}],decisions:[],profiles:[],missing_domains:[{domain:'example',gap_ref:'GAP-EXAMPLE'}],gaps:[{id:'GAP-EXAMPLE',description:'Coverage missing.',affected_work:'Dependent execution.',action:'new_profile',action_ref:'example',resume_condition:'Validated method published and read back.',status:'open'}],profile_changes:[],evaluations:[],next_action:'Prepare scoped research and present the plan.',updated_at:observed,installation_uid:'install-example',plan:examplePlan,plan_history:[],incorporations:[],publications:[]};
    exampleRecord.coverage=[{id:'NEED-EXAMPLE',need:'Prepare a method for the scoped work.',domain:'example',
      competency:'Method selection',status:'gap',gap_ref:'GAP-EXAMPLE'}];
    return {format:1,type:'oop_knowledge_contract',versions,$defs:defs,examples:{assurance:'Illustrative preparation only, never actual authority, installed state or execution readiness. Replace references with observed facts; compute record identities over canonical indented LF serialization and plan identities over sorted compact JSON excluding state, review, presentation and validation.',record:exampleRecord,review:{...exampleAttribution,outcome:'passed',evidence_ref:'example://review',readability:{plain_language:true,complete_cases:true,example_guidance:true,presentation_fidelity:true,visual_aids:true}},presentation:{...exampleAttribution,audience:'example-owner',evidence_ref:'example://presentation'},validation:{plan_identity:planIdentity(examplePlan),source_ref:'example://validation',owner:'example-owner',observed_at:observed,statement_en:'The identified plan is approved.',original_ref:'example://original',conditions_satisfied:true},profile:{format:1,id:'KP-EXAMPLE',revision:1,domains:['example'],applies_when:[{levels:['G2']}],steps:[{step_id:'CHECK',kind:'check',criticality:'mandatory',evidence_kind:'observation',text:'Verify the observed result.'}],sources:[],staleness_triggers:[],publication:'draft',provenance:{kind:'draft_research',plans:[],research:[],source_refs:[]}},authorization:{format:1,id:'AUTH-EXAMPLE',decision:'refused',granted_by:'example-owner',source_ref:'example://decision',observed_at:observed,scope:{workspace:'example://workspace',installations:['install-example'],resources:[{target:'canonical',ref:'main'}]},actions:['publish'],conditions:[],expires_at:null,revocation:{status:'current',reference:'example://current'},plan_ref:null,native_receipts:[]}},identity_basis:{record:'SHA-256 of LF-normalized canonical recursively sorted JSON values, two-space indentation and one final LF',plan:'SHA-256 of recursively sorted compact JSON excluding state, review, presentation and validation, no final LF',profile:'SHA-256 of complete CRLF-to-LF normalized document bytes'},view_formats:{'oop-view-graph-1':{schema:'#/$defs/viewGraph',reference:'Safe operations-relative locator of a UTF-8 object with named views; selector is the exact own property name.',resource_identity:'SHA-256 of UTF-8 bytes after CRLF-to-LF normalization.',view_identity:'SHA-256 of recursively sorted compact JSON without a final LF.',roles:{use_cases:['actor','action'],flow:['activity','decision','outcome']}}},validation_rules:{presentation:'Run presentation on the draft candidate before any readiness claim. It requires the waterfall assessments, exact verified views or evidence of unavailability, trace links and attributed positive review. Request an attributable decision on the exact reviewed candidate. Validated requires approval for that exact identity. The review evidence must cover diagram fidelity and profile applicability and resolve material findings. Current review.readability records positive attributed semantic checks of plain language, complete relevant cases, illustrative example guidance, exact-plan presentation fidelity and necessary tables or flow diagrams; provide the readable plan for a decision on the same candidate. Historical closure evidence remains readable. These fields do not independently prove semantic quality or user observation. A draft can be stored in planning while presentation is blocked.',plan:'Each perspective lists every step of its profile, including steps disposed as not applicable; all required perspective steps and unresolved decisions are linked; every consultation carries findings, possibly empty; a choice interpretation has at least two alternatives. Execution requires attributable validation of exact planIdentity and every approved concept published/read back in its pertinent target. Validated current plans require the waterfall assessment. Phases occur once in the declared order; both impact categories and both diagram assessments are required. A ready diagram must expose verified before and after graph structure for its kind and phase. A reference binds both the resource and the exact selected graph. Equivalent views require a reviewable reason. Unavailability requires a reason, evidence and a reassessment condition. Required controls must have dispositions and applicable controls must link to unique activities with verification criteria and expected evidence. The summary and assessment values must be nonblank. Every identified draft profile needs a matching perspective with a conclusion. Exact closure snapshots use the current schema and cannot authorize execution. These structural checks do not authenticate the owner or prove effects.',records:'Unknown fields fail. Applied evidence is required and resource/profile/step bound; not_applicable requires reason, gap requires gap_ref. Cross-field rules: every evidence resource matches a work_state resource with the same id and revision, otherwise the evidence is stale; every missing domain references a gap with action new_profile; a correction event requires an evaluation for each affected profile; a subject_matter disposition requires kind decision; every classified input references events whose input_ref is that input; runtime_notice covers an automated runtime notice without owner content, with a reason and no events. Limits follow the schema maxLength and maxItems values. Every input/event/evaluation/reconciliation link is checked by the shared validator. Closure review requires current-schema records and exact immutable profile snapshots. Current dependent work requires coverage. Each unique need binds its field and competency to a plan activity with verification and expected evidence and either an applicable profile step or an attributed inspected source, or records a reasoned exclusion or linked gap. A gap requires an open record and cannot establish coverage for dependent work. Structural consistency does not verify source quality or discovery completeness.',research:'New drafts or concepts require plan.research with bounded read-source records or a coded exemption; retained_source retains actual previous source references. Only primary/standard/reference practice support mandatory factual method claims; source adequacy remains semantic.'},limits:{profiles:16,record_profiles:128,steps:128,events:64,scopes:32,resources:128}};
  }
  function schemaErrors(value,name){
    const defs=contract().$defs,errors=[];
    function check(v,s,at,report=true){
      if(s.$ref)s=defs[s.$ref.split('/').at(-1)];
      const fail=()=>{if(report)errors.push(at);return false;};
      if(!s)return fail();
      if(s.anyOf){if(!s.anyOf.some(a=>check(v,a,at,false)))return fail();return true;}
      if(Object.hasOwn(s,'const')&&v!==s.const||s.enum&&!s.enum.includes(v))return fail();
      const types=s.type===undefined?[]:Array.isArray(s.type)?s.type:[s.type];
      if(types.length&&!types.some(t=>t==='null'?v===null:t==='object'?object(v):t==='array'?list(v):t==='integer'?Number.isSafeInteger(v):typeof v===t))return fail();
      if(typeof v==='string'&&(s.minLength!==undefined&&v.length<s.minLength||s.maxLength!==undefined&&v.length>s.maxLength||s.pattern!==undefined&&!new RegExp(s.pattern).test(v))||typeof v==='number'&&s.minimum!==undefined&&v<s.minimum)return fail();
      if(list(v)){if(s.minItems!==undefined&&v.length<s.minItems||s.maxItems!==undefined&&v.length>s.maxItems)return fail();for(let n=0;n<v.length;n++)if(s.items&&!check(v[n],s.items,at+'['+n+']',report)&&!report)return false;}
      if(object(v)){
        if(s.required?.some(k=>!Object.hasOwn(v,k)))return fail();
        if(s.additionalProperties===false&&Object.keys(v).some(k=>!Object.hasOwn(s.properties,k)))return fail();
        for(const [k,p]of Object.entries(s.properties??{}))if(Object.hasOwn(v,k)&&!check(v[k],p,at+'.'+k,report)&&!report)return false;
      }
      for(const a of s.allOf??[])if(a.if&&check(v,a.if,at,false)&&!check(v,a.then,at,report)&&!report)return false;
      return true;
    }
    check(value,defs[name],name);return [...new Set(errors)];
  }
  return {versions,textLimits,recordFields,planFields,identity,planIdentity,provenanceErrors,authorizationErrors,applicableAuthorization,planErrors,meetingErrors,contract,schemaErrors};
}
module.exports={knowledgeWorkflow};
