// Maintainer-only generation. Consumers never run this or verify these identities.
import { readFileSync } from 'node:fs';
import { briefArtifacts } from './brief-plan.mjs';
import { parseContract } from './bootstrap-contracts.cjs';
import { handoffPackage } from './handoff-package.cjs';
import { renderPreamble } from './brief-preamble.cjs';
import { renderBootstrap, bootstrapInstallationClauses, workspaceToolProfile } from './bootstrap-document.mjs';
import { readFileSync as readInstallFile } from 'node:fs';
import installation from './installation-contract.cjs';
import { buildManifest,validateManifest } from './enforcement-install.cjs';
import { enforcementConfig, generateEnforcement, interfaceDescription, wireSchemas, configurationSchemas, coordinationSchemas, coordinationCommands, activationVocabulary, activationDefaults } from './enforcement-contract.mjs';
import { moduleSemantics, routingDirective, useLimit, runtimeIndexBudgetBytes, statusLineBudgetBytes } from './module-semantics.mjs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { modules, spans } from './release-plan.mjs';
import { closure } from './reference-engine.mjs';
import { validateProfile } from './schema-profile.mjs';
import { applyArtifacts,writeEvidence } from './prune-artifacts.mjs';
import { protocolSource, protocolSourceLocator, referencePath, referenceRoot } from './acceptance-inputs.mjs';
import {contextRuntime,sessionProvenance} from './context-runtime.cjs';
import {contextAcquisition} from './context-acquisition.cjs';
import {knowledgeWorkflow} from './knowledge-workflow.cjs';
import {runtimeGuidance} from './runtime-guidance.cjs';
import {runtimePaths,validRuntimeName} from './runtime-paths.cjs';
import {checkoutBackend} from './checkout-backend.cjs';
import {presentationPolicy} from './presentation-policy.cjs';
import {operationsPortability} from './operations-portability.mjs';
import knowledgeModule from './knowledge-records.cjs';
const {knowledgeRecords,runKnowledgeCLI}=knowledgeModule;
const {assessPublication}=installation;
import {ticketRules,runTicketCLI} from './ticket-rules.cjs';
import { adapterExamplePath, adapterExampleContent, contextInterface, contextManifest } from './context-contract.mjs';
import { expandInstructionRecords, workspaceConfiguration, composeRuntimeInstructions, runtimeOperationalRules, renderMandatoryProcedures, verifyMandatoryView } from './runtime-instructions.cjs';
export const root = fileURLToPath(new URL('../', import.meta.url));
export const hash = value => `sha256:${createHash('sha256').update(value).digest('hex')}`;
const document = readFileSync(new URL('../PROTOCOL.md', import.meta.url), 'utf8');
export const source = protocolSource(document);
const review = JSON.parse(readFileSync(new URL('./release-review.json', import.meta.url), 'utf8'));
if (review.source_identity !== hash(source)) throw new Error('Source changed: complete semantic review and bound span update required');
if (JSON.stringify(review.spans.map(({content_identity,...x}) => x)) !== JSON.stringify(spans)) throw new Error('Unreviewed allocation change');
if (JSON.stringify(review.modules)!==JSON.stringify(modules)) throw new Error('Unreviewed module semantics/dependencies');
if (JSON.stringify(review.module_semantics)!==JSON.stringify(moduleSemantics)) throw new Error('Unreviewed operational routing semantics');
// R26.1: module-specific routing semantics; identical generic text cannot satisfy the index requirement.
for (const field of ['use','conditions','preconditions','postconditions']) {
  const values = modules.map(module => moduleSemantics[module.id]?.[field]);
  if (values.some(value => typeof value !== 'string' || !value.trim()) || new Set(values).size !== modules.length) throw new Error('Missing or non-specific module '+field);
}
if (modules.some(module => moduleSemantics[module.id].use.length > useLimit)) throw new Error('Routing use statement exceeds limit');
const lines = source.split('\n'), schema = JSON.parse(readFileSync(new URL('./schemas/contract.schema.json', import.meta.url)));
let next = 1;
const contracts = spans.map(span => {
  if (span.start !== next || span.end < span.start) throw new Error('Gap/overlap in reviewed source');
  next = span.end + 1;
  const text = lines.slice(span.start-1,span.end).join('\n');
  if (hash(text) !== review.spans.find(x=>x.id===span.id)?.content_identity) throw new Error(`Changed reviewed clause: ${span.id}`);
  const module = modules.find(x=>x.id===span.module);
  if (!module) throw new Error('Missing reviewed module');
  const contract = { id:span.id, source:{path:'PROTOCOL.md',locator:protocolSourceLocator(span.start,span.end,document),content_identity:hash(text)},
    actor:span.module==='producer'?'maintainer':'source-qualified actor', triggers:module.facets,
    // The existing $clause binding resolves the exact scope, including its exceptions.
    // Module summaries remain in details; repeating them here adds no scoped authority.
    scope:'$clause', dependencies:module.dependencies, preconditions:['$clause'], actions:['$clause'],
    postconditions:['$clause'], verification:'$clause', prohibitions:['$clause'], unknown:'$clause+core',
    failure:'$clause+core', recovery:'$clause+core', semantic_clause:text };
  const errors = validateProfile(contract,schema);
  if (errors.length) throw new Error(`${span.id}: ${errors.join(', ')}`);
  return {span,contract};
});
if (next-1 !== lines.length) throw new Error('Incomplete source coverage');
closure(modules,modules.map(x=>x.id));
const interactionContract = 'OOP-enforcement-autonomy';
if (!contracts.some(({span,contract})=>span.id===interactionContract && span.module==='core' &&
    ['In-Turn Structured User Input Request','UX-02 —','UX-07 —'].every(rule=>contract.semantic_clause.includes(rule))))
  throw Error('Mandatory human input contract must be available from core');
const args = process.argv.slice(2);
if (args.length && !(args.length===1 && args[0]==='--reference-fixtures')) throw new Error('Use --reference-fixtures or no arguments');
const referenceOnly=args.length===1;
// Reviewed source-content binding is deterministic before and after the containing commit.
// Acceptance checks every current committed input and actual HEAD independently of ancestry.
const release=JSON.parse(readFileSync(new URL('../release.json',import.meta.url),'utf8'));
if(release.version!=='1.0.0'||typeof release.repository!=='string'||typeof release.ref!=='string')throw Error('Invalid initial release metadata');
const sourceBinding = {kind:'source_content',source_identity:hash(source)};
const plan = [], referencePlan = [];
function save(path,data,artifacts=plan) {
  const content = JSON.stringify(data)+'\n';
  artifacts.push({path,content});
  return {path:path.startsWith(referenceRoot)?path.slice(referenceRoot.length):path.replace(/^dist\//,''),content_identity:hash(content)};
}
contextRuntime().validateManifest(adapterExampleContent.manifest);
const adapterExample={...save(adapterExamplePath,{format:1,source_binding:sourceBinding,...adapterExampleContent}),
  resolution:'repository_root'};
const indexModules = modules.map(module => {
  const selected = contracts.filter(x=>x.span.module===module.id).map(x=>x.contract);
  const clause_index={};
  for(const contract of selected)for(const heading of contract.semantic_clause.split('\n')) {
    const id=heading.match(/^### (R\d+) — /)?.[1];if(!id||!['R02','R20','R24','R25','R28'].includes(id))continue;
    if(clause_index[id])throw Error('Ambiguous clause '+id);
    clause_index[id]={contract_id:contract.id,heading};
  }
  const payload = save(referencePath('modules/'+module.id+'.json'),{format:1,id:module.id,contracts:selected,...(Object.keys(clause_index).length?{clause_index}:{})},referencePlan);
  const detail = save(referencePath('details/'+module.id+'.json'),{
    ...(module.id==='operations'?{portability_procedure:'../../../../dist/operations/operations-portability.json'}:{}),
    id:module.id,purpose:module.purpose,use:moduleSemantics[module.id].use,triggers:module.facets,
    semantic_conditions:moduleSemantics[module.id].conditions,
    effect_action_classes:module.facets,defaults_ref:'../routing.json#detail_defaults',
    dependencies:module.dependencies,
    mandatory_preconditions:moduleSemantics[module.id].preconditions,
    postconditions_verification:moduleSemantics[module.id].postconditions,
    contracts:selected.map(x=>({id:x.id,source:x.source})),...payload,
  },referencePlan);
  return {id:module.id,dependencies:module.dependencies,context:payload.path,detail:detail.path,detail_identity:detail.content_identity};
});
const facets = {};
for (const module of modules) for (const facet of module.facets) (facets[facet]??=[]).push(module.id);
facets.full_install=['bootstrap']; facets.information=['entry']; facets.interaction=['entry'];
// Writing local files is not automatically canonical organizational work.
facets.local_write=['entry']; facets.durable_write=['tickets','execution'];
facets.completion=['entry']; facets.update=['adoption']; facets.context_loss=['recovery','entry'];
facets.identity_registry_mutation=['workspace','operations','execution'];
facets.canonical_write=['operations','execution','history']; facets.continuity_reserve=['handoff'];
const routingData={
  format:1,algorithm:'union(request,action,state,risk,authority,recovery) -> deterministic dependency closure',
  producer_binding:{source_identity:hash(source),evidence_ref:'../tools/evidence/release-traceability.json'},
  classification:'Semantic effective scope, not keywords, endpoints or automatic level/module table.',
  default:['entry'],modules:indexModules,facets,
  detail_defaults:{lifecycle_phases:['entry','interaction','pre_effect','post_effect','completion','recovery'],
    resources:'Only resources applicable under the source-qualified scope; current-project boundary applies.',
    reads:'Applicable source/organizational/private references only.',writes:'Only source-permitted authorized scope; selection grants no write.',
    risk_authority_conditions:'Core proportionality and independent current authority; source-qualified stronger gates remain.',
    escalation_signals:['material_scope_change','unknown_material_fact','new_effect','changed_authority'],
    context_invalidating_conditions:['workspace','runtime','adopted_identity','route','source_content','authority','relevant_state','capability','retention'],
    resolution:'A detail record inherits each omitted field from detail_defaults; semantic_scope is its use statement.'},conservative:modules.filter(x=>x.id!=='producer').map(x=>x.id),
  unknown:'Load sufficient conservative context to resolve material uncertainty before dependent effects; unknown selectors fail, no authority granted.',
  escalation:'Reclassify actual proposed actions, newly discovered scope and relevant state before effects; revisit final scope at completion.',
  level_policy:'G0/G1 need no artificial managed record; G2-G4 preserve source-defined managed facts. Remote transport alone is not G3.',
  producer_facet:'oop_maintenance is for separately authorized maintenance only; never consumer activation.',
};
save(referencePath('routing.json'),routingData,referencePlan);
// R26.1 compact runtime projection: derived metadata, not a module and not authority.
const consumerModules=modules.filter(module=>module.id!=='producer');
const moduleFacets=new Set(consumerModules.flatMap(module=>module.facets));
const otherFacets=Object.keys(facets).filter(facet=>!moduleFacets.has(facet)&&facet!=='oop_maintenance').sort();
const indexText=['OOP ROUTING INDEX (derived from reviewed module semantics; guidance, not authority)',
  ...consumerModules.map(module=>'- '+module.id+' ['+module.facets.join(',')+']: '+moduleSemantics[module.id].use),
  'Other facets: '+otherFacets.join(','),routingDirective].join('\n');
const indexBytes=Buffer.byteLength(indexText,'utf8');
if(indexBytes>runtimeIndexBudgetBytes) throw new Error('Runtime routing index exceeds measured budget');
const runtimeIndex={fingerprint:hash(indexText),text:indexText};
const referenceIndex={format:1,type:'oop_runtime_routing_index',authority:'Regenerable derived metadata; complete semantic clauses remain authoritative.',
  producer_binding:{source_identity:hash(source)},fingerprint:runtimeIndex.fingerprint,bytes:indexBytes,
  budgets:{runtime_index_bytes:runtimeIndexBudgetBytes,status_line_bytes:statusLineBudgetBytes,use_characters:useLimit},directive:routingDirective,
  delivery:'Complete current text through native delivery or bounded acquisition at session opening, on each new input and when applicable context changes. Operation reminders refer to it; reacquire when needed and unavailable.',
  modules:consumerModules.map(module=>module.id),
  text:indexText};
const evidenceFields=['scope','source_identity','observed_at','expected','actual','supported_facts','provenance','dependencies'];
// Bounded pre-clone projection: reviewed canonical table, never a parallel policy text.
const preflightContract=contracts.find(x=>x.contract.id==='OOP-full-install').contract;
const preflightRows=preflightContract.semantic_clause.split('\n').filter(row=>/^\| (?:resolve_user_facing_language|protect_workspace_and_save_language_preference|ENTRY-\d+) \|/.test(row));
// Stable identities: gaps are intentional and are never filled or reused.
// Facts, actions, ownership and dependencies are keyed by ID, never by table position.
const preflightTitles={resolve_user_facing_language:'Resolve the user-facing language',protect_workspace_and_save_language_preference:'Protect the workspace and save the language preference'};
const entryIds=['resolve_user_facing_language','protect_workspace_and_save_language_preference','ENTRY-03','ENTRY-04','ENTRY-05','ENTRY-06'];
const bootIds=['BOOT-01','BOOT-02','BOOT-03','BOOT-04','BOOT-05','BOOT-06','BOOT-07','BOOT-08','BOOT-09','BOOT-10','BOOT-11'];
const explicitDependencies={'protect_workspace_and_save_language_preference':['resolve_user_facing_language'],'BOOT-02':['BOOT-01'],'BOOT-08':['BOOT-07']};
const dependsOn=(ids,id,index)=>explicitDependencies[id]??(index?[ids[index-1]]:[]);
const bootstrapPreflight={format:1,source_contract:preflightContract.id,source:preflightContract.source,human_input:'bootstrap.md#human-input',
  steps:preflightRows.map((row,index)=>{
    const cells=row.split('|').slice(1,-1).map(cell=>cell.trim());
    const [id,refs,instruction,observations]=cells;
    if(cells.length!==4 || id!==entryIds[index] || !refs || !instruction || !observations)
      throw new Error('Invalid reviewed preflight row');
    return {id,...(preflightTitles[id]&&{title:preflightTitles[id]}),source_refs:refs.split('; '),instruction,depends_on:dependsOn(entryIds,id,index),
      guard:{all:observations.split(', ').map(fact=>({fact}))}};
  })};
if(bootstrapPreflight.steps.length!==entryIds.length) throw new Error('Incomplete canonical remote entry preflight');
const stepFacts = {
  'BOOT-01':['scoped_install_intent'],
  'BOOT-02':['bootstrap_context_available','full_install_entered'],
  'BOOT-03':['version_metadata_recorded'],
  'BOOT-04':['private_root_protected'],
  'BOOT-05':['project_source_resolved'],
  'BOOT-06':['source_access_classified'],
  'BOOT-07':['current_project_common_private_reference_verified','credential_origin_exclusive','selected_credential_authority_verified','credential_files_in_common_private_area'],
  'BOOT-08':['operations_identity_resolved'],
  'BOOT-09':['operations_local_path_verified','operations_runtime_read_verified','operations_runtime_write_verified','commit_attribution_disposition_verified','selected_effective_credential_verified','configuration_origin_verified','common_private_credential_files_used','operations_repository_binding_persisted_verified'],
  'BOOT-10':['complete_initial_inventory','frozen_initial_installation_set','installed_enforcement','canonical_layout_read_back'],
  'BOOT-11':['scoped_readiness_evidence_persisted','installation_prerequisites_verified','independent_bootstrap_prerequisites_complete','readiness_evidence_current','identity_registration_commit_verified','identity_registration_content_verified','identity_registration_publication_verified','final_publication_checkpoint_persisted','selected_effective_credential_verified','installed_enforcement'],
};
const actions={'BOOT-01':'interpret_install','BOOT-02':'load_and_start','BOOT-03':'record_version_only','BOOT-04':'protect_private_root',
  'BOOT-05':'resolve_project_source_or_ask_once','BOOT-06':'discover_source_access','BOOT-07':'prepare_or_reuse_credentials',
  'BOOT-08':'discover_create_or_request_operations','BOOT-09':'verify_operations_access','BOOT-10':'complete_administrative_installation','BOOT-11':'register_identity_and_persist_local_readiness'};
const effectOwners={'BOOT-08':'organization','BOOT-11':'organization'};
const operationsAccessRecovery={
  source_contract:'OOP-repository-bootstrap',
  trigger:'failed_operations_discovery_or_access_path',
  required_before:['block_dependent_action','request_human_action'],
  resume:'reconcile_partial_effects_and_reverify_affected_step',
  offline:'eligible_scoped_work_only',
};
// Step-specific reviewed boundaries; the complete source row remains authoritative.
const stepDetails={
  'BOOT-10':{binding_plan:{manifest_ref:'bootstrap.md#enforcement-installation',precondition:'complete_initial_inventory_and_frozen_package',
    layout_readback:{shared:'bootstrap.md#installation-contract',owned:['runtime_directory','runtime_configuration','runtime_adapter','sessions_directory','runtime_identity','native_invocation']},
    mandatory_context:['bootstrap.md#installation-rules'],
    context_receipt:{scope:'session_request',checkpoint:'reference_only',fields:['session','workspace','installation_uid','source_binding','mapping_revision','sections'],content_identity:'published_metadata_only_no_consumer_rehash',assurance:'loaded_context_not_comprehension'},
    adapter_development:{rule:'bootstrap.md#r20',
      entry_precondition:'mandatory_OOP_entry_and_minimum_ownership_path_checks',
      sequence:['copy-template','dist-context','controller-read','template-comments-read','official-documentation-read','implementation','installation'],
      preparation:'first_six_stages_in_adapter_preparation.workflow_before_freeze',
      preparation_contract:{plan_field:'adapter_preparation',fields:['source','workflow','obligations'],
        workflow:{inputs:{controller:['reference','identity'],template:['reference','identity'],example:['reference','identity'],working_copy:'absolute_inert_owned_candidate_path',context:'nonempty_array_of_reference_identity',documentation:'current_official_sources'},
          required_example:{stage:'template-comments-read',reference:adapterExample.path,identity:adapterExample.content_identity,resolution:adapterExample.resolution},
          candidate_identity:'configurationIdentity(adapter_preparation.source)',
          stages:'six_ordered_objects_with_step_reference_assurance'},
        assurance:['runtime_declaration','native_observation'],
        observation_fields:['adapter_preparation_inputs','adapter_preparation_verified','adapter_preparation_observations','preparation_working_copy'],
        working_copy_observation:{fields:['locator','owned','inert','safe_active_preserved','safe_active_entry'],binding:'exact inputs.working_copy, resolved owned path; distinct from the observed safe_active_entry, or explicit null when no safe active entry exists'},
        native_observations:'when_claimed_match_step_and_reference_in_independent_current_observations',
        component_identities:'sha256_local_component_bindings_not_release_certification'},
      working_copy:'inert_owned_copy_never_registered_or_executed_incomplete',
      active_location:'immediate_child_of_runtime_installation_root',
      canonical_entry:'oop-runtime-adapter.js',
      submission_modes:contextInterface.adapter.modes,
      invocation_direction:'native_event_to_official_controller_with_runtime_root_enforcement_to_declarative_decode_and_native_context',
      evidence:'declared_sequence_distinct_from_native_observations_not_reading_or_comprehension_proof',
      completion:'installation_only_from_actual_administrative_outcomes',
      invalidation:'changed_inputs_invalidate_dependent_preparation_preserve_safe_active_code'},
    pre_materialization_checklist:[
      {id:'ADAPTER-CHECK-LOCATION',rule:'bootstrap.md#r02',checkpoint_field:'runtime_adapter_entrypoint'},
      {id:'ADAPTER-CHECK-LANGUAGE',rule:'bootstrap.md#r20',checkpoint_field:'javascript_interpreter'},
      {id:'ADAPTER-CHECK-NAME',rule:'bootstrap.md#r24',checkpoint_field:'runtime_adapter_entrypoint'},
      {id:'ADAPTER-CHECK-SINGLE',rule:'bootstrap.md#r20',checkpoint_field:'validation_result'},
      {id:'ADAPTER-CHECK-FAILURE',rule:'bootstrap.md#r20',checkpoint_field:'validation_result'}
    ].map(c=>({...c,validated_by:'documented_native_configuration_review'})),
    validation:{method:'documented_native_configuration_review',result_field:'validation_result',before:'any_native_registration',guard:'owned_current_configuration_has_only_nonblocking_context_mechanisms',recheck:'inside_conditional_registration_boundary'},
    sequence:['reuse_bounded_inventory','complete_ordered_adapter_development_preparation','load_required_session_context_and_record_receipt','resolve_pre_materialization_checklist','freeze_complete_materialized_initial_package','validate_exact_configuration_plan','install_or_reuse_every_eligible_mechanism','obtain_direct_administrative_acknowledgments','resolve_required_native_consents_and_restart','persist_scoped_checkpoint'],
    coverage_reassessment:false,active_control_tests:0,on_changed_dependencies:'reconcile_real_dependency_only_without_installation_chat_logic_rewrite'}},
  'BOOT-04':{layout:{common_configuration:'.priv/common/configuration.json',credentials:'.priv/common/credentials/',runtime_root:'.priv/runtime-<runtime_name>/',runtime_configuration:'configuration.json',adapter:'oop-runtime-adapter.js',sessions:'sessions/',verify:'Read back both configuration files, the runtime identity and the exact native invocation before readiness.'}},
  'BOOT-05':{fact_basis:{project_source_resolved:{any_of:['source_reference_from_priv','source_reference_user_provided_persisted'],
      never:['autonomous_discovery','ambient_remote_inference','local_checkout_inference','proposed_candidate']}},
    human_question:{ask:'once',interaction_policy:'bootstrap.md#human-input',answers:['source_or_product_repository_address','not_applicable'],resume_condition:'answer_received_and_reference_persisted'},
    branch_overrides:{absent:'Ask the user once; never discover, infer or propose a candidate.',
      unknown:'Do not discover or infer; ask the user once.'}},
  'BOOT-08':{access_recovery:operationsAccessRecovery,human_request:{consolidated:true,max_requests:1,interaction_policy:'bootstrap.md#human-input',
      contents:['operations_creation_or_access_grant','authentication_public_key_and_fingerprint_from_common_private_file',
        'signing_public_key_and_fingerprint_from_common_private_file_when_signature_acceptance_requires_registration','discovered_provider_steps'],
      never:['private_key','token','secret','replacement_repository'],confirmation_is_evidence:false,
      resume_condition:'rediscovery_and_BOOT-09_verification_observed'}},
  'BOOT-09':{access_recovery:operationsAccessRecovery,portability:{procedure:'operations/operations-portability.json',source_requirements:['OPS-P01','OPS-P02','OPS-P03','OPS-P04'],verification:'actual_scoped_reads_and_authorized_preparation',reconciliation_owner:'organization',synthetic_consumer_trials:false}},
};
const bootstrapRows = source.split('\n').filter(x=>/^\| \*\*BOOT-\d+\*\*/.test(x)).map(x=>x.match(/^\| \*\*(BOOT-\d+)\*\*/)[1]);
if (JSON.stringify(bootstrapRows)!==JSON.stringify(bootIds))
  throw new Error('Incomplete canonical BOOT sequence');
const bootstrapSteps=bootIds.map((id,index)=>{
  const {branch_overrides,...details}=stepDetails[id]??{};
  return {id,actor:'active_runtime',
    effect_owner:effectOwners[id]??'runtime',action:actions[id],depends_on:dependsOn(bootIds,id,index),
    source_contract:'OOP-full-install',source_row:index+1,guard:{all:stepFacts[id].map(fact=>({fact}))},
    guard_scope:'$clause+core',
    ...details,
    observation:{required_fields_ref:'bootstrap.md#installation-contract',never_sufficient:id==='BOOT-10'?['model_assertion','plan_only','historical_status_only']:['user_confirmation','model_assertion','command_exit_zero']},
    branches:{existing:'Reuse current scoped evidence.',absent:'Provision only if absent, needed, authorized.',
      unavailable:'Authorized alternatives; retain exact gap.',unknown:'Resolve facts; block dependent effects.',
      ...branch_overrides},
    wait:'Keep dependency, observable resume, partial effects, safe work.',
    failure:'Keep checkpoint/partial effects; authorized repair only.',
    resume:'Reconcile actual effects; retry authorized remainder only.',
    continuation_ref:'#continuation',restart_ref:'#restart',
    communication:'User language: purpose, result, required human action.',
  };
});
const bootstrapData={
  format:1,id:'full-install',source_contracts:['OOP-full-install','OOP-bootstrap-system','OOP-bootstrap-communication','OOP-bootstrap-attestation'],
  observation_fields:evidenceFields,
  installation_contract:1,metadata:['installation_chat_id','installation_completed_at'],
  states:['installation_verified','installed','pending','attempted','observed','applied_pending_verification','verified','recovering','waiting_human','waiting_external','unsupported'],
  phase_distinctions:'Eligibility is not authority or execution. Applied/verified and runtime/organization ownership remain distinct.',
  continuation:'Aim to complete within the official CTA turn. Use verified ISUIR for genuinely missing user input. If unavailable, apply the Human input procedure and close the turn after presenting the question. An independent external prerequisite may use a supported host continuation. Verify authenticated applicable answer/result and invalidated prerequisites on a real host continuation event. Keep unresolved work pending across continuation and complete safe independent work. If completion in the current turn is unavailable, give an English portable reentry prompt with actual nonsecret values: Resume OOP bootstrap for <project> from <checkpoint>. Recheck <pending action or dependency> and continue the remaining authorized steps. Inspect actual effects before repeating non-idempotent work.',
  restart:'Only for a verified actual restart dependency: persist current project/runtime/OOP checkpoint, expected state, partial effects, remaining steps and verification; explain supported restart/reentry steps. Reconcile effects and revalidate invalidated controls after observable reentry; never invent commands.',
  steps:bootstrapSteps,
  transitions:[
    {from:'verified',to:'installation_verified',requires:['verified:BOOT-10','installed_enforcement']},
    {from:'verified',to:'installed',requires:['verified:BOOT-11','independent_bootstrap_prerequisites_complete','scoped_readiness_evidence_persisted','identity_registration_commit_verified','identity_registration_content_verified','identity_registration_publication_verified','final_publication_checkpoint_persisted','selected_effective_credential_verified','installed_enforcement']},
    {from:'pending',to:'attempted',requires:['current_authority','preconditions_satisfied','context_available']},
    {from:'attempted',to:'observed',requires:['actual_observation']},
    {from:'observed',to:'applied_pending_verification',requires:['actual_effect_observed']},
    {from:'applied_pending_verification',to:'verified',requires:['step_guard_true','all_applicable_source_criteria_passed']},
    {from:'observed',to:'recovering',requires:['failed_or_uncertain_result']},
    {from:'recovering',to:'pending',requires:['actual_state_reconciled','new_relevant_information','remaining_action_authorized']},
    {from:'pending',to:'waiting_human',requires:['proved_human_only_dependency','scoped_checkpoint_persisted']},
    {from:'waiting_human',to:'pending',requires:['actual_prerequisite_verified','resume_event_observed','checkpoint_reconciled','invalidated_prerequisites_revalidated']},
    {from:'pending',to:'waiting_external',requires:['proved_external_dependency','scoped_checkpoint_persisted']},
    {from:'waiting_external',to:'pending',requires:['actual_prerequisite_verified','resume_event_observed','checkpoint_reconciled','invalidated_prerequisites_revalidated']},
    {from:'pending',to:'unsupported',requires:['mandatory_capability_unavailable','authorized_recovery_exhausted']},
  ],
  installation:{status:'PENDING',terminal_status:'INSTALLED',effect_permission:'not_granted',
    action:'verify_local_installation_then_register_identity',active_control_tests:0,producer_tests:0,max_attempts:2,
    requires:['verified:BOOT-10','installed_enforcement'],
    enforcement_complete_after:'BOOT-10',installation_complete_after:'BOOT-11',bootstrap_complete_after:'BOOT-11',publication:'mandatory_identity_registration_only',
    next:'Report actual readiness. Continue authorized independent work and follow host authority and verification for effects.',
    full_readiness_guard_ref:'#/bootstrap/steps/'+bootIds.indexOf('BOOT-11')+'/guard',
    statuses:['PENDING','INSTALLED','BLOCKED','UNSUPPORTED'],
    enforcement_assurance:'ADMINISTRATIVELY_INSTALLED',
    assurance_statuses:['PENDING','ADMINISTRATIVELY_INSTALLED'],
    assurance_basis:'C/U/R/E direct administrative results; empirical behavior unmeasured.',
    manual_setup:'Ask only for genuinely missing information, necessary action or authority under UX-04 and SYS-07. Consolidate related dependencies and apply the human_input policy.'},
  completion:'BOOT-10 verifies installation; BOOT-11 registers its machine and nested runtime identity and checkpoints remote commit/ref. Pending publication preserves installation; resume publication only. No native trials/release tests.',
};
bootstrapData.mandatory_context={source_contract:'OOP-available-context',scope:'generated_workspace_output_only',
  instruction:'Before dependent bootstrap work, acquire both complete mandatory texts through the installation-owned reconstructible context response for the selected eligible initial target. Obtain the owned controller rendering when its local prerequisites are ready, otherwise use an authorized equivalent local generation path. Initial target verification is not adoption. Preserve valid layers, repair only authorized owned state, read back and reverify; Never audit the OOP repository or release. Never read PROTOCOL.md.',
  outcomes:['present_and_integral','missing','incomplete_or_altered','source_or_version_unavailable','verification_unavailable'],
  fallback:'Use an authorized alternative context path; retain unavailable verification accurately and block only dependent work.'};
const {next:installationNext, manual_setup, ...installationChecks}=bootstrapData.installation;
const bootstrapChecks={
  format:1,id:bootstrapData.id,guide:'bootstrap.md',
  preflight:{...bootstrapPreflight,steps:bootstrapPreflight.steps.map(({instruction,...step})=>step)},
  workspace_tools:workspaceToolProfile,
  observation_fields:bootstrapData.observation_fields, metadata:bootstrapData.metadata,
  states:bootstrapData.states,transitions:bootstrapData.transitions,installation:installationChecks,
  steps:bootstrapSteps.map(({id,effect_owner,action,depends_on,guard,fact_basis,layout,binding_plan,access_recovery,human_request,portability})=>({
    id,effect_owner,action,depends_on,guard,
    ...(fact_basis&&{fact_basis}),...(layout&&{layout:Object.fromEntries(Object.entries(layout).filter(([key])=>key!=='verify'))}),
    ...(binding_plan&&{binding_plan}),...(access_recovery&&{access_recovery}),...(human_request&&{human_request}),...(portability&&{portability})
  }))
};
save('dist/operations/operations-portability.json',{...operationsPortability(),source_binding:sourceBinding});
const controllerSource=readFileSync(new URL('./context-controller.cjs',import.meta.url),'utf8').replace(/\r\n/g,'\n');
const deliveryClauses=source.split('\n').filter(line=>line.startsWith('R28-10 — '));
if(deliveryClauses.length!==1)throw Error('Canonical context delivery policy unavailable');
const mandatoryTexts=renderMandatoryProcedures(sourceBinding.source_identity);
const {encode:encodeContextPart}=contextAcquisition();
const deliveryPolicy={source_binding:sourceBinding,clause:'R28-10',content_identity:hash(deliveryClauses[0]),text:deliveryClauses[0],
  mandatory_oop:{component:'oop',content_identity:hash(encodeContextPart(mandatoryTexts.oop))},
  mandatory_knowledge:{component:'knowledge',content_identity:hash(encodeContextPart(mandatoryTexts.profiles))},
  native_pointer:{content_identity:hash(runtimeOperationalRules()+'\n'),
    acquisition_preamble:'Before dependent work, read the complete current edition using the adopted controller with command contract and input {"event":"contract"}.',
    verify:'Resolve the actual discovered pointer under scoped authority. Verify the complete source-bound edition in the effective configuration; preserve unrelated text, treat absence as verified only after discovery, and disclose capacity or precedence gaps.'},
  acquisition:{locator:'current owned turn file',command:'acquire',input:{required:['event','chat','request','revision','target','offset'],optional:['limit','historical','component']},receipt:'bootstrap.md#enforcement-installation'}};
const adapterTemplate=readFileSync(new URL('./templates/oop-request-adapter.js',import.meta.url),'utf8').replace(/\r\n/g,'\n')
  .replaceAll('@@SOURCE_IDENTITY@@',sourceBinding.source_identity)
  .replace('@@MANDATORY_EDITION@@',()=>JSON.stringify(mandatoryTexts.oop))
  .replace('@@ADAPTER_ROUTE_GUIDE@@',()=>JSON.stringify(contextInterface.adapter.authoring))
  .replace('@@ADAPTER_EXAMPLE@@',()=>JSON.stringify(adapterExample));
const reviewedContextFiles={handoff_package:'handoff-package.cjs',brief_plan:'brief-plan.mjs',brief_renderer:'brief-render.cjs',brief_preamble:'brief-preamble.cjs',checkout_backend:'checkout-backend.cjs',presentation_policy:'presentation-policy.cjs',bootstrap_document:'bootstrap-document.mjs',operations_portability:'operations-portability.mjs',runtime_paths:'runtime-paths.cjs',context_controller:'context-controller.cjs',context_contract:'context-contract.mjs',
  context_adapter:'templates/oop-request-adapter.js',publication_predicate:'installation-contract.cjs',shared_instructions:'runtime-instructions.cjs',context_runtime:'context-runtime.cjs',context_acquisition:'context-acquisition.cjs',knowledge_workflow:'knowledge-workflow.cjs',runtime_guidance:'runtime-guidance.cjs',knowledge_records:'knowledge-records.cjs'};
for (const [field,file] of Object.entries(reviewedContextFiles)) {
  if (review[field]!==hash(readFileSync(new URL('./'+file,import.meta.url),'utf8').replace(/\r\n/g,'\n'))) throw Error('Unreviewed context implementation: '+file);
}
const knowledgeContract=save('dist/operations/knowledge-contract.json',{...knowledgeWorkflow().contract(),source_binding:sourceBinding,source_contracts:['OOP-knowledge-profiles']});
const briefPlan=briefArtifacts({document,contracts,sourceBinding,hash,preamble:Object.fromEntries(
  ['brief_entry','user_messages','brief_interaction','brief_continuity','brief_operations','brief_alignment','brief_safeguards','assertions']
    .map(key=>[key,runtimeOperationalRules(key)]))});
plan.push(...briefPlan);
const controllerConfig={source_binding:sourceBinding,brief_index:hash(briefPlan[0].content),knowledge_contract:knowledgeContract,
  facets:Object.keys(routingData.facets).filter(facet=>!routingData.facets[facet].some(id=>id==='bootstrap'||id==='producer')).sort(),
  adapter_template:adapterTemplate,delivery_policy:deliveryPolicy,workspace_tools:{
    receipt:workspaceToolProfile.receipt.file,
    receipt_format:workspaceToolProfile.receipt.record_format,
    tools:Object.fromEntries(Object.entries(workspaceToolProfile.tools).map(([id,tool])=>[id,tool.target_version])),
  },
  contract_ids:contracts.filter(({span})=>!['bootstrap','producer'].includes(span.module)).map(({contract})=>contract.id)};
plan.push({path:'dist/oop-controller.js',content:'// Generated from the reviewed OOP context implementation.\n'+
  controllerSource.replace("const {handoffPackage}=require('./handoff-package.cjs');",()=>handoffPackage.toString()).replace("const {parseContract}=require('./bootstrap-contracts.cjs');",()=>parseContract.toString()).replace("const {renderPreamble}=require('./brief-preamble.cjs');",()=>renderPreamble.toString()).replace("const {assessPublication}=require('./installation-contract.cjs');",()=>assessPublication.toString()).replace("const {presentationPolicy}=require('./presentation-policy.cjs');",()=>presentationPolicy.toString()).replace("const {checkoutBackend}=require('./checkout-backend.cjs');",()=>checkoutBackend.toString()).replace("const {runtimePaths}=require('./runtime-paths.cjs');",()=>validRuntimeName.toString()+"\n"+runtimePaths.toString()).replace("const { workspaceConfiguration, composeRuntimeInstructions, runtimeOperationalRules, renderMandatoryProcedures, verifyMandatoryView } = require('./runtime-instructions.cjs');",()=>runtimeOperationalRules.toString()+'\n'+'runtimeOperationalRules.texts=Object.freeze('+JSON.stringify(runtimeOperationalRules.texts)+');\n'+renderMandatoryProcedures.toString()+'\n'+verifyMandatoryView.toString()+'\n'+expandInstructionRecords.toString()+'\n'+workspaceConfiguration.toString()+'\n'+composeRuntimeInstructions.toString()).replace("const {contextRuntime}=require('./context-runtime.cjs');",()=>[sessionProvenance,contextRuntime].map(factory=>factory.toString()).join("\n")).replace("const {contextAcquisition}=require('./context-acquisition.cjs');",()=>contextAcquisition.toString()).replace("const {runtimeGuidance}=require('./runtime-guidance.cjs');",()=>runtimeGuidance.toString()).replace("const {knowledgeRecords}=require('./knowledge-records.cjs');",()=>knowledgeWorkflow.toString()+'\n'+knowledgeRecords.toString())+
  '\nconst distribution = typeof __dirname === "string" ? __dirname : path.dirname(path.resolve(process.argv[1]));\n'+
  'const controller = makeController({...'+JSON.stringify(controllerConfig)+', distribution});\n'+
  'if (typeof module !== "undefined") module.exports = Object.assign(controller,{runCLI});\n'+
  'if (typeof require === "undefined" || require.main === module) runCLI(controller);\n'});
const knowledgeNewline=String.fromCharCode(10);
plan.push({path:'dist/operations/oop-knowledge.js',content:['// Generated from the reviewed OOP knowledge validator.',"'use strict';",knowledgeWorkflow.toString(),knowledgeRecords.toString(),runKnowledgeCLI.toString(),
  'if (typeof module !== "undefined") module.exports = {knowledgeRecords,runKnowledgeCLI};',
  'if (typeof require === "undefined" || require.main === module) { const result = runKnowledgeCLI(process.argv.slice(2)); process.stdout.write(result.stdout); process.exitCode = result.exitCode; }',''].join(knowledgeNewline)});
// Derived, technology-specific mapping of the canonical repository-scoped operations binding (SEC-02, BOOT-09).
save('dist/operations/operations-binding.json',{format:1,source_contracts:['OOP-scoped-credentials','OOP-full-install'],
  purpose:'Map the abstract operations binding entries to repository-scoped configuration of one version control system. Canonical rules stay technology-neutral; this profile is derived guidance, not authority.',
  scope:'Only the configuration owned by the local operations checkout. Never personal, global or system configuration, and never another repository.',
  entries:['transport_authentication','author_name','author_email','signing_format','signing_credential','signing_required','expected_remote'],
  procedure:['Acquire operations inside the controlled execution envelope with the selected common-private credential.',
    'Write every applicable entry of the profile into the checkout configuration, using absolute credential file locators inside the common private area and the identity registered at bootstrap.',
    'Read every entry back and compare it with the recorded binding; verify the effective principal and, when required, signature acceptance through an ordinary invocation without the envelope.',
    'Record the verified entries as registration operations_binding {profile, entries:[{entry, key, value}]} so the controller can report drift at session opening.'],
  profile:{field:'registration operations_binding.profile',rule:'The lowercase command name of the version control system whose repository-scoped configuration the controller binding check can read. Derive every key and value from the official documentation of the actual system and keep the mapping in owned technical state; examples.md shows one conditional mapping.'},
  unknown:'An unsupported version control system has no profile: record the limitation and keep the per-invocation envelope; the controller reports operations_binding unavailable.'});
const installManifest=buildManifest(sourceBinding,['OOP-enforcement-autonomy','OOP-transitions-routing','OOP-runtime-adoption','OOP-capability-lifecycle','OOP-free-first','OOP-full-install','OOP-bootstrap-system','OOP-delegate-governance'].map(id=>{
  const c=contracts.find(c=>c.contract.id===id);return {id,artifact:'bootstrap.md#'+id.toLowerCase(),source:c.contract.source};
}));
if(review.enforcement.installation_identity!==hash(readInstallFile(new URL('./enforcement-install.cjs',import.meta.url),'utf8').replace(/\r\n/g,'\n')) ||
  review.enforcement.planner_identity!==hash(readInstallFile(new URL('./install-plan.cjs',import.meta.url),'utf8').replace(/\r\n/g,'\n')))throw Error('Stale reviewed installation implementation');
const installErrors=validateProfile(installManifest,JSON.parse(readFileSync(new URL('./schemas/enforcement-install.schema.json',import.meta.url),'utf8')));
if(installErrors.length || !validateManifest(installManifest,sourceBinding))throw Error('Invalid complete installation manifest: '+installErrors.join(', '));
const deliveryManifest=contextManifest(sourceBinding,installManifest.source_contracts);
const enforcementInstallation={...deliveryManifest,enforcement_entries:contextInterface.enforcement_entries,
  runtime_adapter:{...deliveryManifest.runtime_adapter,authoring_example:adapterExample,
    authoring:contextInterface.adapter.authoring,required_example:contextInterface.adapter.required_example,
    registration_contract:contextInterface.registration},
  delivery_policy:deliveryPolicy,session_store:contextInterface.session_store,
  setup_commands:{invocation:contextInterface.adapter.arguments,contract:{event:'contract'},diagnose:{event:'diagnose'}},
  dispatch:'Configure one supported root-first entry per native event.'};
const installationContract={format:1,source_binding:sourceBinding,bootstrap:bootstrapChecks,source_contracts:['OOP-private-boundary','OOP-ticket-lifecycle','OOP-capability-lifecycle','OOP-organizational-change'],identity_schema:JSON.parse(readFileSync(new URL('./schemas/installation-identity.schema.json',import.meta.url),'utf8')),mutation:{field:'organizational_mutation',required_for:['ticket_mutation','identity_registry_mutation'],input:['proposal','observation'],prior_state:'Privileged current canonical revision, same-ticket snapshots and selected lineage; backend conditional write and readback remain mandatory.',authoring:'previous/reconstruct are separate from nonmutating validateMutation; publishMutation revalidates in a conditional backend boundary.',identity:'Version-1 machine record with public identity, owner/kind and nested runtimes; local checkpoints retain technical state.'},configuration:{runtime_adapter:'one official framework entry with an owned oop-runtime-adapter.js per runtime/workspace/host',maintenance:'Typed runtime_adapter_maintenance and current independently observed local declaration; exact adapter/state/candidate effects only, no version control/network; CAS exit after administrative reconciliation',documentation:'official installed-version/actual-host evidence',minimum:'narrow scope, necessary base and host declarations, one sufficient source; preserve unrelated content',assurance:'administrative only, never synthetic dispatch certification'},limits:['supplied privileged observations are not authenticated by predicates','installation records retain their own subject and scope']};
const interfaces={
  installation_contract:{artifact:'bootstrap.md#installation-contract',format:1,mutation_field:'organizational_mutation',validation:'official controller and independently authenticated backend adapter'},
  installation_binding:{artifact:'bootstrap.md#enforcement-installation',format:1,installation_contract:1,
    inventory:'documented_nonblocking_context_delivery',receipt_history:'owned_actual_administrative_observations',bootstrap_guard:'installed_enforcement'},
  enforcement:{...contextInterface,delivery_policy:deliveryPolicy},
  format:1,delivery:'Abstract interoperable contract; native/local interfaces suffice. No mandatory interpreter product, integration protocol, policy engine or hosted service.',
  request:{fields:['id','workspace','runtime','intent','target','purpose','effect_class','permitted_scope','authority_ref','expected_prior_state','dependencies','verification_criteria']},
  result:{fields:['request_id','attempt','observations','actual_effects','verification','evidence_refs','failure','blockers','next_action'],
    distinctions:['not_attempted','attempted','observed','applied_pending_verification','verified','failed','unknown']},
  evidence:{fields:evidenceFields,authority:'A supplied fact requires independent attributable scope-bound evidence; shape or a true boolean is not proof.'},
  capabilities:['repository.discover','repository.read','repository.create','repository.configure','repository.write','repository.permission.inspect','secret.storage','context.retrieve','context.assemble','checkpoint.persist','control.probe'],
  checkpoints:{ownership:['shared_project_references','runtime_owned_adoption_integration','canonical_organization'],
    cardinality:'One authoritative logical current adoption checkpoint per initialized workspace/persistent-runtime key; zero before initialization, no competing current authority.',
    discovery:'Resolve authorized topology mapping before adoption discovery or creation; unknown ownership blocks dependent scope, never creates a session-derived fallback.',
    session_scope:['session','request_scope','action_scope','context_retention'],
    fields:['project_identity','runtime_identity_when_owned','checkpoint_ref','checkpoint_revision','mapping_revision','intent','attempt','observations','completed_remaining','dependencies','verification','next_action'],
    write:'Use applicable expected-revision/concurrency and atomic persistence; atomic rename alone does not prevent lost updates.',
    reuse:'Require exact relevant dependencies and current ownership/freshness; workspace switch invalidates active project state.'},
  prohibitions:['raw_secret_values','ambient_foreign_authority','invented_observations','schema_as_truth','release_validation_during_consumer_lifecycle'],
};
plan.push({path:'dist/operations/oop-ticket.js',content:["'use strict';",ticketRules.toString(),runTicketCLI.toString(),"if(typeof module!=='undefined')module.exports={ticketRules,runTicketCLI};","if(typeof require==='undefined'||require.main===module)runTicketCLI();"].join('\n')+'\n'});
const opening = preflightContract.semantic_clause.match(/\*\*ENTRY-INSTRUCTION:\*\*\n\n([\s\S]+?)\n\n\| Stage /);
if (!opening || (preflightContract.semantic_clause.match(/\*\*ENTRY-INSTRUCTION:\*\*/g)??[]).length!==1)
  throw new Error('Missing or duplicate canonical opening language instruction');
const releaseBinding={format:1,release:release.version,status:'prepared_distribution',source_binding:sourceBinding,
  source_snapshot:{repository:release.repository,ref:release.ref,path:'PROTOCOL.md'}};
const bootstrapGuide=renderBootstrap({preflight:bootstrapPreflight,procedure:bootstrapData,language:opening[1].trim(),
  userCommunication:runtimeOperationalRules('user_messages'),humanInput:runtimeOperationalRules('brief_interaction'),
  toolProfile:workspaceToolProfile,releaseBinding,installationContract,enforcementInstallation,installationClauses:bootstrapInstallationClauses(contracts.map(({contract})=>contract)),contracts:bootstrapData.source_contracts.map(id=>{
    const clause=contracts.find(entry=>entry.contract.id===id)?.contract;
    if(!clause)throw Error('Missing bootstrap guide source: '+id);
    return clause;
  })});
plan.push({path:'dist/bootstrap.md',content:bootstrapGuide});
save('tools/evidence/release-traceability.json',{
  source_identity:hash(source),source_binding:sourceBinding,source_normalization:'CRLF to LF; explanatory overview and role section headings excluded, document title retained; allocation lines refer to extracted source, contract locators to document lines',review_ref:'tools/release-review.json',
  preservation:'reviewed_current_source; '+contracts.length+' complete clauses allocated exactly once and preserved verbatim',coverage_complete:true,
  clauses:contracts.map(({span,contract})=>({...span,content_identity:contract.source.content_identity,artifact:referencePath('modules/'+span.module+'.json'),contract:contract.id})),
  fixture_root:referenceRoot,modules:indexModules,
  classification:'reviewed_current_source',enforcement:{interface:contextInterface.interface,implementation_identity:review.context_controller,
    contract_identity:review.context_contract,template_identity:review.context_adapter,shared_instructions_identity:review.shared_instructions,
    context_runtime_identity:review.context_runtime},
  professional_knowledge:{
    readiness:{clauses:['OOP-knowledge-procedure','OOP-governance-gradient','OOP-request-discovery','OOP-ticket-lifecycle'],checks:['REL-KP-001','REL-KP-002']},
    coverage:{clauses:['OOP-knowledge-procedure','OOP-knowledge-profiles'],contract:'dist/operations/knowledge-contract.json',
      validators:['dist/operations/oop-knowledge.js','dist/oop-controller.js'],checks:['REL-WORK-030','REL-WORK-039']},
    coherent_evolution:{clauses:['OOP-knowledge-procedure','OOP-impact-propagation','OOP-effect-verification'],checks:['REL-WORK-035','REL-WORK-038']},
    progressive_transparency:{clauses:['OOP-knowledge-procedure','OOP-enforcement-autonomy','OOP-english-presentation'],checks:['REL-KP-005','REL-ACQ-060']},
    delivery:{clauses:['OOP-knowledge-procedure','OOP-universal-kernel','OOP-knowledge-profiles'],
      interface:'dist/bootstrap.md#enforcement-installation',adapter:'dist/templates/oop-runtime-adapter.js',
      checks:['REL-ACQ-001','REL-ACQ-060','REL-ACQ-007','REL-ACQ-030']},
    continuity:{clauses:['OOP-knowledge-profiles','OOP-runtime-adoption'],checks:['REL-WORK-012','REL-WORK-029','REL-ACQ-030']},
    assurance:'Source allocation, deterministic contracts and isolated producer observations. Review scope and actual runtime evidence separately.'
  },
});
save('dist/runtime-configuration.schema.json',JSON.parse(readFileSync(new URL('./schemas/runtime-configuration.schema.json',import.meta.url),'utf8')));
const templatePaths=['templates/oop-runtime-adapter.js','templates/runtime-configuration.json'];
for(const path of templatePaths)plan.push({path:'dist/'+path,content:path===templatePaths[0]?adapterTemplate:readFileSync(new URL('./'+path,import.meta.url),'utf8').replace(/\r\n/g,'\n').replaceAll('@@SOURCE_IDENTITY@@',sourceBinding.source_identity)});
const expected = [ 'dist/runtime-configuration.schema.json', 'dist/bootstrap.md', 'dist/operations/operations-binding.json', 'dist/operations/operations-portability.json',
  'dist/operations/oop-ticket.js', 'dist/oop-controller.js', adapterExamplePath,'dist/operations/oop-knowledge.js','dist/operations/knowledge-contract.json', 'tools/evidence/release-traceability.json', ...templatePaths.map(p=>'dist/'+p), ...briefPlan.map(artifact=>artifact.path),
];
if(referenceOnly){
  const engineConfig=enforcementConfig({sourceBinding,routing:routingData,contracts,bootstrap:bootstrapData,index:runtimeIndex});
  const referenceInterfaces={...interfaces,enforcement:{...interfaceDescription,schemas:wireSchemas,coordination_schemas:coordinationSchemas,
    administrative_commands:{'validate-configuration':{schemas:configurationSchemas}},
    runtime_coordination_commands:Object.fromEntries(coordinationCommands.map(command=>[command,{schemas:'#coordination_schemas'}])),
    runtime_message:{field:'payload.runtime_message',language:'English operational text',status_line_bytes:statusLineBudgetBytes},
    state_writes:'confined producer fixture state',
    commands:engineConfig.commands,activation_defaults:activationDefaults,activation_vocabulary:activationVocabulary}};
  const fixturePlan=referencePlan;
  fixturePlan.push(
    {path:referencePath('index.json'),content:JSON.stringify(referenceIndex)+'\n'},
    {path:referencePath('oop-reference.js'),content:generateEnforcement(engineConfig,review.enforcement)},
    {path:referencePath('enforcement-install.json'),content:JSON.stringify(installManifest)+'\n'},
    {path:referencePath('interfaces.json'),content:JSON.stringify(referenceInterfaces)+'\n'},
    {path:referencePath('request-interface.json'),content:JSON.stringify(interfaces)+'\n'},
    {path:referencePath('templates/oop-reference-adapter.js'),content:readFileSync(new URL('./templates/oop-reference-adapter.js',import.meta.url),'utf8').replace(/\r\n/g,'\n').replaceAll('@@SOURCE_IDENTITY@@',sourceBinding.source_identity)},
  );
  writeEvidence(root,fixturePlan);
  process.exit(0);
}
const removed = applyArtifacts(root, plan, expected);
process.stdout.write(`Removed ${removed.length} obsolete generated artifacts${removed.length ? ': '+removed.join(', ') : ''}.\n`);
process.stdout.write(`Generated ${modules.length} modules, ${contracts.length} lossless contracts and ${bootIds.length} BOOT steps (${bootIds.join(', ')}); ${sourceBinding.kind}; producer acceptance still required.\n`);
