'use strict';
// Producer reference predicates, serialized into the official controller. All
// trusted arguments originate in the privileged adapter, never in model claims.
function assessPublication(p) {
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const text=x=>typeof x==='string'&&x.length>0&&x===x.trim();
  const result=(disposition,reason,extra={})=>({disposition,reason,...extra,effect_permission:'not_granted'});
  if(!object(p)||!text(p.ticket_id)||!text(p.reference)||!['creation','transition','progress','draft','unchanged','existing'].includes(p.kind))return result('blocked','publication_context_missing');
  if(p.kind==='unchanged')return result('no_change','no_durable_change');
  if(p.observation_verified!==true||p.authority_verified!==true||!text(p.destination)||!text(p.expected_revision))return result('blocked','publication_prerequisites_unresolved');
  if(p.kind==='existing'){
    if(p.receipt?.destination!==p.destination||p.receipt.ticket_id!==p.ticket_id||
      p.receipt.revision!==p.expected_revision||p.receipt.remote_content_verified!==true)return result('blocked','publication_receipt_unresolved');
    return result('no_change','canonical_ticket_observed',{revision:p.receipt.revision});
  }
  if(p.kind==='progress'&&p.material_result===true&&(!text(p.checkpoint)||!text(p.change_identity)))
    return result('blocked','publication_checkpoint_required');
  if(p.receipt!==undefined){
    if(!object(p.receipt)||p.receipt.destination!==p.destination||p.receipt.ticket_id!==p.ticket_id||
      !text(p.change_identity)||p.receipt.change_identity!==p.change_identity||!text(p.receipt.revision)||p.receipt.remote_content_verified!==true||
      (p.kind==='progress'&&p.material_result===true&&p.receipt.checkpoint!==p.checkpoint))return result('blocked','publication_receipt_unresolved');
    return result('no_change','canonical_change_observed',{revision:p.receipt.revision});
  }
  if(['creation','transition'].includes(p.kind)||p.canonical_dependency===true||p.continuity_boundary===true||p.material_result===true)
    return result('publish_now','canonical_publication_due',{ticket_id:p.ticket_id,destination:p.destination,expected_revision:p.expected_revision,executor:'authorized_conditional_backend',blocks_dependent_scope:true});
  if(!text(p.checkpoint)||!text(p.deferral_reason))return result('blocked','publication_checkpoint_required');
  return result('defer_to_defined_checkpoint',p.deferral_reason,{checkpoint:p.checkpoint});
}

function installationContract() {
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const text=x=>typeof x==='string'&&x.length>0&&x===x.trim();
  const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
  function canonical(x){return Array.isArray(x)?x.map(canonical):object(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;}
  const qualified=(locator,uid)=>text(locator)&&text(uid)&&locator.replaceAll('\\','/').split('/').includes(encodeURIComponent(uid));
  // These are comparisons of privileged observations, never filesystem discovery.
  function runtimeAdapterPath(plan,facts) {
    const b=plan?.runtime_adapter, fail=reason=>({valid:false,reason});
    const clean=p=>text(p)&&!p.includes('\0')&&!p.replaceAll('\\','/').split('/').some(s=>s==='.'||s==='..');
    const normalize=p=>p.replaceAll('\\','/').replace(/\/+$/,'');
    const absolute=p=>p.startsWith('/')||/^[a-zA-Z]:\//.test(p);
    if(!object(b)||!clean(b.entrypoint))return fail('runtime_adapter_path_unresolved');
    if(!qualified(b.entrypoint,facts.installation_uid))return fail('runtime_adapter_location_not_uid_qualified');
    const locators=[facts.resolved_runtime_adapter_entrypoint,facts.owned_scope_locator,facts.common_scope_locator];
    if(locators.some(p=>!clean(p)||!absolute(normalize(p)))||typeof facts.filesystem_case_sensitive!=='boolean'||
      facts.paths_resolved_without_aliases!==true||facts.runtime_adapter_ownership_verified!==true)return fail('runtime_adapter_path_unresolved');
    const [resolved,owned,common]=locators.map(normalize);
    const key=p=>facts.filesystem_case_sensitive?p:p.toLowerCase();
    const within=(p,root)=>key(p)===key(root)||key(p).startsWith(key(root)+'/');
    if(key(normalize(b.entrypoint))!==key(resolved)||!qualified(resolved,facts.installation_uid)||
      !qualified(owned,facts.installation_uid))return fail('runtime_adapter_path_unresolved');
    if(within(resolved,common)||within(owned,common))return fail('runtime_adapter_location_in_common_scope');
    if(!within(resolved,owned)||key(resolved)===key(owned))return fail('runtime_adapter_location_not_owned');
    if(key(resolved.slice(0,resolved.lastIndexOf('/')))!==key(owned))return fail('runtime_adapter_location_not_root');
    return {valid:true,reason:'resolved_owned_runtime_adapter_path'};
  }
  function configurationIdentity(plan) {
    return 'sha256:'+require('node:crypto').createHash('sha256').update(JSON.stringify(canonical(plan))).digest('hex');
  }
  // A public identity is an observed credential fingerprint, never a digest of
  // secret material. Encode every UTF-8 byte without truncation or case folding.
  function machineId(auth) {
    if(!object(auth)||!text(auth.scheme)||!/^[a-z][a-z0-9-]*$/.test(auth.scheme)||!text(auth.fingerprint)||!text(auth.credential_reference))throw Error('public_identity_unresolved');
    return 'machine-'+Array.from(new TextEncoder().encode(auth.scheme+':'+auth.fingerprint),b=>b.toString(16).padStart(2,'0')).join('');
  }
  const runtimeFields=['installation_uid','runtime_id','first_installed_at','first_installation_evidence'];
  function runtimeIdentity(r) {
    return object(r)&&equal(Object.keys(r).sort(),[...runtimeFields].sort())&&text(r.installation_uid)&&text(r.runtime_id)&&
      (r.first_installed_at===null? r.first_installation_evidence==='unknown_legacy':
        text(r.first_installed_at)&&Number.isFinite(Date.parse(r.first_installed_at))&&text(r.first_installation_evidence)&&r.first_installation_evidence!=='unknown_legacy');
  }
  function identity(record) {
    try{return object(record)&&equal(Object.keys(record).sort(),['format','record_type','machine_id','authentication_identity','owner_name','owner_email','collaborator_kind','runtimes','historical_machine_ids','signing_identities'].sort())&&
      record.format===1&&record.record_type==='machine_installation'&&record.machine_id===machineId(record.authentication_identity)&&
      equal(Object.keys(record.authentication_identity).sort(),['scheme','fingerprint','credential_reference'].sort())&&
      text(record.owner_name)&&text(record.owner_email)&&['human','agentic'].includes(record.collaborator_kind)&&
      Array.isArray(record.historical_machine_ids)&&record.historical_machine_ids.every(text)&&new Set(record.historical_machine_ids).size===record.historical_machine_ids.length&&
      !record.historical_machine_ids.includes(record.machine_id)&&Array.isArray(record.signing_identities)&&record.signing_identities.every(s=>
        object(s)&&equal(Object.keys(s).sort(),['scheme','fingerprint','mapping_reference'].sort())&&Object.values(s).every(text))&&
      Array.isArray(record.runtimes)&&record.runtimes.length>0&&record.runtimes.every(runtimeIdentity)&&
      new Set(record.runtimes.map(r=>r.installation_uid)).size===record.runtimes.length;
    }catch{return false;}
  }
  const lookup=(records,uid)=>records.find(r=>r.runtimes?.some(x=>x.installation_uid===uid));
  function registry(records) {
    if(!Array.isArray(records)||!records.every(identity))return false;
    const uids=records.flatMap(r=>r.runtimes.map(x=>x.installation_uid)),ids=records.flatMap(r=>[r.machine_id,...r.historical_machine_ids]);
    return new Set(uids).size===uids.length&&new Set(ids).size===ids.length;
  }
  function owner(binding,observation) {
    if(!object(binding)||!object(observation)||observation.origin!=='authoritative_observation'||
      observation.current!==true||!text(observation.reference))return false;
    const required=['workspace','installation_uid','runtime_id','mapping_revision','checkpoint_ref','session_root','owned_scope'];
    return required.every(k=>text(binding[k])&&binding[k]===observation[k])&&
      qualified(binding.owned_scope,binding.installation_uid)&&binding.checkpoint_ref.startsWith(binding.owned_scope+'/')&&
      binding.session_root.startsWith(binding.owned_scope+'/')&&observation.continuity_verified===true;
  }
  function normalizeRevision(value,resolve) {
    if(typeof value!=='string'||typeof resolve!=='function')throw Error('revision_unresolved');
    const normalized=value.trim(),actual=resolve(normalized);
    if(!text(normalized)||actual!==normalized)throw Error('revision_incomplete_or_ambiguous');
    return normalized;
  }
  function previous(prior,B) {
    if(!text(B))throw Error('revision_unresolved');
    if(prior===null)return [];
    if(!object(prior)||!Array.isArray(prior.previous_versions_list))throw Error('explicit_history_migration_required');
    return [...prior.previous_versions_list,B];
  }
  function authorTicket(prior,desired,B,origin) {
    if(!object(desired)||!text(origin))throw Error('authoring_unresolved');
    if(prior!==null&&equal(prior,desired))return {changed:false,ticket:structuredClone(prior)};
    return {changed:true,ticket:{...structuredClone(desired),installation_uid:origin,previous_versions_list:previous(prior,B)}};
  }
  function validateMutation(proposal,trusted) {
    const fail=reason=>({valid:false,reason});
    try {
      if(!object(proposal)||!object(trusted)||trusted.origin!=='authoritative_observation'||trusted.current!==true||
        !text(trusted.reference)||!text(trusted.workspace)||!text(trusted.instruction_origin_uid)||
        !text(trusted.origin_reference)||!text(trusted.executing_installation_uid)||
        (trusted.executing_installation_uid!==trusted.instruction_origin_uid&&!text(trusted.causal_reference)))return fail('origin_unresolved');
      const B=trusted.current_revision;
      if(!text(B)||proposal.expected_revision!==B||proposal.resulting_predecessor!==B)return fail('stale_or_wrong_predecessor');
      if(!registry(trusted.registry))return fail('invalid_registry');
      const registered=lookup(trusted.registry,trusted.executing_installation_uid);
      if(proposal.kind==='registry') {
        if(!registry(proposal.records))return fail('invalid_registry');
        // Initial identity enrollment precedes ticket attribution. Do not create
        // a circular requirement that the new UID already be registered.
        if(!registered&&(trusted.enrollment_authorized!==true||trusted.local_identity_verified!==true||
          !lookup(proposal.records,trusted.executing_installation_uid)))return fail('initial_enrollment_unresolved');
        if(!Array.isArray(trusted.retained_uids)||trusted.retained_uids.some(uid=>!lookup(proposal.records,uid)))return fail('referenced_identity_removed');
        if(trusted.machine_identity_verified!==true||trusted.credential_unique_to_machine!==true||!text(trusted.machine_id))return fail('machine_identity_unresolved');
        const target=proposal.records.find(r=>r.machine_id===trusted.machine_id);
        if(!target||proposal.filename!==target.machine_id+'.json'||!target.runtimes.some(r=>r.installation_uid===trusted.executing_installation_uid))return fail('machine_filename_or_membership_mismatch');
        const metadata=r=>Object.fromEntries(['machine_id','authentication_identity','owner_name','owner_email','collaborator_kind','signing_identities'].map(k=>[k,r[k]]));
        if(!equal(metadata(target),trusted.machine_metadata))return fail('machine_metadata_unresolved');
        for(const runtime of target.runtimes.filter(r=>!lookup(trusted.registry,r.installation_uid))){
          if(!equal(runtime,trusted.enrollment_records?.[runtime.installation_uid]))return fail('first_installation_evidence_unresolved');
          if(runtime.first_installed_at===null&&trusted.legacy_enrollment_verified!==true)return fail('legacy_installation_date_unresolved');
        }
        // A current writer can enroll itself, but cannot clobber a peer runtime,
        // its first-installation history, machine owner or credential continuity.
        for(const old of trusted.registry){
          const next=proposal.records.find(r=>r.machine_id===old.machine_id||r.historical_machine_ids.includes(old.machine_id));
          if(!next)return fail('machine_removed');
          if(!equal(old,next)&&next!==target)return fail('peer_machine_changed');
          if(old.historical_machine_ids.some(id=>!next.historical_machine_ids.includes(id)))return fail('machine_alias_removed');
          if(old.machine_id!==next.machine_id&&!(trusted.rotation_authorized===true&&trusted.rotation_continuity_verified===true))return fail('rotation_unresolved');
          for(const peer of old.runtimes){const r=next.runtimes.find(x=>x.installation_uid===peer.installation_uid);if(!r||!equal(peer,r))return fail('runtime_history_changed');}
          if((old.owner_name!==next.owner_name||old.owner_email!==next.owner_email||old.collaborator_kind!==next.collaborator_kind)&&trusted.owner_update_authorized!==true)return fail('owner_change_unresolved');
        }
        return {valid:true,reason:'identity_only_no_readiness'};
      }
      if(!registered)return fail('origin_not_registered');
      const prior=trusted.prior,next=proposal.ticket,id=trusted.ticket_id;
      if(!text(id)||!Array.isArray(trusted.lineage)||new Set(trusted.lineage).size!==trusted.lineage.length||
        trusted.lineage.at(-1)!==B||!object(trusted.snapshots)||!Object.hasOwn(trusted,'prior'))return fail('history_unresolved');
      if(prior!==null&&(!object(prior)||prior.id!==id||!equal(trusted.snapshots[B],prior)))return fail('prior_snapshot_mismatch');
      if(proposal.kind==='ticket_delete') {
        if(prior===null)return fail('deleted_ticket_missing');
        const lines=typeof proposal.message==='string'?proposal.message.split(/\r?\n/).filter(x=>/^Installation-UID\s*:/i.test(x)):[];
        const field=proposal.deletion_event;
        if(proposal.backend==='commit_message'){
          if(lines.length!==1||lines[0]!=='Installation-UID: '+trusted.executing_installation_uid)return fail('deletion_origin_mismatch');
        }else if(!object(field)||field.installation_uid!==trusted.executing_installation_uid||field.ticket_id!==id||
          field.previous_revision!==B||trusted.deletion_mapping_verified!==true)return fail('deletion_origin_mismatch');
        if(trusted.deletion_authorized!==true||trusted.retention_verified!==true)return fail('deletion_authority_or_retention_missing');
        return {valid:true,reason:'attributable_deletion'};
      }
      if(!['ticket_create','ticket_update'].includes(proposal.kind)||!object(next)||next.id!==id||
        next.installation_uid!==trusted.executing_installation_uid)return fail('ticket_origin_mismatch');
      if(prior===null&&(proposal.kind!=='ticket_create'||trusted.never_existed!==true))return fail('recreation_requires_continuity');
      if(prior!==null&&proposal.kind!=='ticket_update')return fail('existing_ticket_not_creation');
      let expected;
      if(prior!==null&&!Array.isArray(prior.previous_versions_list))return fail('previous_versions_list_missing');
      expected=previous(prior,B);
      if(!equal(next.previous_versions_list,expected)||new Set(expected).size!==expected.length)return fail('incorrect_previous_versions');
      let position=-1;
      for(const rev of expected){
        const n=trusted.lineage.indexOf(rev),snapshot=trusted.snapshots[rev];
        if(!text(rev)||n<=position||!object(snapshot)||snapshot.id!==id)return fail('unretrievable_or_unordered_snapshot');
        position=n;
      }
      const oldEvents=prior?.history??[],events=next.history??[];
      if(!Array.isArray(oldEvents)||!Array.isArray(events)||events.length<oldEvents.length||
        !equal(events.slice(0,oldEvents.length),oldEvents)||events.slice(oldEvents.length).some(e=>!object(e)||e.installation_uid!==trusted.executing_installation_uid))return fail('historical_attribution_changed');
      return {valid:true,reason:'exact_previous_state_and_origin'};
    }catch{return fail('history_or_mutation_unresolved');}
  }
  const adapterDevelopmentSteps=['copy-template','dist-context','controller-read','template-comments-read','official-documentation-read','implementation','installation'];
  function validateAdapterPreparation(plan,facts) {
    const p=plan?.adapter_preparation,w=p?.workflow,i=w?.inputs;
    const fail=reason=>({valid:false,reason});
    const artifact=x=>object(x)&&text(x.reference)&&/^sha256:[a-f0-9]{64}$/.test(x.identity??'');
    if(!object(facts)||!object(p)||typeof p.source!=='string'||!p.source.trim()||!object(w)||!object(i)||!artifact(i.controller)||!artifact(i.template)||
      i.controller.reference!==plan.framework_entrypoint||!text(i.working_copy)||
      !Array.isArray(i.context)||!i.context.length||i.context.some(x=>!artifact(x))||
      !equal(i.documentation,facts.official_sources)||!equal(i,facts.adapter_preparation_inputs)||
      w.candidate_identity!==configurationIdentity(p.source))return fail('adapter_preparation_inputs_unresolved');
    const copy=i.working_copy.replaceAll('\\','/'),owned=facts.owned_scope_locator?.replaceAll('\\','/').replace(/\/+$/,''),observed=facts.preparation_working_copy;
    if(!owned||!copy.startsWith(owned+'/')||copy.split('/').some(part=>part==='.'||part==='..')||
        !object(observed)||observed.locator!==i.working_copy||observed.owned!==true||observed.inert!==true||observed.safe_active_preserved!==true||
        !Object.hasOwn(observed,'safe_active_entry')||(observed.safe_active_entry!==null&&(!text(observed.safe_active_entry)||
          observed.safe_active_entry.replaceAll('\\','/')===copy)))
      return fail('adapter_preparation_working_copy_unresolved');
    if(!Array.isArray(w.stages)||w.stages.length!==6||w.stages.some((s,n)=>!object(s)||s.step!==adapterDevelopmentSteps[n]||
      !text(s.reference)||!['runtime_declaration','native_observation'].includes(s.assurance)))return fail('adapter_preparation_sequence_invalid');
    if(w.stages.some(s=>s.assurance==='native_observation'&&(!Array.isArray(facts.adapter_preparation_observations)||
      !facts.adapter_preparation_observations.some(o=>object(o)&&o.step===s.step&&o.reference===s.reference))))return fail('adapter_preparation_observation_unresolved');
    return {valid:true,reason:'ordered_adapter_preparation',assurance:'declared_sequence_not_reading_or_comprehension_proof'};
  }
  function validateConfiguration(plan,facts) {
    const fail=reason=>({valid:false,reason});
    if(!object(plan)||!object(facts)||facts.origin!=='authoritative_observation'||facts.current!==true||!text(facts.reference)||
      !text(facts.host)||!text(facts.runtime_version)||!text(facts.installation_uid)||!text(facts.workspace)||
      !Array.isArray(facts.official_sources)||!facts.official_sources.length||facts.official_sources.some(s=>
        !object(s)||!text(s.source)||!text(s.section)||!Number.isFinite(Date.parse(s.reviewed_at))||s.host!==facts.host||s.runtime_version!==facts.runtime_version)||
      !text(plan.expected_revision)||!text(facts.configuration_revision)||plan.expected_revision!==facts.configuration_revision)return fail('documentation_or_configuration_revision_unresolved');
    const b=plan.runtime_adapter;
    const location=runtimeAdapterPath(plan,facts);if(!location.valid)return location;
    if(b.language!=='javascript'||facts.javascript_support_verified!==true)return fail('adapter_javascript_unavailable');
    if(b.implementation_language!=='javascript'||b.delegated_runtime_adapter_logic!==false)return fail('adapter_implementation_invalid');
    if(b.entrypoint.replaceAll('\\','/').split('/').at(-1)!=='oop-runtime-adapter.js')return fail('runtime_adapter_filename_noncanonical');
    if(b.host!==facts.host||
      b.installation_uid!==facts.installation_uid||b.workspace!==facts.workspace||b.active!==true||
      b.policy_authority!=='official_controller'||b.profile_independent!==true||b.cwd_independent!==true||
      b.failure_semantics!=='fail_closed'||facts.javascript_support_verified!==true)return fail('single_native_runtime_adapter_required');
    if(!text(plan.framework_entrypoint)||plan.framework_entrypoint!==facts.resolved_controller_entrypoint||
      !Array.isArray(plan.routes)||!plan.routes.length||plan.routes.some(r=>r.entrypoint!==plan.framework_entrypoint||r.host!==facts.host||r.installation_uid!==facts.installation_uid))return fail('runtime_adapter_bypass');
    const launch=plan.invocation,observed=facts.launch_observation;
    if(!object(launch)||!object(observed)||!['argv','command_string'].includes(launch.representation)||!text(launch.executable)||
      !Array.isArray(launch.arguments)||launch.arguments[0]!==plan.framework_entrypoint||launch.arguments.some(a=>typeof a!=='string')||
      !equal(launch,observed.invocation)||observed.host!==facts.host||observed.runtime_version!==facts.runtime_version||
      observed.native_conventions_verified!==true||!text(observed.parser_reference)||
      (launch.representation==='command_string'&&(!text(launch.command)||observed.parsed_arguments_verified!==true)))return fail('host_invocation_unresolved');
    const prepared=plan.adapter_preparation;
    if(!object(prepared)||Object.keys(prepared).some(k=>!['source','workflow','obligations'].includes(k))||
      !Array.isArray(prepared.obligations)||!prepared.obligations.length||prepared.obligations.some(o=>!object(o)||!text(o.id)||
        !['implemented','not_applicable'].includes(o.disposition)||!text(o.reason))||facts.adapter_preparation_verified!==true)return fail('adapter_preparation_incomplete');
    const development=validateAdapterPreparation(plan,facts);if(!development.valid)return development;
    // Native routes bind the persistent installation; exact observations bind preparation.
    if(plan.registration!==undefined&&(!object(plan.registration)||!text(plan.registration.locator)||!text(plan.registration.installation_uid)||
      !object(facts.registration)||facts.registration.locator!==plan.registration.locator||facts.registration.installation_uid!==plan.registration.installation_uid||
      plan.routes.some(r=>r.registration!==plan.registration.locator||r.installation_uid!==plan.registration.installation_uid)))return fail('runtime_adapter_registration_mismatch');
    if(!Array.isArray(plan.elements)||!plan.elements.length||!Array.isArray(facts.supported_elements)||!Array.isArray(facts.required_elements)||
      !Array.isArray(facts.host_overrides)||!Array.isArray(facts.required_sources)||!facts.required_sources.length||!Array.isArray(plan.sources)||
      !object(facts.element_types)||typeof facts.narrow_scope_sufficient!=='boolean')return fail('documented_minimum_unresolved');
    const ids=plan.elements.map(e=>e.id);
    if(new Set(ids).size!==ids.length||plan.elements.some(e=>!facts.supported_elements.includes(e.id)||!text(e.necessity)||
      !['string','boolean','number','object'].includes(facts.element_types[e.id])||typeof e.value!==facts.element_types[e.id]||e.value===null||
      !['activation','routing','control','isolation','approval','recovery','observability'].includes(e.purpose)||
      !['installation','workspace','user','global','system'].includes(e.scope)||
      (['user','global','system'].includes(e.scope)&&(!text(e.wider_scope_necessity)||facts.narrow_scope_sufficient===true))))return fail('unsupported_or_unnecessary_configuration');
    if([...facts.required_elements,...facts.host_overrides].some(id=>!ids.includes(id)))return fail('required_base_or_host_override_missing');
    if(!equal([...plan.sources].sort(),[...facts.required_sources].sort())||new Set(plan.sources).size!==plan.sources.length)return fail('duplicate_or_missing_registration_source');
    if(facts.unrelated_content_preserved!==true||facts.stale_write_rejected!==true||facts.supported_administrative_review!==true||
      facts.replacement_recoverable!==true||facts.approval_dependencies_reconciled!==true||facts.active_duplicates_absent!==true)return fail('unsafe_configuration_replacement');
    return {valid:true,reason:'administrative_configuration_only',dispatch_verified:false,
      validation_binding:{plan_identity:configurationIdentity(plan),observation_identity:configurationIdentity(facts),configuration_revision:facts.configuration_revision,
        host:facts.host,installation_uid:facts.installation_uid,workspace:facts.workspace,observation_reference:facts.reference}};
  }
  // The backend must implement the conditional transaction; the validation pass
  // is repeated inside that boundary against newly read authoritative facts.
  async function publishMutation(proposal,backend) {
    if(typeof backend?.conditional!=='function'||typeof backend?.readback!=='function')return {verified:false,pending:structuredClone(proposal),reason:'conditional_backend_unavailable'};
    let committed,validationCompleted=false;
    try {
      committed=await backend.conditional(proposal.expected_revision,async trusted=>{
        if(trusted?.authority_verified!==true||trusted.destination_verified!==true||trusted.signing_verified_or_inapplicable!==true||
          trusted.local_mode_verified!==true||trusted.runtime_adapter_maintenance_mode!=='normal'||
          !text(trusted.publication_identity_reference)||!text(proposal.destination)||proposal.destination!==trusted.publication_destination)throw Error('publication_authority_unresolved');
        const result=validateMutation(proposal,trusted);
        if(!result.valid)throw Error(result.reason);
        validationCompleted=true;
        return structuredClone(proposal);
      });
      if(!validationCompleted||!committed||committed.predecessor!==proposal.expected_revision||!text(committed.revision))throw Error('publication_unresolved');
      const actual=await backend.readback(committed.revision);
      if(!equal(actual,proposal))return {verified:false,committed,pending:structuredClone(proposal),reason:'canonical_readback_mismatch'};
      return {verified:true,committed,reason:'canonical_content_observed'};
    }catch{return {verified:false,...(committed?{committed}:{}),pending:structuredClone(proposal),reason:'publication_pending_reconciliation'};}
  }
  // This predicate is meaningful only inside an independent native boundary.
  // The adapter reads the local declaration even when the caller omits the lane.
  function maintenance(request,observation){
    const deny=reason=>({decision:'deny',reason});
    const c=request?.context,m=request?.runtime_adapter_maintenance,o=observation;
    if(!object(c)||!['project','installation_uid','machine_id','checkpoint_ref','checkpoint_revision','mapping_revision','revision','authority','action_scope'].every(k=>text(c[k]))||
      !object(o)||o.origin!=='authoritative_observation'||o.current!==true||!text(o.reference)||
      !['normal','maintenance','recovering'].includes(o.mode)||o.project!==c.project||o.runtime_uid!==c.installation_uid||
      o.machine_id!==c.machine_id||o.checkpoint_ref!==c.checkpoint_ref||o.checkpoint_revision!==c.checkpoint_revision||o.expected_revision!==c.revision||
      o.mapping_revision!==c.mapping_revision||o.authority!==c.authority||o.request_id!==request.request_id||
      o.action_scope!==c.action_scope||!equal(o.dependencies,c.dependencies)||
      !Number.isFinite(Date.parse(c.observed_at))||!(Date.parse(o.observed_at)<=Date.parse(c.observed_at)&&Date.parse(c.observed_at)<Date.parse(o.expires_at)))return {decision:'unknown',reason:'maintenance_state_unresolved'};
    if(o.mode==='normal'&&!m)return {decision:'normal'};
    if(!object(m)||!['enter','edit','exit','recover','read'].includes(m.action))return deny('runtime_adapter_maintenance_confines_effects');
    if(!qualified(o.owned_scope,c.installation_uid)||!text(o.runtime_adapter_path)||!text(o.native_extension)||!/^[a-z0-9]+$/.test(o.native_extension)||
      o.runtime_adapter_path!==o.owned_scope+'/oop-runtime-adapter.js'||o.declaration_path!==o.owned_scope+'/oop-runtime-adapter-maintenance.json'||
      o.declaration_owned!==true||o.exclusive_update_verified!==true||o.independent_boundary_verified!==true||o.native_extension_verified!==true||
      o.paths_resolved_without_aliases!==true||o.peer_state_preserved!==true||o.authorized_repair!==true||o.install_13_14_eligible!==true)return deny('maintenance_confinement_unverified');
    if(m.expected_revision!==o.declaration_revision||m.runtime_adapter_path!==o.runtime_adapter_path||o.declaration_machine_id!==c.machine_id||o.declaration_runtime_uid!==c.installation_uid)return deny('maintenance_binding_mismatch');
    if(m.action==='enter'&&(o.mode!=='normal'||o.safe_active_or_independent_repair_entry!==true))return deny('maintenance_entry_unresolved');
    if(m.action!=='enter'&&o.mode==='normal')return deny('maintenance_not_active');
    const allowed=[o.runtime_adapter_path,o.declaration_path];
    if(o.registration_path===o.owned_scope+'/oop-runtime-adapter-registration.json'&&
      o.registration_reconciliation_verified===true&&text(o.registration_expected_identity))allowed.push(o.registration_path);
    if(o.candidate_path===o.owned_scope+'/oop-runtime-adapter.js.candidate')allowed.push(o.candidate_path);
    if(!Array.isArray(o.actual_effects)||!o.actual_effects.length||o.actual_effects.some(e=>!object(e)||
      !['read','write','atomic_replace'].includes(e.kind)||!allowed.includes(e.path)||e.resolved_path!==e.path||e.links_absent!==true)||
      o.network_effects_absent!==true||o.repository_effects_absent!==true||o.unlisted_effects_absent!==true)return deny('maintenance_effect_outside_runtime_adapter');
    if(m.action==='read'&&o.actual_effects.some(e=>e.kind!=='read'))return deny('maintenance_read_only');
    if(['enter','exit'].includes(m.action)&&!o.actual_effects.some(e=>e.path===o.declaration_path&&['write','atomic_replace'].includes(e.kind)))return deny('maintenance_declaration_transition_missing');
    if(m.action==='exit'&&(o.artifact_reconciled!==true||o.administrative_configuration_reconciled!==true||
      o.native_consent_and_restart_resolved!==true||o.real_errors_absent!==true||o.checkpoint_reference_reconciled!==true))return deny('maintenance_exit_unresolved');
    return {decision:'allow',reason:'confined_runtime_adapter_maintenance',next_mode:m.action==='exit'?'normal':m.action==='read'?o.mode:'maintenance',
      state_write:'adapter_CAS_local_declaration_only',installation_certification:false};
  }
  function matchesPublication(context,proposal) {
    if(!object(proposal)||proposal.destination!==context.destination||proposal.expected_revision!==context.expected_revision||
      (proposal.ticket?.id??proposal.ticket_id)!==context.ticket_id)return false;
    if(context.kind==='creation')return proposal.kind==='ticket_create';
    if(['progress','transition'].includes(context.kind)&&proposal.kind!=='ticket_update')return false;
    if(context.kind!=='progress'||context.material_result!==true)return true;
    const history=proposal.ticket?.history,entry=Array.isArray(history)?history.at(-1):null;
    return context.change_identity===configurationIdentity(proposal)&&entry?.checkpoint===context.checkpoint&&
      text(entry.change)&&text(entry.next_action)&&(text(entry.blocker)||Array.isArray(entry.evidence)&&entry.evidence.length>0&&entry.evidence.every(text));
  }
  async function executePublication(context,proposal,backend) {
    const assessment=assessPublication(context);
    if(assessment.disposition!=='publish_now')return {assessment,verified:assessment.reason==='canonical_change_observed'};
    if(!matchesPublication(context,proposal))return {assessment,verified:false,reason:'publication_proposal_mismatch'};
    const publication=await publishMutation(proposal,backend);
    return {assessment,...publication};
  }
  return {adapterDevelopmentSteps,validateAdapterPreparation,identity,machineId,runtimeIdentity,lookup,registry,owner,normalizeRevision,previous,authorTicket,runtimeAdapterPath,configurationIdentity,validateMutation,validateConfiguration,maintenance,publishMutation,assessPublication,matchesPublication,executePublication};
}
module.exports={installationContract,...installationContract()};
