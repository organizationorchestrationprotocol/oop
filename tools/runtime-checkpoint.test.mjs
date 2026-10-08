import {readBootstrapRelease} from './release-engine.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtempSync,writeFileSync,readFileSync,rmSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn,spawnSync} from 'node:child_process';
const require=createRequire(import.meta.url);
const {resolveRuntime,transitionCheckpoint,validCheckpoint}=require('./runtime-checkpoint.cjs');
const {fixtureStore}=require('./fixtures/runtime-checkpoint-store.cjs');
const engine=require('./evidence/reference/oop-reference.js');
const sha=c=>c.repeat(40),clone=x=>structuredClone(x);
function fixture(){
 const owned_scope='.priv/runtime-worker';
 const mapping={runtime:'worker',installation_uid:'fixture-uid',owned_scope,session_root:owned_scope+'/sessions',checkpoint_ref:owned_scope+'/current',identity_basis:'persistent_integration',identity_decision:'authorized-owner-decision',status:'active',boundary:{ownership:'owner',configuration:'integration-config',authority:'workspace-authority'}};
 const binding={workspace:'P',revision:'mapping-1',runtimes:[mapping]};
 const observation={workspace:'P',runtime:'worker',installation_uid:mapping.installation_uid,owned_scope,session_root:mapping.session_root,continuity_verified:true,mapping_revision:'mapping-1',checkpoint_ref:mapping.checkpoint_ref,origin:'authoritative_observation',current:true,reference:'host-observation',identity_basis:mapping.identity_basis,identity_decision:mapping.identity_decision,boundary:clone(mapping.boundary)};
 const args={workspace:'P',runtime:'worker',binding,observation};
 return {args,owner:resolveRuntime(args)};
}
function renameRuntime(f,runtime){
 const {binding,observation}=f.args,owned_scope='.priv/runtime-'+runtime;
 const scope={runtime,owned_scope,session_root:owned_scope+'/sessions',checkpoint_ref:owned_scope+'/current'};
 f.args.runtime=runtime;Object.assign(binding.runtimes[0],scope);Object.assign(observation,scope);
}
function storage(t){const root=mkdtempSync(join(tmpdir(),'oop-runtime-'));t.after(()=>rmSync(root,{recursive:true,force:true}));const {owner}=fixture();writeFileSync(join(root,'owner.json'),JSON.stringify(owner));return {root,store:fixtureStore(root),owner};}
const update=(f,expectedRevision,change={},session='s1')=>transitionCheckpoint({resolve:()=>f.owner,store:f.store,expectedRevision,change,session});
const verify={facts:{target_commit:sha('a')},verification:{commit:sha('a'),criteria_passed:true,runtime_scope_verified:true,reference:'checked-real-state-fixture'}};
function admission(){
 const context={project:'P',runtime:'worker',machine_id:'fixture-machine',installation_uid:'fixture-uid',session:'s1',request_scope:'request1',action_scope:'action1',checkpoint_ref:'adoption/current',checkpoint_revision:'1',mapping_revision:'mapping-1',oop_commit:sha('a'),revision:'resource-rev',authority:'authority',resource:'resource',risk:'G1',lifecycle:'active',context_retention:'session-context',observed_at:'2026-10-22T19:00:00Z',dependencies:{adapter:'fixture'}};
 const scope={classification:'known',request:['local_write']},req={format:1,request_id:'transport',scope,context,effect_class:'local_write',evidence:{}};
 req.maintenance_observation=require('./fixtures/machine.cjs').normalMode(req);
 const modules=engine.evaluate('interaction',req).payload.modules;
 for(const id of engine.evaluate('pre-effect',req).payload.missing)req.evidence[id]={value:true,origin:'authoritative_observation',reference:'fixture-only',binding:{...Object.fromEntries(Object.keys(context).filter(k=>!['observed_at','dependencies'].includes(k)).map(k=>[k,context[k]])),command:'pre-effect',selection:modules.join(','),effect_class:'local_write'},dependencies:context.dependencies,observed_at:'2026-10-22T18:59:00Z',expires_at:'2026-10-22T19:01:00Z'};
 return req;
}
test('REL-RUNTIME-001: second session resolves same persistent owner and single initialized checkpoint',async t=>{const f=storage(t);assert.equal((await update(f,null,verify)).state,'COMMITTED');const before=f.store.read();assert.equal(fixture().owner.checkpoint_ref,f.owner.checkpoint_ref);assert.equal((await update(f,null,{},'s2')).reason,'stale_checkpoint_revision');assert.deepEqual(f.store.read(),before);});
test('REL-RUNTIME-002: reopen compaction restart and model changes never allocate another adoption identity',()=>{for(const execution of ['reopen','compact','restart','model-switch','subagent']){const f=fixture();f.args.execution=execution;assert.deepEqual(resolveRuntime(f.args),f.owner);}});
test('REL-RUNTIME-003: identity provenance rejects every prohibited transient derivation, not spelling',()=>{for(const identity_basis of ['chat','thread','task','session','turn','process','model','timestamp','random_entry','temporary_directory']){const f=fixture();f.args.binding.runtimes[0].identity_basis=identity_basis;f.args.observation.identity_basis=identity_basis;assert.equal(resolveRuntime(f.args).state,'UNKNOWN');}const f=fixture();renameRuntime(f,'contains-session-word');assert.equal(resolveRuntime(f.args).state,'RESOLVED');});
test('REL-RUNTIME-004: missing ambiguous inactive or unproven mappings never manufacture an owner',()=>{for(const mutate of [f=>f.args.binding.runtimes=[],f=>f.args.binding.runtimes.push(clone(f.args.binding.runtimes[0])),f=>f.args.binding.runtimes[0].status='revoked',f=>delete f.args.observation,f=>{f.args.binding.runtimes[0].owned_scope+="/fixture-uid";},f=>f.args.observation.origin='model_assertion',f=>delete f.args.binding.runtimes[0].identity_decision]){const f=fixture();mutate(f);assert.equal(resolveRuntime(f.args).state,'UNKNOWN');}});
const child=(f,expected,session)=>new Promise((resolve,reject)=>{const p=spawn(process.execPath,['tools/fixtures/runtime-checkpoint-store.cjs',f.root,JSON.stringify(expected),session],{stdio:['ignore','pipe','pipe']});let out='',err='';p.stdout.on('data',s=>out+=s);p.stderr.on('data',s=>err+=s);p.on('error',reject);p.on('close',code=>code===0?resolve(JSON.parse(out)):reject(Error(err)));});
test('REL-RUNTIME-005: two real writer processes preserve one successor and reject a stale writer',async t=>{const f=storage(t);await update(f,null,verify);const results=await Promise.all([child(f,1,'s1'),child(f,1,'s2')]);assert.equal(results.filter(r=>r.state==='COMMITTED').length,1);assert.equal(f.store.read().revision,2);assert.equal(f.store.read().failures.length,1);assert.ok(validCheckpoint(f.store.read(),f.owner));});
test('REL-RUNTIME-006: concurrent first initialization produces exactly one current checkpoint',async t=>{const f=storage(t),r=await Promise.all([child(f,null,'s1'),child(f,null,'s2')]);assert.equal(r.filter(x=>x.state==='COMMITTED').length,1);assert.equal(f.store.read().revision,1);assert.equal(readdirSync(f.root).filter(x=>x==='current.json').length,1);});
test('REL-RUNTIME-007: session B cannot replay A context request or action evidence',()=>{const req=admission();assert.equal(engine.evaluate('pre-effect',req).decision,'allow');for(const key of ['session','request_scope','action_scope']){const stale=clone(req);stale.context[key]='different';assert.equal(engine.evaluate('pre-effect',stale).decision,'unknown');}const transport=clone(req);transport.request_id='another-call-same-authorized-action';transport.maintenance_observation=require('./fixtures/machine.cjs').normalMode(transport);assert.equal(engine.evaluate('pre-effect',transport).decision,'allow');});
test('REL-RUNTIME-008: checkpoint or mapping movement invalidates all effectful admission paths',()=>{for(const key of ['checkpoint_ref','checkpoint_revision','mapping_revision']){const req=admission();req.context[key]='changed';for(const command of ['pre-effect','post-effect','completion','delegate','recovery'])assert.equal(engine.evaluate(command,req).decision,'unknown');}});
for(const [i,phase,exit] of [[9,'staged',71],[10,'committed',72]])test(`REL-RUNTIME-${String(i).padStart(3,'0')}: abrupt process exit ${phase} preserves a complete recoverable checkpoint`,async t=>{const f=storage(t);await update(f,null,verify);const r=spawnSync(process.execPath,['tools/fixtures/runtime-checkpoint-store.cjs',f.root,'1','crashed',phase],{encoding:'utf8'});assert.equal(r.status,exit,r.stderr);const c=f.store.read();assert.equal(c.revision,phase==='staged'?1:2);assert.equal(validCheckpoint(c,f.owner),true);assert.equal((await update(f,c.revision)).reason,'contested_writer');rmSync(join(f.root,'writer.lock'),{recursive:true});assert.equal((await update(f,c.revision,{attempt:{id:'recovered'}},'s2')).state,'COMMITTED');});
test('REL-RUNTIME-011: downloaded unverified or failed target never replaces verified baseline',async t=>{const f=storage(t);await update(f,null,verify);await update(f,1,{facts:{available_commit:sha('b'),downloaded_commit:sha('b'),target_commit:sha('b')},failure:{id:'target-failed'}});assert.equal(f.store.read().verified_commit,sha('a'));assert.equal(f.store.read().target_commit,sha('b'));assert.equal((await update(f,2,{verification:{...verify.verification,commit:sha('b'),criteria_passed:false}})).reason,'verification_incomplete');assert.equal(f.store.read().revision,2);});
test('REL-RUNTIME-012: other workspaces and genuinely distinct runtime boundaries remain isolated',()=>{for(const mutate of [f=>f.args.workspace='Q',f=>f.args.runtime='other',f=>f.args.observation.boundary.authority='foreign']){const f=fixture();mutate(f);assert.equal(resolveRuntime(f.args).state,'UNKNOWN');}const f=fixture();renameRuntime(f,'isolated-worker');f.args.binding.runtimes[0].identity_decision='separately-authorized';f.args.observation.identity_decision='separately-authorized';assert.equal(resolveRuntime(f.args).state,'RESOLVED');});
test('REL-RUNTIME-013: missing coordination blocks mutation without a fallback checkpoint',async()=>{assert.equal((await transitionCheckpoint({store:{},resolve:()=>fixture().owner,session:'s',change:{}})).reason,'safe_coordination_unavailable');});
test('REL-RUNTIME-014: stale mapping writer cannot publish under a reassigned authority',async t=>{const f=storage(t);await update(f,null,verify);f.owner.mapping_revision='mapping-2';assert.equal((await update(f,1)).reason,'stale_mapping');assert.equal(f.store.read().revision,1);});
test('REL-RUNTIME-015: source routing and interface distribute the same neutral ownership invariant',()=>{const read=p=>JSON.parse(readFileSync(new URL('../dist/'+p,import.meta.url),'utf8'));const bootstrap=readFileSync(new URL('../dist/bootstrap.md',import.meta.url),'utf8');assert.match(bootstrap,/<a id="runtime-01"><\/a>\n\n#### RUNTIME-01/);assert.match(bootstrap,/MUST resolve to exactly one authoritative logical current adoption checkpoint/);assert.equal(readBootstrapRelease().release,'1.0.0');assert.ok(require('./evidence/reference/request-interface.json').enforcement.input.events.prompt.includes('chat'));for(const command of ['entry','interaction'])assert.equal(engine.evaluate(command,{format:1,request_id:'fixture',scope:{classification:'known',request:['information']}}).decision,'unknown');});
test('REL-RUNTIME-016: pending native observations preserve the verified adoption checkpoint',async t=>{
 const f=storage(t);
 f.owner.installation_uid='installation-fixture';
 assert.equal((await update(f,null,verify)).state,'COMMITTED');
 const next=sha('b'),event_ref='genuine-event-fixture',reference='native-verification-fixture';
 const facts={effective:'verified',dispatch:'pending',handler:'pending',checkpoint:'pending',edition:'verified',receiver:'pending'};
 const native_verification={installation_uid:f.owner.installation_uid,commit:next,session_ref:'session-fixture',
   event_ref,reference,facts,resumption:'Observe the next eligible native event.'};
 assert.equal((await update(f,1,{facts:{target_commit:next},native_verification})).state,'COMMITTED');
 assert.equal(f.store.read().verified_commit,sha('a'));
 const verification={...verify.verification,commit:next,native_required:true,native_event_ref:event_ref,native_verification_ref:reference};
 assert.equal((await update(f,2,{verification})).reason,'native_verification_pending');
 assert.equal(f.store.read().native_verification.resumption,native_verification.resumption);
 const observed={...native_verification,facts:Object.fromEntries(Object.keys(facts).map(key=>[key,'verified'])),resumption:null};
 assert.equal((await update(f,2,{native_verification:observed,verification:{...verification,native_event_ref:'wrong-event'}})).reason,
   'native_verification_pending');
 assert.equal((await update(f,2,{native_verification:observed,verification})).state,'COMMITTED');
 assert.equal(f.store.read().verified_commit,next);
});
