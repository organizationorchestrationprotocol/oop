'use strict';
// Maintainer/reference helpers. Supplied observations never authenticate themselves.
const {isDeepStrictEqual:equal}=require('node:util');
function resolveClause(guide,fragment) {
  if(!/^[a-z][a-z0-9-]*$/.test(fragment))throw Error('unresolved_clause_pointer');
  const lines=guide.split('\n');
  const matches=lines.flatMap((line,index)=>line==='<a id="'+fragment+'"></a>'?[index]:[]);
  if(matches.length!==1)throw Error('unresolved_clause_pointer');
  return lines.slice(matches[0]+1).find(line=>line.trim());
}
function contextReceipt(receipt,expected) {
  return !!receipt&&receipt.session===expected.session&&receipt.workspace===expected.workspace&&
    receipt.installation_uid===expected.installation_uid&&equal(receipt.source_binding,expected.source_binding)&&
    receipt.mapping_revision===expected.mapping_revision&&Array.isArray(receipt.sections)&&
    new Set(receipt.sections.map(m=>m.reference)).size===receipt.sections.length&&
    expected.sections.every(m=>receipt.sections.some(r=>equal(r,m)));
}
// The backend owns trusted observation, native registration, coordination and effect confinement.
// No CLI is added for replacement; this model tests the existing runtime descriptor's transaction.
async function replaceRuntimeAdapter(proposal,backend) {
  let activationAttempted=false,phase='not_staged';
  try {
    const current=await backend.read();
    if(current.revision!==proposal.expected_revision||current.active!==proposal.previous||
      current.ownership_verified!==true||current.replacement_authorized!==true)throw Error('stale_or_unowned_replacement');
    const source=current.maintenance;
    if(!source||source.observed!==true||!['normal','maintenance','recovering'].includes(source.mode)||
      typeof source.identity!=='string'||!source.identity||typeof source.revision!=='string'||!source.revision)
      throw Error('source_maintenance_unresolved');
    const checked=require('./installation-contract.cjs').validateConfiguration(proposal.plan,current.candidate_facts);
    if(!checked.valid||!equal(proposal.validation?.source_binding,current.source_binding)||
      !equal(proposal.validation?.validation_binding,checked.validation_binding)||
      proposal.validation?.dispatch_verified!==false||proposal.validation?.valid!==true||proposal.validation.error!==false||
      proposal.validation.validation_binding?.plan_identity!==require('./installation-contract.cjs').configurationIdentity(proposal.plan))throw Error('invalid_replacement_candidate');
    phase='staging_pending_reconciliation';
    const staged=await backend.stage(proposal); // Source locators are observed data, never permanent aliases.
    const target=staged?.target_maintenance;
    if(staged?.source_revision!==current.revision||staged.source_maintenance_identity!==source.identity||
      !target||target.observed!==true||target.owned!==true||target.mode!==source.mode||
      target.source_revision!==source.revision||typeof target.identity!=='string'||!target.identity)
      throw Error('target_maintenance_unreconciled');
    phase='activation_pending_reconciliation';activationAttempted=true;
    const result=await backend.activate(proposal.expected_revision,proposal);
    phase='activated_pending_checkpoint';
    const observed=await backend.read();
    if(observed.revision!==result.revision||observed.active!==proposal.plan.runtime_adapter.entrypoint||
      observed.routes.some(r=>r.entrypoint!==proposal.plan.framework_entrypoint)||observed.references_intact!==true||
      observed.maintenance?.mode!==source.mode||observed.maintenance?.identity!==target.identity||
      observed.maintenance?.observed!==true)throw Error('replacement_readback_unresolved');
    phase='cleanup_pending';
    await backend.retire(proposal.previous,{inactive:true,preserve_historical_references:true});
    return {verified:true,phase:'checkpointed',revision:result.revision};
  }catch{return {verified:false,phase,preserve_prior:!activationAttempted,reconcile_actual_state:activationAttempted};}
}
module.exports={resolveClause,contextReceipt,replaceRuntimeAdapter};
