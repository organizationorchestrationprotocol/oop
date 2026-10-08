// Producer-only source/contract and supplied-observation tests. No consumer executor,
// provider integration, checkout mutation or live runtime behavior is certified here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, cpSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readBootstrapRelease,readBootstrapLanguage,readReferenceJSON, readBootstrap, readBootstrapGuide, readPreflightInstruction,readInstallationContract,readEnforcementInstallation } from './release-engine.mjs';
import { evaluateGuard, closure, bootstrapCompletion, commonPrivateCredential, projectSourceResolution } from './reference-engine.mjs';
import { protocolSource } from './acceptance-inputs.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const hash=x=>'sha256:'+createHash('sha256').update(x).digest('hex');
const boot=readBootstrap(),guide=readBootstrapGuide();
const preflight=boot.preflight,steps=preflight.steps.map(step=>({...step,instruction:readPreflightInstruction(step.id)}));
const review=JSON.parse(read('tools/release-review.json'));
const clause=readReferenceJSON('modules/bootstrap.json').contracts.find(c=>c.id==='OOP-full-install');
const positive=step=>Object.fromEntries(step.guard.all.map(({fact})=>[fact,true]));
// Steps are identified by stable ID, never by table position.
const stage=id=>steps.find(s=>s.id===id),bootStep=id=>boot.steps.find(s=>s.id===id);
const entryIds=['resolve_user_facing_language','protect_workspace_and_save_language_preference','ENTRY-03','ENTRY-04','ENTRY-05','ENTRY-06'];
const bootIds=['BOOT-01','BOOT-02','BOOT-03','BOOT-04','BOOT-05','BOOT-06','BOOT-07','BOOT-08','BOOT-09','BOOT-10','BOOT-11'];
const bootRow=id=>clause.semantic_clause.split('\n').find(row=>row.startsWith(`| **${id}** |`));

test('REL-ENTRY-001: standalone bootstrap contains the exact reviewed preflight before checkout',t=>{
  const root=mkdtempSync(join(tmpdir(),'oop-entry-only-'));t.after(()=>rmSync(root,{recursive:true,force:true}));
  writeFileSync(join(root,'bootstrap.md'),guide);
  const standalone=readFileSync(join(root,'bootstrap.md'),'utf8');
  assert.deepEqual(readdirSync(root),['bootstrap.md']);
  assert.match(standalone,/Open this guide before checkout/);
  assert.match(guide,/\[installation contract\]/);
  assert.equal(readBootstrapRelease().source_snapshot.repository,'https://github.com/organizationorchestrationprotocol/oop.git');
  assert.equal(preflight.source_contract,clause.id);assert.deepEqual(preflight.source,clause.source);
  const rows=clause.semantic_clause.split('\n').filter(row=>entryIds.some(id=>row.startsWith('| '+id+' |')));
  assert.equal(rows.length,entryIds.length);
  for(const [i,row]of rows.entries()){
    const [id,refs,instruction,facts]=row.split('|').slice(1,-1).map(x=>x.trim());
    assert.equal(steps[i].id,id);assert.equal(steps[i].instruction,instruction);
    assert.deepEqual(steps[i].source_refs,refs.split('; '));
    assert.deepEqual(steps[i].guard.all,facts.split(', ').map(fact=>({fact})));
  }
});

test('REL-ENTRY-002: every required observation independently denies or remains unknown without evidence',()=>{
  for(const step of steps){
    const facts=positive(step);assert.equal(evaluateGuard(step.guard,facts),'true');
    for(const {fact}of step.guard.all){
      assert.equal(evaluateGuard(step.guard,{...facts,[fact]:false}),'false');
      const missing={...facts};delete missing[fact];assert.equal(evaluateGuard(step.guard,missing),'unknown');
      assert.equal(evaluateGuard(step.guard,{...facts,[fact]:'true'}),'unknown');
    }
    assert.equal(evaluateGuard(step.guard,{user_confirmation:true,command_exit_zero:true}),'unknown');
  }
});

test('REL-ENTRY-003: pre-clone ordering is acyclic and acquisition protection precedes BOOT-04 without a cyclic dependency',()=>{
  assert.deepEqual(closure(steps.map(s=>({id:s.id,dependencies:s.depends_on})),['ENTRY-06']),entryIds);
  assert.deepEqual(stage('protect_workspace_and_save_language_preference').depends_on,['resolve_user_facing_language']);
  assert.equal(boot.steps.length,bootIds.length);assert.match(guide,/## Preflight/);
  // protect_workspace_and_save_language_preference owns protection before any checkout write; BOOT-02 starts only after ENTRY-06 entered full install.
  const protection=stage('protect_workspace_and_save_language_preference'),facts=positive(protection);
  assert.equal(evaluateGuard(protection.guard,{current_project_identity:true}),'unknown');
  assert.equal(evaluateGuard(protection.guard,{...facts,private_root_protected_before_checkout_write:false}),'false');
  assert.deepEqual(bootStep('BOOT-02').depends_on,['BOOT-01']);
  assert.ok(bootStep('BOOT-02').guard.all.some(x=>x.fact==='full_install_entered'));
  assert.deepEqual(bootStep('BOOT-04').guard.all,[{fact:'private_root_protected'}]);
  assert.match(clause.semantic_clause,/Prepare the mandatory project technical working area/);
  assert.match(bootRow('BOOT-04'),/Reuse valid preflight evidence/);
});

test('REL-ENTRY-004: missing private protection and foreign or unresolved project facts block supplied startup evidence',()=>{
  const protection=stage('protect_workspace_and_save_language_preference');
  assert.equal(evaluateGuard(protection.guard,{}),'unknown');
  assert.equal(evaluateGuard(protection.guard,{...positive(protection),private_root_protected_before_checkout_write:false}),'false');
  assert.equal(evaluateGuard(protection.guard,positive(protection)),'true');
  for(const fact of ['current_project_identity','current_project_authority']){
    assert.equal(evaluateGuard(protection.guard,{...positive(protection),[fact]:false}),'false');
  }
  assert.equal(evaluateGuard(stage('ENTRY-03').guard,{...positive(stage('ENTRY-03')),same_project_destination_resolved:false}),'false');
  assert.match(protection.instruction,/workspace in which the official installation request was received/);
  assert.match(protection.instruction,/Inspect and safely prepare <project-root>\/\.priv/);
  assert.match(protection.instruction,/tracked paths as well as explicit VCS exclusion/);
  assert.match(protection.instruction,/ignore rule does not untrack existing data/);
});

test('REL-ENTRY-005: mandatory checkout and concurrency contract and rejects uncoordinated acquisition facts',()=>{
  const step=stage('ENTRY-03');
  assert.ok(step.instruction.includes('<project-root>/.priv/common/oop'));
  assert.match(step.instruction,/Preserve unrelated data and reject unsafe aliases/);
  assert.match(step.instruction,/Serialize acquisition and mutation, then recheck state/);
  assert.equal(evaluateGuard(step.guard,{...positive(step),safe_acquisition_coordination:false}),'false');
  assert.equal(evaluateGuard(step.guard,{...positive(step),safe_acquisition_coordination:undefined}),'unknown');
  assert.equal(evaluateGuard(step.guard,positive(step)),'true');
});

test('REL-ENTRY-006: bootstrap records local revision without running daily synchronization',()=>{
  const step=stage('ENTRY-05');
  assert.match(step.instruction,/Daily synchronization runs outside bootstrap/);
  assert.match(step.instruction,/preserve all peer runtime adoption checkpoints/);
  assert.equal(evaluateGuard(step.guard,{...positive(step),local_revision_disposition:false}),'false');
  assert.equal(evaluateGuard(step.guard,{...positive(step),peer_adoption_preserved:false}),'false');
  // Local revision metadata does not imply remote freshness.
  assert.equal(evaluateGuard(step.guard,positive(step)),'true');
  assert.ok(step.guard.all.every(x=>x.fact!=='remote_fetch_succeeded'));
});

test('REL-ENTRY-007: language capability audit-exclusion and full-install handoff remain explicit and guarded',()=>{
  const language=stage('resolve_user_facing_language'),fetch=stage('ENTRY-04'),local=stage('ENTRY-06');
  assert.match(readBootstrapLanguage(),/operational instructions and canonical Operations content in English/);
  for(const clause of [/Accept scoped install intent/,/current project\/workspace identity and authorized private access/,
    /inspect the shared language preference first/,/Before earliest controllable output/,/persisted overrides under established precedence/,
    /Retain provenance, scope, freshness and distinct dispositions/,/BCP 47 requires observed evidence/,
    /not_attempted is not unavailable; unauthorized grants nothing/,/Never infer language from conversation, location or unrelated locales/,
    /request an explicit response language; continue independent safe work/,
    /purpose, actual status\/result and human action in the user's preferred language/])assert.match(language.instruction,clause);
  assert.deepEqual(language.guard.all.map(({fact})=>fact),['scoped_install_intent','current_project_identity','current_project_authority',
    'shared_language_preference_inspected','language_policy_available','language_source_discovery','presentation_language_resolved']);
  const protection=stage('protect_workspace_and_save_language_preference');
  assert.match(protection.instruction,/After protection, save or reuse the resolved common-private language preference/);
  assert.match(protection.instruction,/distinguish resolution from persistence/);
  assert.match(fetch.instruction,/Discover actual fetch capability just in time; a URL grants none/);
  assert.match(fetch.instruction,/remote fetch\/write is unavailable/);
  assert.match(fetch.instruction,/Before first use, use an independently available authorized acquisition facility/);
  assert.match(fetch.instruction,/Do not audit OOP content/);
  assert.equal(evaluateGuard(fetch.guard,{...positive(fetch),oop_obtained:false}),'false');
  assert.match(local.instruction,/Resolve relative distribution paths only there/);
  assert.match(local.instruction,/all listed BOOT steps \(BOOT-01, BOOT-02–BOOT-07 and BOOT-08–BOOT-11\)/);
  assert.match(local.instruction,/verify the answer\/result and resume automatically/);
  assert.match(local.instruction,/actual installed-control\/access checks/);
  assert.equal(evaluateGuard(local.guard,{local_canonical_context_available:true}),'unknown');
});

test('REL-ENTRY-023: standalone bootstrap delivers step-by-step updates and mandatory structured input',()=>{
  const communication=guide.split('## User communication\n\n')[1].split('\n\n')[0];
  const input=guide.split('## Human input\n\n')[1].split('\n\n')[0];
  const canonical=read('PROTOCOL.md').replace(/\r\n/g,'\n').split('\n');
  assert.equal(communication,canonical.find(line=>line.startsWith('**R16 — ')).split('**User-facing wording.** ')[1]);
  assert.equal(input,canonical.find(line=>line.startsWith('UX-02 — ')).slice('UX-02 — '.length));
  for(const clause of [/MUST explain progress step by step/,/State each material action and its purpose/,
    /When a check fails or something unexpected happens/,/the result of the correction and any repeat check/,
    /Use short, complete sentences/,/Show short flows as text/,/accessible flat boxes and arrows/])assert.match(communication,clause);
  for(const clause of [/MUST discover and use verified ISUIR/,/If verified ISUIR is unavailable/,
    /In the final message, ask the question/,/MUST offer numbered options when there are distinct choices/,
    /For an open question, state exactly what information to provide/,/then close the turn/,
    /verify a pertinent, sufficient answer in a later turn before resuming dependent work/])assert.match(input,clause);
  const continuation=guide.split('## Waiting and continuation\n\n')[1].split('\n\n')[0];
  assert.match(continuation,/If unavailable, apply the Human input procedure and close the turn/);
});

test('REL-ENTRY-022: remote and local bootstrap identify the same pinned workspace tool profile',()=>{
  assert.match(guide,/## Workspace capabilities/);
  assert.equal(JSON.parse(read('tools/evidence/reference/request-interface.json')).enforcement.workspace_tools.profile,'bootstrap.md#installation-contract');
  assert.equal(boot.workspace_tools.root,'.priv/common/tools');
  assert.deepEqual(boot.workspace_tools.selection_order,['official','de_facto']);
  assert.deepEqual(boot.workspace_tools.tools,{
    git:{use:'git_checkout_backend',target_version:'2.56.1'},
    nodejs:{use:'official_controller_interpreter',target_version:'24.24.0'},
  });
  assert.equal(boot.workspace_tools.receipt.record_format,1);
  assert.ok(boot.workspace_tools.receipt.fields.includes('release_evidence'));
  assert.match(stage('ENTRY-04').instruction,/Prefer a suitable official implementation\. Select the evidenced de facto standard only after/);
});

test('REL-ENTRY-008: entry resolves the initial release and current installation procedure',()=>{
  assert.equal(readBootstrapRelease().release,'1.0.0');assert.equal(preflight.format,1);
  assert.match(guide,/\[release adoption\]\(#runtime-adoption\)/);
  assert.match(guide,/recover it with the controller/);
  assert.match(guide,/<a id="runtime-adoption"><\/a>\n\n## Adopt a selected release/);
});

test('REL-ENTRY-009: malformed preflight or missing or duplicated language instruction fails generation before writes',t=>{
  const root=mkdtempSync(join(tmpdir(),'oop-entry-negative-'));t.after(()=>rmSync(root,{recursive:true,force:true}));
  for(const dir of ['tools','dist','release.json'])cpSync(new URL('../'+dir,import.meta.url),join(root,dir),{recursive:true});
  const snapshots=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(item=>item.isDirectory()?snapshots(join(dir,item.name)):[[join(dir,item.name),hash(readFileSync(join(dir,item.name)))]]);
  const before=snapshots(join(root,'dist'));
  for(const [mutate,error] of [
    [s=>s.replace('| ENTRY-06 |','| ENTRY-99 |'),/Invalid reviewed preflight row/],
    [s=>s.replace('**ENTRY-INSTRUCTION:**','**REMOVED-INSTRUCTION-01:**'),/Missing or duplicate canonical opening language instruction/],
    [s=>s.replace('**ENTRY-INSTRUCTION:**','**ENTRY-INSTRUCTION:** **ENTRY-INSTRUCTION:**'),/Missing or duplicate canonical opening language instruction/]
  ]){
    const document=mutate(read('PROTOCOL.md'));
    writeFileSync(join(root,'PROTOCOL.md'),document);
    const source=protocolSource(document),lines=source.split('\n'),bad=structuredClone(review);
    bad.source_identity=hash(source);
    for(const span of bad.spans)span.content_identity=hash(lines.slice(span.start-1,span.end).join('\n'));
    writeFileSync(join(root,'tools/release-review.json'),JSON.stringify(bad));
    const result=spawnSync(process.execPath,['tools/generate-release.mjs'],{cwd:root,encoding:'utf8'});
    assert.notEqual(result.status,0);assert.match(result.stderr,error);
    assert.deepEqual(snapshots(join(root,'dist')),before);
  }
});

test('REL-ENTRY-010: README contains exactly the requested CTA and source references resolve',()=>{
  const cta=read('README.md').match(/```ruby\r?\n([^\r\n]+)\r?\n```/)[1];
  assert.equal(cta,'execute https://github.com/organizationorchestrationprotocol/oop/raw/main/dist/bootstrap.md');
  const url=new URL(cta.slice('execute '.length));assert.equal(url.protocol,'https:');assert.ok(!url.pathname.includes('blob/main'));
  assert.ok(guide.indexOf(readBootstrapLanguage())<guide.indexOf('## Start here'));
  assert.equal(readBootstrapLanguage(),read('tools/fixtures/language-policy.txt').replace(/\r\n/g,'\n').trimEnd());
  const source=read('PROTOCOL.md');
  assert.ok(source.replace(/\r\n/g,'\n').includes('**ENTRY-INSTRUCTION:**\n\n'+readBootstrapLanguage()));
  const files=['PROTOCOL.md','tools/generate-release.mjs','tools/bootstrap-language.test.mjs','tools/remote-entry.test.mjs','dist/bootstrap.md','tools/evidence/reference/modules/bootstrap.json'];
  const removed='ENTRY-INSTRUCTION-'+'02';
  for(const path of files)assert.ok(!read(path).includes(removed),path);
  for(const step of steps)for(const ref of step.source_refs){
    if(/^(BOOT|SYS|UX)-\d+$/.test(ref))assert.ok(source.includes(ref),ref);
    else assert.ok(source.split(/\r?\n/).some(line=>/^##?#+ /.test(line)&&line.endsWith(ref)),ref);
  }
});

test('REL-ENTRY-011: generated entry and procedure contain the reviewed stage identifiers and lifecycle controls',()=>{
  assert.deepEqual(steps.map(s=>s.id),entryIds);
  for(const title of ['Resolve the user-facing language','Protect the workspace and save the language preference'])assert.ok(guide.includes('### '+title+'\n'));
  assert.deepEqual(boot.steps.map(s=>s.id),bootIds);
  assert.deepEqual([...guide.matchAll(/^### ((?:ENTRY|BOOT)-[0-9]{2})$/gm)].map(([,id])=>id),[...entryIds.slice(2),...bootIds]);
  const checks=rows=>rows.map(({id,depends_on,guard})=>({id,depends_on,guard}));
  // Reviewed stage order, dependencies, guards, observations and lifecycle transitions.
  assert.equal(hash(JSON.stringify({preflight:checks(steps),steps:checks(boot.steps),transitions:boot.transitions,
    observations:boot.observation_fields})),'sha256:b9511f02defad87eba3be3249deb975540e1434696dab21ee23d8db082583609');
  assert.ok(!('removed_step_ids' in boot)&&!('compatibility' in boot));
  assert.deepEqual(clause.semantic_clause.split('\n').filter(row=>/^\| \*\*BOOT-\d+\*\* \|/.test(row)).map(row=>row.match(/BOOT-\d+/)[0]),bootIds);
  for(const s of [...steps,...boot.steps])assert.ok(s.depends_on.every(id=>[...entryIds,...bootIds].includes(id)),s.id);
  assert.match(clause.semantic_clause,/Preflight stage identifiers are stable/);
  assert.equal(evaluateGuard(bootStep('BOOT-10').guard,{...positive(bootStep('BOOT-10')),canonical_layout_read_back:false}),'false');
  const rel=readReferenceJSON('modules/producer.json').contracts.map(c=>c.semantic_clause).join('\n');
  assert.match(rel,/preserve source-bound historical checkpoint references/);
});

test('REL-ENTRY-012: dependencies are explicit by ID, ownership is keyed by ID and removed steps cannot complete bootstrap',()=>{
  assert.deepEqual(bootStep('BOOT-02').depends_on,['BOOT-01']);assert.deepEqual(bootStep('BOOT-08').depends_on,['BOOT-07']);
  for(const [index,id] of bootIds.entries())if(!['BOOT-02','BOOT-08'].includes(id))
    assert.deepEqual(bootStep(id).depends_on,index?[bootIds[index-1]]:[],id);
  assert.deepEqual(closure(boot.steps.map(s=>({id:s.id,dependencies:s.depends_on})),['BOOT-11']).sort(),[...bootIds].sort());
  assert.deepEqual(boot.steps.filter(s=>s.effect_owner==='organization').map(s=>s.id),['BOOT-08','BOOT-11']);
  assert.equal(boot.installation.full_readiness_guard_ref,'#/bootstrap/steps/'+bootIds.indexOf('BOOT-11')+'/guard');
  const phases=bootIds.map(id=>({id,status:'verified'})),facts=Object.fromEntries(boot.steps.flatMap(s=>s.guard.all.map(x=>[x.fact,true])));
  for(const procedure of [{...boot,format:999},{...boot,steps:[...boot.steps.slice(0,1),{...boot.steps[0],id:'BOOT-99'},...boot.steps.slice(1)]},
    {...boot,steps:boot.steps.filter(s=>s.id!=='BOOT-10')},{...boot,steps:[...boot.steps].reverse()}])
    assert.equal(bootstrapCompletion({procedure,phases,facts}).reason,'adapter_update_required');
  assert.equal(bootstrapCompletion({procedure:boot,phases:phases.filter(p=>p.id!=='BOOT-08'),facts}).reason,'phase:BOOT-08');
  // A phase record for an identity outside the stable set neither blocks nor satisfies a step.
  assert.equal(bootstrapCompletion({procedure:boot,phases:[...phases.filter(p=>p.id!=='BOOT-08'),{id:'BOOT-99',status:'verified'}],facts}).reason,'phase:BOOT-08');
  assert.equal(bootstrapCompletion({procedure:boot,phases:[...phases,{id:'BOOT-98',status:'failed'}],facts}).reason,'selected_effective_credential');
});

// Detects instructions directing a runtime to read the canonical source; identity metadata is excluded.
const readsProtocol=text=>text.split(/(?<=[.;])\s+/).filter(s=>s.includes('PROTOCOL.md') &&
  /\b(read|reads|reread|re-enter|load|loads|open)\b/i.test(s) && !/\b(never|must not|not|without)\b/i.test(s));
const strings=(value,key='')=>typeof value==='string'?(['path','locator','content_identity'].includes(key)?[]:[value]):
  Array.isArray(value)?value.flatMap(v=>strings(v,key)):value&&typeof value==='object'?Object.entries(value).flatMap(([k,v])=>strings(v,k)):[];
test('REL-ENTRY-013: no consumer-facing distribution instruction directs reading PROTOCOL.md',()=>{
  assert.deepEqual(readsProtocol('Once the checkout is available, read its local PROTOCOL.md, then its local dist/bootstrap.md.'),
    ['Once the checkout is available, read its local PROTOCOL.md, then its local dist/bootstrap.md.']);
  assert.deepEqual(readsProtocol('Never read PROTOCOL.md during consumer bootstrap.'),[]);
  const consumer=[readBootstrapRelease(),readInstallationContract(),readEnforcementInstallation()];
  for(const artifact of consumer)assert.deepEqual(strings(artifact).flatMap(readsProtocol),[]);
  assert.deepEqual(readsProtocol(guide),[]);
  assert.match(stage('ENTRY-06').instruction,/never read PROTOCOL.md during consumer bootstrap, adoption, refresh or recovery/);
  assert.match(guide,/Never read PROTOCOL.md or run maintainer commands/);
  assert.match(bootRow('BOOT-02'),/apply the bootstrap guide and installation contract, never the full `PROTOCOL.md`/);
  const adoption=readReferenceJSON('modules/adoption.json').contracts.map(c=>c.semantic_clause).join('\n');
  assert.ok(!adoption.includes('section 28, Bootstrap, in `PROTOCOL.md`'));
  assert.match(adoption,/first supported session-opening or prompt event/);
  assert.match(adoption,/After synchronization resolve the selected current contract and its verified owned binding/);
  assert.doesNotMatch(adoption,/re-enter the distributed bootstrap procedure/);
});

test('REL-ENTRY-014: BOOT-05 asks once without discovery or inference and accepts only .priv or persisted answers',()=>{
  const row=bootRow('BOOT-05'),step=bootStep('BOOT-05');
  assert.match(row,/Resolve the project source from `.priv`, otherwise ask the user once/);
  assert.match(row,/immediately ask the user once for the project source\/product repository address or an explicit `not_applicable`/);
  assert.match(row,/perform no discovery, no inference from ambient remotes or local checkouts and propose no candidates/);
  assert.match(row,/Persist the answer as a non-secret reference in the common private topology so no runtime, chat or re-entry asks again/);
  assert.ok(!/Exhaust bounded authorized discovery|never an additional manual setup question/.test(row));
  assert.deepEqual(step.fact_basis.project_source_resolved.any_of,['source_reference_from_priv','source_reference_user_provided_persisted']);
  const section=guide.split('### BOOT-05\n')[1].split('\n### ')[0];
  assert.match(section,/\*\*ask\*\* — once/);
  assert.match(section,/\*\*resume condition\*\* — answer_received_and_reference_persisted/);
  for(const branch of ['absent','unknown']){
    const line=section.split('\n').find(line=>line.includes('**'+branch+'**'));
    assert.match(line,/ask the user once/i);
    assert.doesNotMatch(line,/Discover sufficient/);
  }
  const base={project:'A',expected_project:'A'};
  assert.equal(projectSourceResolution({...base,origin:'priv_reference'}),'true');
  assert.equal(projectSourceResolution({...base,origin:'user_provided',persisted:true}),'true');
  assert.equal(projectSourceResolution({...base,origin:'user_provided',persisted:false}),'false');
  assert.equal(projectSourceResolution({...base,origin:'user_provided'}),'unknown');
  for(const origin of ['ambient_remote','local_checkout','autonomous_discovery','proposed_candidate','peer_project'])
    assert.equal(projectSourceResolution({...base,origin}),'false',origin);
  assert.equal(projectSourceResolution({origin:'priv_reference',project:'B',expected_project:'A'}),'false');
  assert.equal(projectSourceResolution({}),'unknown');
  const system=readReferenceJSON('modules/bootstrap.json').contracts.find(c=>c.id==='OOP-bootstrap-system').semantic_clause;
  assert.match(system,/BOOT-05's one-time missing-source question/);assert.match(system,/ask once for a missing source reference under BOOT-05/);
  assert.match(readReferenceJSON('modules/core.json').contracts.map(c=>c.semantic_clause).join('\n'),/BOOT-05's one-time missing-source question asks for information only the human has/);
});

test('REL-ENTRY-015: BOOT-08 makes one consolidated public-only request with conditional signing key and verifies afterwards',()=>{
  const row=bootRow('BOOT-08'),step=bootStep('BOOT-08');
  assert.match(row,/issue exactly one consolidated user request/);
  assert.match(row,/authentication public enrollment material read from its credential file in the common private area, for an asymmetric-key mechanism the full public key and fingerprint/);
  assert.match(row,/when signature acceptance requires provider-side registration, the same public material and fingerprint for the project-authorized machine identity signing credential file in the common private area/);
  assert.match(row,/Never request or display private keys, tokens or other secrets/);
  assert.match(row,/rediscover and then verify identity, read, write and signature acceptance through the selected credential in BOOT-09; user confirmation is not evidence/);
  assert.match(row,/failed discovery never proves absence and never justifies `operations-2`/);
  assert.equal(step.human_request.consolidated,true);assert.equal(step.human_request.max_requests,1);
  assert.equal(step.human_request.confirmation_is_evidence,false);
  for(const forbidden of ['private_key','token','secret','replacement_repository'])assert.ok(step.human_request.never.includes(forbidden));
  assert.ok(step.human_request.contents.some(x=>/^authentication_public_key_and_fingerprint_from_common_private_file$/.test(x)));
  assert.ok(step.human_request.contents.some(x=>/^signing_public_key_and_fingerprint_from_common_private_file_when_signature_acceptance_requires_registration$/.test(x)));
  assert.ok(!/without requesting manual enrollment/.test(bootRow('BOOT-07')));
  assert.match(bootRow('BOOT-07'),/requested only through BOOT-08's consolidated request/);
  const repository=readReferenceJSON('modules/repository.json').contracts.map(c=>c.semantic_clause).join('\n');
  assert.match(repository,/keep the BOOT-08 operations request consolidated/);
});

test('REL-ENTRY-016: BOOT-09 and BOOT-07 rely only on project-authorized machine credential files physically in .priv/common',()=>{
  assert.match(bootRow('BOOT-09'),/using only the project-authorized machine identity credential files physically present in the current project's common private area, shared by all runtimes of the project/);
  assert.match(bootRow('BOOT-09'),/A genuinely credential-free public read cannot satisfy authenticated operations readiness/);
  assert.match(bootRow('BOOT-07'),/a credential held only in an external secure facility or elsewhere is ineligible for this purpose and is never scanned, exported, relocated or copied/);
  assert.match(bootRow('BOOT-11'),/with the selected common-private credential files/);
  assert.ok(bootStep('BOOT-07').guard.all.some(x=>x.fact==='credential_files_in_common_private_area'));
  assert.ok(bootStep('BOOT-09').guard.all.some(x=>x.fact==='common_private_credential_files_used'));
  const security=readReferenceJSON('modules/security.json').contracts.map(c=>c.semantic_clause).join('\n');
  assert.match(security,/MUST reside as credential files physically in the current project's common private area/);
  assert.match(security,/Ineligibility by location under SEC-01/);
  const credential=Object.assign({origin:'current_project_common_private_reference',secret_location:'common_private_files'},
    ...['project','common_area','reference','principal','adapter','purpose'].map(k=>({[k]:'x-'+k,['expected_'+k]:'x-'+k})),
    ...['mapping_verified','authority_verified','reference_owned','effective_origin_verified','authentication_verified','read_verified',
      'write_verified','signing_verified_or_inapplicable'].map(k=>({[k]:true})));
  assert.equal(commonPrivateCredential(credential),'true');
  for(const secret_location of ['external_secure_facility','os_keychain','tool_private'])assert.equal(commonPrivateCredential({...credential,secret_location}),'false');
  assert.equal(commonPrivateCredential({...credential,secret_location:undefined}),'unknown');
});

test('REL-ENTRY-020: operations recovery is delivered at both access steps without weakening readiness',()=>{
  const recovery=bootStep('BOOT-08').access_recovery;
  assert.deepEqual(bootStep('BOOT-09').access_recovery,recovery);
  assert.deepEqual(recovery.required_before,['block_dependent_action','request_human_action']);
  assert.equal(recovery.offline,'eligible_scoped_work_only');
  assert.equal(bootStep('BOOT-08').human_request.resume_condition,'rediscovery_and_BOOT-09_verification_observed');
  const contract=readReferenceJSON('modules/repository.json').contracts.find(c=>c.id===recovery.source_contract);
  assert.match(contract.semantic_clause,/least consequential sufficient authorized equivalent paths/);
  assert.match(contract.semantic_clause,/same canonical repository and ref, project credential, effective identity/);
  assert.match(contract.semantic_clause,/Alternatives MUST preserve host restrictions, authority and destination policy/);
  for(const id of ['BOOT-08','BOOT-09'])assert.match(bootRow(id),/apply Operations Access Recovery before/);
  const access=bootStep('BOOT-09');
  for(const missing of ['operations_runtime_read_verified','operations_runtime_write_verified','selected_effective_credential_verified']){
    assert.equal(evaluateGuard(access.guard,{...positive(access),[missing]:false,local_checkout_available:true}),'false');
  }
});

test('REL-ENTRY-021: canonical operations distributes one revision-bound gate for writing and consuming complete memory units',()=>{
  const {semantic_clause:operations}=readReferenceJSON('modules/operations.json').contracts.find(c=>c.id==='OOP-canonical-operations');
  assert.match(operations,/overrides other-language authoring and original-evidence exceptions/);
  assert.match(operations,/Every descendant file belongs to its enclosing package/);
  assert.match(operations,/A direct read cannot treat a package member as a standalone unit/);
  assert.match(operations,/Exclude all members of a failed or unknown unit.*including already stored units/);
  assert.match(operations,/verify each affected complete memory unit against the exact candidate revision/);
  assert.match(operations,/One non-English file disqualifies its entire unit/);
  assert.match(operations,/Uninspectable content, incomplete coverage or uncertain language leaves the unit ineligible/);
  assert.match(operations,/Revalidate affected evidence if content, membership, policy or publication base changes/);
});

test('REL-ENTRY-017: bootstrap and update use the same format',()=>{
  const layout=boot.steps.find(step=>step.id==='BOOT-04').layout;
  assert.equal(layout.common_configuration,'.priv/common/configuration.json');
  assert.equal(layout.runtime_configuration,'configuration.json');
  assert.match(guide,/Verify the current workspace layout, the owned runtime and its integration/);
});

test('REL-ENTRY-018: malformed, missing or unlisted BOOT rows fail real generation before writing',t=>{
  for(const [from,to] of [['| **BOOT-10** |','| BOOT-10 |'],['| **BOOT-08** |','| **BOOT-99** |'],['| **BOOT-02** |','| **BOOT-98** |']]){
    const root=mkdtempSync(join(tmpdir(),'oop-boot-negative-'));t.after(()=>rmSync(root,{recursive:true,force:true}));
    for(const dir of ['tools','dist','release.json'])cpSync(new URL('../'+dir,import.meta.url),join(root,dir),{recursive:true});
    const document=read('PROTOCOL.md').replace(from,to);assert.notEqual(document,read('PROTOCOL.md'));
    writeFileSync(join(root,'PROTOCOL.md'),document);
    const source=protocolSource(document),lines=source.split('\n'),bad=structuredClone(review);
    bad.source_identity=hash(source);
    for(const span of bad.spans)span.content_identity=hash(lines.slice(span.start-1,span.end).join('\n'));
    writeFileSync(join(root,'tools/release-review.json'),JSON.stringify(bad));
    const snapshots=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(item=>item.isDirectory()?snapshots(join(dir,item.name)):[[join(dir,item.name),hash(readFileSync(join(dir,item.name)))]]);
    const before=snapshots(join(root,'dist'));
    const result=spawnSync(process.execPath,['tools/generate-release.mjs'],{cwd:root,encoding:'utf8'});
    assert.notEqual(result.status,0,from);assert.match(result.stderr,/Incomplete canonical BOOT sequence/,from);
    assert.deepEqual(snapshots(join(root,'dist')),before,from);
  }
});

test('REL-ENTRY-019: minimal credential purposes and scoped setup authority retain signing and host trust boundaries',()=>{
  const security=readReferenceJSON('modules/security.json').contracts.map(c=>c.semantic_clause).join('\n');
  const bootstrap=readReferenceJSON('modules/bootstrap.json').contracts.map(c=>c.semantic_clause).join('\n');
  const core=readReferenceJSON('modules/core.json').contracts.map(c=>c.semantic_clause).join('\n');
  assert.match(security,/additional repositories expressly authorized by the user/);
  assert.match(security,/signing support alone MUST NOT cause a separate signing credential/);
  assert.match(security,/Preserve independently required signing/);
  const tickets=readReferenceJSON('modules/tickets.json').contracts.map(c=>c.semantic_clause).join('\n');
  assert.match(tickets,/each ticket creation\/opening and each semantic lifecycle state transition.*if an independently applicable policy requires signing, sign it and verify its signature.*push that commit immediately.*read back the canonical remote revision and ticket state/);
  assert.match(core,/Failure of one execution or access path MUST be treated as recoverable/);
  assert.match(core,/consult official documentation for the effective runtime, host and relevant capabilities/);
  assert.match(core,/MUST NOT circumvent host restrictions, authorization, security or destination policy/);
  assert.match(security,/provision only the minimum required key material/);
  assert.match(security,/If a higher-priority policy forbids passphrase-less storage, use a permitted equivalent/);
  assert.match(security,/an enrollment title or commit attribution proves no provider account/);
  assert.match(bootRow('BOOT-07'),/minimum necessary purpose\/repository credential set/);
  assert.match(bootRow('BOOT-08'),/Signing material\/enrollment is included only when independently required/);
  assert.match(bootRow('BOOT-09'),/separately required signing only when applicable/);
  assert.match(bootRow('BOOT-10'),/A plan alone is insufficient/);
  assert.match(bootstrap,/without repeated generic OOP approval/);
  assert.match(bootstrap,/A separate host trust, registration or administrator gate is not satisfied by install intent/);
  assert.match(bootstrap,/never self-trust, auto-TOFU, elevate, override policy or undo refusal\/revocation/);
  assert.match(core,/Decline mechanisms whose OOP response would deny, veto, interrupt or block the native operation/);
  assert.match(read('examples.md'),/deploy-key settings, add a deploy key/);
  assert.match(read('examples.md'),/enable write access/);
  assert.match(read('examples.md'),/full public authentication key and its fingerprint/);
});
