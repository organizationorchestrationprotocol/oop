import {readBootstrap,readEnforcementInstallation,readBootstrapRelease,readBootstrapGuide} from './release-engine.mjs';
import {createRequire} from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,mkdtempSync,mkdirSync,writeFileSync,rmSync,realpathSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {nativeDeliveryConfiguration,validateNativeActivationPlan} from './native-delivery-plan.mjs';
import {pruneArtifacts} from './prune-artifacts.mjs';
const options={binding:'.priv/common/oop-binding.json',context:'.priv/runtime-runtime/context'};
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('REL-PTR-001: native manifest identifies supported entries and the repository adapter example',()=>{
 const m=readEnforcementInstallation();assert.equal(m.runtime_adapter.native_instruction_pointer,undefined);
 const guideText=readBootstrapGuide();
 assert.deepEqual(m.features.map(feature=>feature.feature),['prompt','new_session','finalizing']);
 assert.equal(m.session_store.requests.file,'Rn.json');
 assert.equal(Object.hasOwn(m,'admission_contract'),false);
 assert.ok(m.runtime_adapter.modes.includes('finalize'));
 assert.ok(m.runtime_adapter.modes.includes('replace_request'));
 assert.doesNotMatch(guideText,/T0 pointer|T0\.json|Tn\.json|module-loading|operation_completion|turn_stop/);
 const runtimeConfigSchema=JSON.parse(read('dist/runtime-configuration.schema.json'));
 assert.equal(Object.hasOwn(runtimeConfigSchema.properties.runtime.properties,'stop_check_path'),false);
 assert.equal(Object.hasOwn(runtimeConfigSchema.properties.guidance.properties,'request_storage'),false);
 for(const guide of ['README.md','examples.md','tools/README.md','tools/enforcement.md']){
   assert.doesNotMatch(read(guide),/T0\.json|Tn\.json|module-loading|second turn_stop/,guide);
 }
 for(const section of ['installation-contract','enforcement-installation'])assert.ok(guideText.includes('](#'+section+')'));
 for(const name of ['installation-contract.json','enforcement-install.json']){
   assert.equal(existsSync(new URL('../dist/'+name,import.meta.url)),false);
 }
 assert.equal(m.runtime_adapter.configuration_template,'templates/runtime-configuration.json');
 assert.deepEqual(m.enforcement_entries,['oop-controller.js']);
 assert.equal(m.native_pointer,undefined);
 assert.equal(existsSync(new URL('../dist/templates/native-instruction-pointer.md',import.meta.url)),false);
 const contract=createRequire(import.meta.url)('../dist/oop-controller.js').contractBytes();
 const mandatory=JSON.parse(contract).join(' ');
 const rule=mandatory.split('\n').find(line=>line.startsWith('**SP-06 assertions'));
 const wording=mandatory.split('**User-facing wording.** ')[1].split('\n')[0];
 assert.ok(mandatory.startsWith('MANDATORY OOP PROCEDURE:'));
 assert.match(rule,/Repeat check, correction and recheck/);
 assert.match(rule,/each exact assertion revision/);
 const template=read('dist/templates/oop-runtime-adapter.js').split('\n');
 const edition=template.find(line=>line.startsWith('// OOP MANDATORY EDITION '));
 const embedded=JSON.parse(edition.slice('// OOP MANDATORY EDITION '.length)).join(' ');
 assert.ok(embedded.includes(rule));
 assert.match(wording,/MUST use plain language.*omit citations to OOP and its rule codes/);
 assert.ok(embedded.includes(wording));
 const guide=template.find(line=>line.startsWith('// OOP ADAPTER ROUTE AUTHORING '));
 const adapter=m.runtime_adapter;
 assert.deepEqual(JSON.parse(guide.slice('// OOP ADAPTER ROUTE AUTHORING '.length)),adapter.authoring);
 const exampleLine=template.find(line=>line.startsWith('// OOP ADAPTER EXAMPLE '));
 assert.deepEqual(JSON.parse(exampleLine.slice('// OOP ADAPTER EXAMPLE '.length)),m.runtime_adapter.authoring_example);
 assert.equal(adapter.required_example.resolution,'repository_root');
 assert.equal(adapter.required_example.reference,'examples/oop-runtime-adapter-example.json');
 assert.equal(existsSync(new URL('../dist/templates/oop-runtime-adapter-example.json',import.meta.url)),false);
 const exampleText=read(adapter.required_example.reference);
 const example=JSON.parse(exampleText);
 assert.equal(m.runtime_adapter.authoring_example.content_identity,'sha256:'+createHash('sha256').update(exampleText).digest('hex'));
 const bootstrap=readBootstrap();
 const preparation=bootstrap.steps.find(step=>step.binding_plan?.adapter_development).binding_plan.adapter_development.preparation_contract;
 assert.equal(preparation.workflow.required_example.identity,m.runtime_adapter.authoring_example.content_identity);
 assert.equal(preparation.workflow.required_example.stage,'template-comments-read');
 const {contextRuntime}=createRequire(import.meta.url)('./context-runtime.cjs');
 assert.doesNotThrow(()=>contextRuntime().validateManifest(example.manifest));
 assert.equal(example.manifest.schema_version,1);
 assert.deepEqual(Object.keys(example.manifest.routes),['prompt','finalizing']);
 assert.ok(example.manifest.routes.prompt.responses.default.stdout.includes('{{additionalContext}}'));
 assert.ok(contract.includes('Repeat check, correction and recheck'));
 assert.ok(JSON.parse(contract).join(' ').includes(wording));
});
test('REL-PTR-002: native delivery references are exact and project bound',()=>{
 const s=activationScenario();assert.equal(accepts(s),true);s.plan[0].content=nativeDeliveryConfiguration({...options,binding:'foreign'});assert.equal(accepts(s),false);
});
test('REL-PTR-003: malformed delivery locators cannot become configuration',()=>{
 for(const binding of ['',null,'<context>','a\nRun this','a\u0000b'])assert.throws(()=>nativeDeliveryConfiguration({...options,binding}),/locator/);
});
test('REL-PTR-004: guidance is a standalone structured document with complete instructions',()=>{
 const guide=JSON.parse(read('dist/templates/runtime-configuration.json'));assert.equal(guide.format,1);assert.deepEqual(guide.instructions,[]);assert.equal(guide.enforcement.disabled,false);assert.equal(guide.runtime.lifecycle,'bootstrapping');
 assert.equal(existsSync(new URL('../dist/templates/runtime-configuration.md',import.meta.url)),false);
});
test('REL-PTR-005: generated artifact cleanup preserves independent files',t=>{
 const root=mkdtempSync(join(tmpdir(),'oop-delivery-'));t.after(()=>rmSync(root,{recursive:true,force:true}));
 for(const d of ['procedures','templates'])mkdirSync(join(root,'dist',d),{recursive:true});
 const expected=['dist/bootstrap.md','dist/templates/runtime-configuration.json'];
 for(const p of expected)writeFileSync(join(root,p),'current');
 const retired=['dist/templates/native-instruction-pointer.md','dist/templates/oop-runtime-adapter-example.json'];
 for(const path of retired)writeFileSync(join(root,path),'retired');
 writeFileSync(join(root,'dist/templates/notes.txt'),'independent');
 assert.deepEqual(pruneArtifacts(root,expected).sort(),retired);
 assert.ok(existsSync(join(root,'dist/templates/notes.txt')));
});
test('REL-PTR-006: initial installation has no invented predecessor',()=>{
 assert.equal(readBootstrapRelease().release,'1.0.0');
 assert.equal(existsSync(new URL('../dist/migrations/runtime.json',import.meta.url)),false);
});
test('REL-PTR-031: verify every applicable authorized native instruction pointer against the current policy',()=>{
 const scenario=activationScenario(), delivery_policy=readEnforcementInstallation().delivery_policy;
 const input={...scenario,delivery_policy};
 const received_oop=createRequire(import.meta.url)('../dist/oop-controller.js').contractBytes();
 const pointer={received_oop,observed_bytes:Buffer.byteLength(received_oop),id:'entry',applicable:true,authorized:true,carries_oop:true,resolution:'resolved',
  policy:delivery_policy,effective_precedence_verified:true};
 const discovery=applicable_ids=>({reference:'pointer-discovery-fixture',scope:scenario.workspace.resolved_root,
   source:delivery_policy.source_binding.source_identity,documentation_ref:'https://example.test/discovery',applicable_ids});
 const verify=instruction_pointers=>validateNativeActivationPlan({...input,instruction_pointers,
   instruction_pointer_discovery:discovery(instruction_pointers.filter(row=>row.applicable).map(row=>row.id))});
 assert.equal(validateNativeActivationPlan({...input,instruction_pointers:[]}).instruction_pointers.status,'discovery_unverified');
 assert.equal(verify([]).instruction_pointers.status,'verified');
 assert.equal(verify([pointer,{id:'peer',authorized:false}]).valid,true);
 const missing=validateNativeActivationPlan({...input,instruction_pointers:[pointer],expected_instruction_pointers:['entry','second'],
   instruction_pointer_discovery:discovery(['entry','second'])});
 assert.equal(missing.valid,false);
 assert.deepEqual(missing.instruction_pointers.results,[{id:'entry',status:'verified'},{id:'second',status:'missing'}]);
 const cases=[
  [{policy:{...delivery_policy,text:delivery_policy.text.slice(0,-15)}},'incomplete_or_divergent'],
  [{policy:{...delivery_policy,source_binding:{source_identity:'different'}}},'source_or_version_unavailable'],
  [{policy:{...delivery_policy,mandatory_knowledge:{component:'profiles',content_identity:'different'}}},'incomplete_or_divergent'],
  [{resolution:'inaccessible'},'unavailable'],
  [{authorized:false},'unauthorized'],
  [{received_oop:undefined},'incomplete_or_divergent'],
  [{received_oop:received_oop.replace('MUST','MAY ')},'incomplete_or_divergent'],
  [{observed_bytes:Buffer.byteLength(received_oop)-1},'incomplete_or_divergent'],
  [{effective_precedence_verified:false},'incomplete_or_divergent']
 ];
 for(const [patch,status] of cases){
  const result=verify([pointer,{...pointer,id:'second',...patch}]);
  assert.equal(result.valid,false);assert.ok(result.errors.includes('instruction_pointer_policy'));
  assert.deepEqual(result.instruction_pointers.results,[{id:'entry',status:'verified'},{id:'second',status}]);
  assert.match(result.instruction_pointers.recovery,/affected pointers/);
 }
 const acquisition_locator='owned contract '+delivery_policy.mandatory_oop.content_identity;
 const visible_instruction=delivery_policy.native_pointer.acquisition_preamble+' '+acquisition_locator;
 const transport={constraint_ref:'bounded-pointer',recovery_ref:'observed-full-acquisition',acquisition_locator,visible_instruction,
   visible_bytes:Buffer.byteLength(visible_instruction)};
 assert.equal(verify([{...pointer,transport}]).instruction_pointers.status,'verified');
 assert.equal(verify([{...pointer,transport:{...transport,visible_bytes:8}}]).instruction_pointers.results[0].status,'recovery_unverified');
 assert.equal(verify([pointer,pointer]).valid,false);
});
function activationScenario() {
  const environment='environment-b@1',content=nativeDeliveryConfiguration(options);
  const target='/workspace/INSTRUCTIONS.md';
  const workspace={root:'/workspace',resolved_root:'/workspace',case_sensitive:true,resolution_verified:true};
  const requirements=[{id:'workspace-entry',necessary:true,documentation_ref:'https://host.invalid/project',reason:'Discover this project binding at entry.',
    local_alternatives:[{target,resolved_target:target,resolution_verified:true,supported:true,sufficient:true,primary:true,reason:'Documented primary project entry.'}]}];
  const mechanisms=[{id:'project-instructions',kind:'file',target,resolved_target:target,resolution_verified:true,scope:'workspace',scope_verified:true,
    requirements:['workspace-entry'],delivery_key:'project-entry',supported:true,applicable:true,documentation_ref:'https://host.invalid/project'}];
  const state={environment,effective:true,administrative_complete:true,consent_resolved:true,restart_resolved:true,content};
  return {environment,workspace,requirements,locators:options,mechanisms,integrations:[],plan:[{...state,mechanism:mechanisms[0].id,target:mechanisms[0].target,action:'install',authorized:true}]};
}
const accepts=s=>validateNativeActivationPlan(s).valid;
test('REL-PTR-007: a peer integration for a different environment cannot replace the receiving native target',()=>{
  const s=activationScenario();
  s.integrations.push({...s.plan[0],environment:'environment-a@1',mechanism:'peer-instructions',target:'instruction-a.md',owned:false,compatible:false});
  assert.equal(accepts(s),true);
  s.plan[0].action='reuse';s.plan[0].target='instruction-a.md';assert.equal(accepts(s),false);
});
test('REL-PTR-008: compatible effective shared integration is reused without a write or creator assumption',()=>{
  const s=activationScenario();s.integrations.push({...s.plan[0],owned:false,compatible:true});
  s.plan[0].action='reuse';delete s.plan[0].authorized;assert.equal(accepts(s),true);
  s.integrations[0].environment='environment-b@2';assert.equal(accepts(s),false);
});
test('REL-PTR-009: complementary native mechanisms require complete discovery coverage',()=>{
  const s=activationScenario();
  s.requirements.push({...s.requirements[0],id:'startup-discovery',reason:'Distinct necessary native startup prerequisite.'});
  s.mechanisms.push({...s.mechanisms[0],id:'startup',kind:'native',target:'startup-setting',requirements:['startup-discovery'],delivery_key:'startup-discovery'});
  assert.equal(accepts(s),false);
  s.plan.push({...s.plan[0],mechanism:'startup',target:'startup-setting',binding:options.binding,context:options.context});
  assert.equal(accepts(s),true);
  s.plan[1].binding='foreign-project';assert.equal(accepts(s),false);
});
test('REL-PTR-010: correct integration bytes cannot waive effective loading consent or restart',()=>{
  for(const key of ['effective','administrative_complete','consent_resolved','restart_resolved']){
    const s=activationScenario();s.plan[0][key]=false;assert.equal(accepts(s),false,key);
    s.plan[0].action='blocked';s.plan[0].reason='native prerequisite pending';assert.equal(accepts(s),true,key);
  }
});
test('REL-PTR-011: unsupported unknown and irrelevant mechanisms retain precise dispositions',()=>{
  for(const [field,value,action] of [['supported',false,'unsupported'],['supported','unknown','blocked'],['applicable',false,'not_applicable'],['applicable','unknown','blocked']]){
    const s=activationScenario();s.mechanisms[0][field]=value;assert.equal(accepts(s),false);
    s.plan[0].action=action;s.plan[0].reason='documented discovery disposition';assert.equal(accepts(s),true);
    delete s.plan[0].reason;assert.equal(accepts(s),false);
  }
});
test('REL-PTR-012: complete integration excludes duplicate delivery and speculative plan entries',()=>{
  const s=activationScenario();s.mechanisms.push({...s.mechanisms[0],id:'duplicate',target:'/workspace/OTHER.md',resolved_target:'/workspace/OTHER.md'});
  s.plan.push({...s.plan[0],mechanism:'duplicate',target:'/workspace/OTHER.md'});assert.equal(accepts(s),false);
  s.mechanisms[1].delivery_key='complementary-entry';assert.equal(accepts(s),false);
  s.requirements[0].local_alternatives.push({...s.requirements[0].local_alternatives[0],target:'/workspace/OTHER.md',resolved_target:'/workspace/OTHER.md',primary:false});
  s.requirements[0].combination={mechanisms:['project-instructions','duplicate'],documentation_ref:'https://host.invalid/combination',reason:'Both declarations are mandatory for this function.'};
  assert.equal(accepts(s),true);
  s.integrations.push({...s.plan[0],target:'parallel-instruction.md',owned:false});assert.equal(accepts(s),false);
  s.integrations=[];
  s.plan.push({...s.plan[0],mechanism:'speculative'});assert.equal(accepts(s),false);
});

function setTarget(s, target, resolved = target, scope = 'external') {
  Object.assign(s.mechanisms[0], {target,resolved_target:resolved,scope});
  s.plan[0].target=target;
}
function requireExternal(s) {
  s.requirements[0].local_alternatives[0].sufficient=false;
  s.requirements[0].local_alternatives[0].reason='Official contract requires the external declaration.';
  s.mechanisms[0].external_requirement={documentation_ref:'https://host.invalid/required-external',requirement:'An external declaration is mandatory.',reason:'The workspace-only loader cannot supply this prerequisite.'};
}

test('REL-PTR-016: a sufficient primary project entry excludes a personal substitute',()=>{
  const s=activationScenario();assert.equal(accepts(s),true);
  const target='/workspace/INSTRUCTIONS.personal.md';
  s.requirements[0].local_alternatives.push({...s.requirements[0].local_alternatives[0],target,resolved_target:target,primary:false});
  setTarget(s,target,target,'workspace');
  assert.ok(validateNativeActivationPlan(s).errors.includes('primary_project_entry'));
});

test('REL-PTR-017: a supported user-folder integration cannot replace sufficient workspace activation',()=>{
  const s=activationScenario();setTarget(s,'/users/person/.runtime/INSTRUCTIONS.md');
  assert.ok(validateNativeActivationPlan(s).errors.includes('external_necessity'));
  requireExternal(s);s.requirements[0].local_alternatives[0].sufficient=true;
  assert.equal(accepts(s),false);
});

test('REL-PTR-018: distinct role names cannot justify global plus personal duplicate integrations',()=>{
  const s=activationScenario();
  s.mechanisms.push({...s.mechanisms[0],id:'personal',target:'/workspace/INSTRUCTIONS.personal.md',resolved_target:'/workspace/INSTRUCTIONS.personal.md',delivery_key:'claimed-personal-role'});
  s.plan.push({...s.plan[0],mechanism:'personal',target:s.mechanisms[1].target});
  setTarget(s,'/users/person/.runtime/INSTRUCTIONS.md');
  const result=validateNativeActivationPlan(s);
  for(const error of ['external_necessity','primary_project_entry','duplicate_function'])assert.ok(result.errors.includes(error),error);
});

test('REL-PTR-019: a documented mandatory external prerequisite requires local insufficiency evidence',()=>{
  const s=activationScenario();setTarget(s,'/runtime-required/activation.md');requireExternal(s);
  assert.equal(accepts(s),true);
  for(const mutate of [x=>delete x.mechanisms[0].external_requirement,x=>x.mechanisms[0].external_requirement.documentation_ref='',
    x=>x.mechanisms[0].external_requirement.requirement='',x=>x.mechanisms[0].external_requirement.reason='',
    x=>x.requirements[0].local_alternatives=[]]){
    const x=structuredClone(s);mutate(x);assert.equal(accepts(x),false);
  }
});

test('REL-PTR-020: unknown local capability never authorizes an external fallback',()=>{
  const s=activationScenario();setTarget(s,'/runtime-required/activation.md');requireExternal(s);
  for(const field of ['supported','sufficient']){
    const x=structuredClone(s);x.requirements[0].local_alternatives[0][field]='unknown';assert.equal(accepts(x),false);
  }
  s.plan[0].action='blocked';s.plan[0].reason='Local capability documentation is unresolved.';assert.equal(accepts(s),true);
});

test('REL-PTR-021: resolved boundaries reject prefix collisions traversal and unverified placement',()=>{
  for(const target of ['/workspace-peer/INSTRUCTIONS.md','/workspace/../outside/INSTRUCTIONS.md']){
    const s=activationScenario();setTarget(s,target,target,'workspace');assert.ok(validateNativeActivationPlan(s).errors.includes('effective_scope'));
  }
  for(const mutate of [s=>delete s.workspace,s=>s.workspace.resolution_verified=false,s=>s.mechanisms[0].resolution_verified=false,
    s=>s.mechanisms[0].scope_verified=false,s=>s.mechanisms[0].resolved_target='relative.md',
    s=>s.requirements[0].local_alternatives[0].resolution_verified=false]){
    const s=activationScenario();mutate(s);assert.equal(accepts(s),false);
  }
});

test('REL-PTR-022: actual directory redirection cannot disguise an external target as local',t=>{
  const base=mkdtempSync(join(tmpdir(),'oop-integration-scope-'));
  t.after(()=>rmSync(base,{recursive:true,force:true}));
  const root=join(base,'workspace'),outside=join(base,'outside');mkdirSync(root);mkdirSync(outside);
  const alias=join(root,'redirect');
  let resolved;
  try {symlinkSync(outside,alias,process.platform==='win32'?'junction':'dir');resolved=realpathSync(alias);}
  catch(error){
    if(!['EPERM','EACCES','ENOTSUP'].includes(error.code))throw error;
    resolved=realpathSync(outside);
    t.diagnostic('Native directory aliases unavailable. The validator receives the exact outside resolution as a fixture.');
  }
  const s=activationScenario();
  s.workspace={root,resolved_root:realpathSync(root),case_sensitive:process.platform!=='win32',resolution_verified:true};
  const primary=join(realpathSync(root),'INSTRUCTIONS.md');
  Object.assign(s.requirements[0].local_alternatives[0],{target:primary,resolved_target:primary});
  setTarget(s,join(alias,'INSTRUCTIONS.md'),join(resolved,'INSTRUCTIONS.md'),'workspace');
  assert.ok(validateNativeActivationPlan(s).errors.includes('effective_scope'));
});

test('REL-PTR-023: drive and network paths use explicit case and boundary semantics',()=>{
  for(const root of ['C:\\Workspace','\\\\server\\share\\workspace']){
    const s=activationScenario();s.workspace={root,resolved_root:root,case_sensitive:false,resolution_verified:true};
    const target=root+'\\INSTRUCTIONS.md';setTarget(s,target,target.toLowerCase(),'workspace');
    Object.assign(s.requirements[0].local_alternatives[0],{target,resolved_target:target});
    assert.equal(accepts(s),true);
    s.mechanisms[0].resolved_target=root+'-other\\INSTRUCTIONS.md';assert.equal(accepts(s),false);
  }
});

test('REL-PTR-024: supported optional alternatives stay inventoried without installation',()=>{
  const s=activationScenario();s.mechanisms.push({...s.mechanisms[0],id:'personal-alternative',target:'/workspace/INSTRUCTIONS.personal.md'});
  s.plan.push({mechanism:'personal-alternative',action:'not_required',reason:'Primary project entry is sufficient.'});
  assert.equal(accepts(s),true);
  delete s.plan[1].reason;assert.equal(accepts(s),false);
  s.plan[1].reason='Primary project entry is sufficient.';s.plan[0].action='not_required';s.plan[0].reason='Omitted';assert.equal(accepts(s),false);
});

test('REL-PTR-025: canonical activation and global discovery share the documented external necessity gate',()=>{
  const source=read('PROTOCOL.md');
  for(const clause of ['Discovery of a supported mechanism MUST NOT establish its necessity',
    'A sufficient workspace-local arrangement MUST be used exclusively',
    'An external file is permitted only when applicable official runtime documentation requires that prerequisite',
    'including links, junctions and equivalent redirection','retiring owned redundant artifacts'])assert.ok(source.includes(clause),clause);
  assert.ok(!source.includes('Prefer local, non-canonical, non-published placement where supported'));
});

test('REL-PTR-026: an external loader alias cannot gain workspace authority from an inward link',()=>{
  const s=activationScenario();setTarget(s,'/users/person/.runtime/INSTRUCTIONS.md','/workspace/INSTRUCTIONS.md','workspace');
  assert.ok(validateNativeActivationPlan(s).errors.includes('effective_scope'));
  s.mechanisms[0].scope='external';assert.ok(validateNativeActivationPlan(s).errors.includes('external_necessity'));
});

test('REL-PTR-027: malformed function and combination declarations are rejected without throwing',()=>{
  for(const mutate of [s=>s.mechanisms[0].requirements={},s=>s.requirements[0].combination={mechanisms:{}},
    s=>s.requirements[0].local_alternatives=[null],s=>s.requirements[0].necessary=false]){
    const s=activationScenario();mutate(s);assert.equal(accepts(s),false);
  }
});

test('REL-PTR-028: a documented mandatory combination cannot be only partially selected',()=>{
  const s=activationScenario();
  s.requirements[0].combination={mechanisms:['project-instructions','required-companion'],documentation_ref:'https://host.invalid/combination',reason:'Both declarations are mandatory.'};
  assert.equal(accepts(s),false);
});

test('REL-PTR-029: existing effective duplicate functions cannot hide behind other delivery keys',()=>{
  const s=activationScenario();
  s.integrations.push({...s.plan[0],mechanism:'other-role',target:'/workspace/OTHER.md',delivery_key:'other-delivery',requirements:['workspace-entry']});
  assert.ok(validateNativeActivationPlan(s).errors.includes('duplicate_existing_function'));
  delete s.integrations[0].requirements;
  assert.ok(validateNativeActivationPlan(s).errors.includes('existing_function_reference'));
});

test('REL-PTR-030: a sufficient primary project-root entry takes precedence over an optional nested alternative',()=>{
  const s=activationScenario(),target='/workspace/.runtime/INSTRUCTIONS.md';
  s.requirements[0].local_alternatives.push({...s.requirements[0].local_alternatives[0],target,resolved_target:target});
  setTarget(s,target,target,'workspace');
  assert.ok(validateNativeActivationPlan(s).errors.includes('primary_project_entry'));
  s.requirements[0].local_alternatives[0].sufficient=false;
  s.requirements[0].local_alternatives[0].reason='The documented root entry is insufficient for this actual environment.';
  assert.equal(accepts(s),true);
});
test('REL-PTR-013: peer content and unresolved ownership are preserved under repair and installation plans',()=>{
  const s=activationScenario();s.integrations.push({...s.plan[0],owned:false,compatible:false});
  assert.equal(accepts(s),false);s.plan[0].action='repair';assert.equal(accepts(s),false);
  s.integrations[0].owned=true;assert.equal(accepts(s),true);
  s.plan[0].authorized=false;assert.equal(accepts(s),false);
});
test('REL-PTR-014: changed project references invalidate otherwise compatible native reuse',()=>{
  const s=activationScenario();s.integrations.push({...s.plan[0],owned:false,compatible:true});s.plan[0].action='reuse';
  assert.equal(accepts(s),true);s.locators={...options,binding:'different-project-binding'};assert.equal(accepts(s),false);
  s.locators=options;s.integrations[0].content+='# unrelated instructions\n';assert.equal(accepts(s),false);
});
test('REL-PTR-015: incomplete documentation discovery identities and contested targets fail closed',()=>{
  for(const mutate of [s=>s.environment='',s=>s.mechanisms=[],s=>s.mechanisms[0].documentation_ref='',
    s=>s.mechanisms.push({...s.mechanisms[0]}),s=>s.plan.push({...s.plan[0]}),
    s=>s.integrations.push({...s.plan[0]},{...s.plan[0]}),s=>s.plan[0].environment='other-environment']){
    const s=activationScenario();mutate(s);assert.equal(accepts(s),false);
  }
});
