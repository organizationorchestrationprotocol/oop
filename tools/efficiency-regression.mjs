// Producer-only byte comparisons. Evidence is supplied explicitly; no consumer authority.
import { createHash } from 'node:crypto';
import { contractAnchors, parseContract } from './bootstrap-contracts.cjs';
import { protocolSource, referenceRoot, referencePath } from './acceptance-inputs.mjs';
import { stableContractIDs } from './genesis.mjs';
export const digest = value => `sha256:${createHash('sha256').update(value).digest('hex')}`;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const bytes = value => Number.isSafeInteger(value) && value >= 0;
export const scenarioDefinitions = [
  ['fresh_install','full_install',false,false], ['enabled_workspace','interaction',true,false],
  ['ordinary_g0','information',false,false], ['authorized_durable_write','durable_write',false,false],
  ['due_update','due_update',true,false], ['context_loss','context_loss',true,true],
  ['interrupted_setup','interrupted_setup',true,true],
];

// Bind the actual executed harness and mechanisms, never merely a method label.
export function measurementMethod(script, mechanisms = []) {
  const normalized = script.replace(/\r\n/g, '\n');
  const start = normalized.indexOf('const overhead=');
  const end = normalized.indexOf('const identities=identify(subjects());', start);
  if (start < 0 || end < 0) throw new Error('Unrecognized measurement harness');
  return digest(JSON.stringify([normalized.slice(start, end), ...mechanisms.map(s => s.replace(/\r\n/g, '\n'))]));
}

export function readMeasurementMethod(read) {
  const script=read('tools/accept-release.mjs');
  const mechanisms=[read('tools/release-engine.mjs'),read('tools/reference-engine.mjs')];
  if(script.includes('const measurements=scenarioDefinitions.map('))mechanisms.push(read('tools/efficiency-regression.mjs'));
  if(script.includes('captureRequestContext('))mechanisms.push(read('tools/efficiency-regression.mjs'),read('tools/fixtures/request-runtime.mjs'));
  return measurementMethod(script,mechanisms);
}

const procedureArtifacts={
  bootstrap:['dist/bootstrap.md'],
  adoption:['dist/bootstrap.md'],
  recovery:['dist/brief/entities/response-recovery.js','dist/brief/entities/safe-recovery.js'],
  'operations-portability':['dist/operations/operations-portability.json'],
};
function applicableProcedures(facet) {
  if(['full_install','interrupted_setup'].includes(facet))return ['bootstrap','operations-portability'];
  if(facet==='due_update')return ['adoption','operations-portability'];
  if(facet==='context_loss')return ['recovery','operations-portability'];
  return [];
}
export function readMeasuredProcedure(name, read) {
  return procedureArtifacts[name].map(read);
}
export function measuredProcedureBytes(facet,read) {
  return applicableProcedures(facet).flatMap(name=>readMeasuredProcedure(name,read))
    .reduce((sum,text)=>sum+Buffer.byteLength(text),0);
}

// Count the delivered content once. An acquired view already contains its brief.
export function measuredRequestContext(facet, evidence, read) {
  const {notice, brief, prior_brief: priorBrief, recovered_view: recoveredView} = evidence ?? {};
  if(typeof notice !== 'string' || !notice || typeof brief !== 'string' || !brief ||
      (facet === 'context_loss' ? typeof recoveredView !== 'string' : recoveredView !== undefined))
    throw Error('Missing or unexpected request context evidence');
  if(recoveredView !== undefined && JSON.parse(recoveredView).context?.brief?.text !== brief)
    throw Error('Acquired view does not contain the measured brief');
  const classified = ['information','durable_write'].includes(facet);
  if(classified ? typeof priorBrief !== 'string' || !priorBrief : priorBrief !== undefined)
    throw Error('Missing or unexpected opening brief evidence');
  const notice_bytes = Buffer.byteLength(notice);
  const prior_brief_bytes = Buffer.byteLength(priorBrief ?? '');
  const brief_bytes = Buffer.byteLength(brief);
  const recovered_view_bytes = Buffer.byteLength(recoveredView ?? '');
  const bootstrap_bytes = applicableProcedures(facet).some(name=>name==='bootstrap'||name==='adoption')
    ? Buffer.byteLength(read('dist/bootstrap.md')) : 0;
  const operations_bytes = applicableProcedures(facet).includes('operations-portability')
    ? Buffer.byteLength(read('dist/operations/operations-portability.json')) : 0;
  return {notice_bytes, prior_brief_bytes, brief_bytes, recovered_view_bytes, bootstrap_bytes, operations_bytes,
    selected_governing_bytes:notice_bytes+prior_brief_bytes+(recoveredView === undefined ? brief_bytes : recovered_view_bytes)+bootstrap_bytes+operations_bytes};
}

export function requestMeasurementScope(measurement, sourceIdentity, read) {
  return digest(JSON.stringify([sourceIdentity, measurement.id, measurement.facet, measurement.warm, measurement.loss,
    ...applicableProcedures(measurement.facet).flatMap(name=>readMeasuredProcedure(name,read)).map(digest)]));
}

export function effectiveScope(measurement, readModule, source, readProcedure) {
  // Compare semantic obligations, allowing reviewed moves between modules.
  const clauses = measurement.modules.flatMap(id => readModule(id).contracts.map(c =>
    [c.id, digest(c.semantic_clause)]));
  clauses.sort(([a], [b]) => a.localeCompare(b));
  if (new Set(clauses.map(([id]) => id)).size !== clauses.length) throw new Error('Duplicate scoped clause');
  let coverage = clauses;
  if (source !== undefined) {
    const spans = measurement.modules.flatMap(id => readModule(id).contracts.map(c => {
      const start = source.indexOf(c.semantic_clause);
      if (!c.semantic_clause || start < 0 || source.lastIndexOf(c.semantic_clause) !== start) throw new Error('Unresolved semantic source span');
      return [start, start + c.semantic_clause.length];
    })).sort(([a], [b]) => a - b);
    coverage = [];
    for (const span of spans) {
      const prior = coverage.at(-1);
      if (prior && span[0] < prior[1]) throw new Error('Overlapping semantic source spans');
      if (prior && !source.slice(prior[1], span[0]).trim()) prior[1] = span[1];
      else coverage.push([...span]);
    }
    // Equal source coverage remains comparable after a reviewed contract/module split.
    coverage = { source_identity: digest(source), spans: coverage };
  }
  const procedures=readProcedure?applicableProcedures(measurement.facet).map(readProcedure):null;
  return digest(JSON.stringify({ scenario: [measurement.id, measurement.facet, measurement.warm, measurement.loss], coverage, procedures }));
}

export function verifyPackageBaseline(checkpoint, options = {}) {
  const { readContent, trustedIdentity, selectionEvidence } = options;
  if (!checkpoint) return { status: 'not_verified', reason: 'No previous accepted package checkpoint' };
  try {
    const { path, report, identity } = checkpoint;
    const read = p => { const content=readContent(p); if(typeof content!=='string') throw Error('Missing baseline content: '+p); return content; };
    const require = (condition, reason) => { if (!condition) throw new Error(reason); };
    require(digest(read(path)) === identity && same(JSON.parse(read(path)), report), 'Checkpoint content identity mismatch');
    require(report.report_kind === 'content_checkpoint' && report.candidate_validated === true &&
      report.source_binding?.kind === 'source_content', 'Checkpoint not verified ready');
    require(trustedIdentity === identity && typeof selectionEvidence === 'string' && selectionEvidence.trim(), 'Independent baseline identity/selection evidence required');
    require(digest(JSON.stringify(report.identities)) === report.subject_content_identity, 'Checkpoint subject digest mismatch');
    const inventoryPaths = Object.keys(report.identities);
    const inventory = read('tools/acceptance-inputs.mjs');
    const inputsBlock=/^export const inputs = \[([\s\S]*?)\];/m.exec(inventory)?.[1];
    const testsBlock=/^export const testFiles = \[([\s\S]*?)\];/m.exec(inventory)?.[1];
    const paths=block=>[...block.matchAll(/'([^']+)'/g)].map(([,path])=>path);
    require(typeof inputsBlock==='string' && typeof testsBlock==='string', 'Missing checkpoint inventory declarations');
    const requiredInputs=paths(inputsBlock);
    if(/^\s*\.\.\.testFiles,/m.test(inputsBlock))requiredInputs.push(...paths(testsBlock));
    require(requiredInputs.length > 0 && requiredInputs.every(p => inventoryPaths.includes(p)), 'Incomplete checkpoint input inventory');
    const trace = JSON.parse(read('tools/evidence/release-traceability.json'));
    require(trace.fixture_root===referenceRoot&&trace.modules.every(m=>/^[a-z][a-z-]+$/.test(m.id)&&
      m.context==='modules/'+m.id+'.json'&&m.detail==='details/'+m.id+'.json'), 'Invalid release fixture inventory');
    const distributionPaths = trace.modules.flatMap(m => [referencePath(m.context), referencePath(m.detail)])
      .concat([referencePath('routing.json'),referencePath('request-interface.json'),'dist/bootstrap.md',
        'dist/oop-controller.js','dist/operations/oop-ticket.js','dist/operations/oop-knowledge.js',
        'dist/operations/knowledge-contract.json','dist/operations/operations-binding.json','dist/operations/operations-portability.json']);
    const guide=read('dist/bootstrap.md');
    const release=parseContract(guide,contractAnchors.release);
    require(release.source_binding?.source_identity===report.source_identity,'Invalid bootstrap release binding');
    require(parseContract(guide,contractAnchors.installation).source_binding?.source_identity===report.source_identity,'Invalid installation contract binding');
    const templateManifest=parseContract(guide,contractAnchors.enforcement);
    const activeTemplate=templateManifest.runtime_adapter?.template;
    if(activeTemplate!==undefined){
      require(activeTemplate==='templates/oop-runtime-adapter.js','Unsupported context template path');
      distributionPaths.push('dist/'+activeTemplate);
    }
    if(templateManifest.runtime_adapter?.templates)for(const entry of Object.values(templateManifest.runtime_adapter.templates)){
      const p=typeof entry==='string'?entry:entry?.path;
      require(/^templates\/oop-runtime-adapter\.js$/.test(p),'Unsupported historical template path');distributionPaths.push('dist/'+p);
    }
    const guidanceSchema=templateManifest.runtime_adapter?.configuration_schema;
    if(guidanceSchema!==undefined){require(guidanceSchema==='runtime-configuration.schema.json','Unsupported tool guidance schema');distributionPaths.push('dist/'+guidanceSchema);}
    const dedicated=templateManifest.runtime_adapter?.configuration_template;
    if(dedicated!==undefined){require(dedicated==='templates/runtime-configuration.json','Unsupported dedicated guidance path');distributionPaths.push('dist/'+dedicated);}
    const adapterExample=templateManifest.runtime_adapter.required_example;
    require(adapterExample.reference==='examples/oop-runtime-adapter-example.json'&&adapterExample.resolution==='repository_root','Unsupported adapter example path');
    const briefIndex='dist/brief/index.json';
    const brief=JSON.parse(read(briefIndex));
    require(brief.format===1&&brief.source_binding?.source_identity===report.source_identity,'Invalid brief inventory');
    const entities=Object.entries(brief.entities??{});
    require(entities.length>0&&entities.every(([id])=>/^[a-z][a-z0-9-]*$/.test(id)),'Invalid brief entity locator');
    require(Object.hasOwn(brief.entities??{},'preamble'),'Missing preamble entity');
    const briefFiles=[['dist/brief/render.js',brief.renderer],
      ...entities.map(([id,identity])=>['dist/brief/entities/'+id+'.js',identity])];
    for(const [file,expected] of briefFiles)require(digest(read(file))===expected,'Brief artifact identity mismatch: '+file);
    distributionPaths.push(briefIndex,...briefFiles.map(([file])=>file));
    require(same([...new Set([...requiredInputs, ...distributionPaths])].sort(), inventoryPaths.sort()), 'Checkpoint input inventory mismatch');
    require(Object.entries(report.identities).every(([p, id]) => digest(read(p)) === id), 'Checkpoint input content mismatch');
    const source = protocolSource(read('PROTOCOL.md'));
    require(digest(source) === report.source_identity && report.source_binding.source_identity === report.source_identity &&
      trace.source_identity === report.source_identity, 'Checkpoint source identity mismatch');
    const observations = report.observations;
    const expected=Object.entries(JSON.parse(read('tools/acceptance-observations.json')))
      .flatMap(([family,ids])=>ids.map(id=>family+'-'+String(id).padStart(3,'0')));
    require(expected.length > 0 && observations.length === expected.length &&
      new Set(observations.map(o => o.id)).size === expected.length &&
      expected.every(id => observations.some(o => o.id === id && o.actual === 'passed')), 'Incomplete or duplicate historical observations');
    const summary = report.observation_summary;
    require(summary.total === expected.length && summary.unique === expected.length && summary.passed === expected.length &&
      summary.failed === 0 && summary.skipped === 0 && summary.missing.length === 0 && summary.unexpected.length === 0,
      'Historical observation summary mismatch');
    const tap = read(path.replace('content-checkpoint.json', 'checkpoint-tests.tap'));
    const tapIds = [...tap.matchAll(/^ok \d+ - (REL-[A-Z]+-\d+): .+$/gm)].map(m => m[1]);
    require(!/ # (SKIP|TODO)\b/m.test(tap) && tapIds.length === expected.length && new Set(tapIds).size === expected.length && expected.every(id => tapIds.includes(id)) &&
      new RegExp(`^# tests ${expected.length}$`, 'm').test(tap) && /^# fail 0$/m.test(tap) && /^# skipped 0$/m.test(tap), 'Historical TAP mismatch');
    require(['reviewed_source_allocation','source_content_binding','local_package_and_reference_tests','maintainer_regressions','measured_context_bytes','frozen_subject','frozen_checkout']
      .every(key => report.checks[key] === 'passed'), 'Historical mandatory check failed');
    const maintainerTap=read(path.replace('content-checkpoint.json','checkpoint-maintainer-tests.tap'));
    require(report.maintainer_regression_summary?.passed===true &&
      Number(maintainerTap.match(/^# tests (\d+)$/m)?.[1])===report.maintainer_regression_summary.tests &&
      (maintainerTap.match(/^ok \d+ - /gm)??[]).length===report.maintainer_regression_summary.tests &&
      report.maintainer_regression_summary.tests>0 && /^# fail 0$/m.test(maintainerTap) && /^# skipped 0$/m.test(maintainerTap) &&
      !/^not ok | # (SKIP|TODO)\b/m.test(maintainerTap), 'Incomplete maintainer checkpoint evidence');
    require(['current_content_candidate','initial_content_candidate','verified_revision_candidate'].includes(report.checkpoint_policy), 'Invalid content checkpoint policy');
    require(report.measurements.length === scenarioDefinitions.length, 'Incomplete historical scenarios');
    const method = readMeasurementMethod(read);
    const measurements = scenarioDefinitions.map(([id, facet, warm, loss]) => {
      const matches = report.measurements.filter(m => m.id === id);
      require(matches.length === 1, 'Missing or duplicate historical scenario');
      const m = matches[0];
      require(same([m.facet, m.warm, m.loss], [facet, warm, loss]), 'Historical scenario definition mismatch');
      require(report.measurement_basis==='request_context','Unsupported checkpoint measurement format');
      const measured=measuredRequestContext(facet,m.evidence,read);
      require(Object.entries(measured).every(([key,value])=>m[key]===value) &&
        m.baseline_governing_bytes===Buffer.byteLength(source), 'Request measurement does not match checkpoint evidence');
      return {...m,method_identity:method,scope_identity:requestMeasurementScope(m,report.source_identity,read)};
    });
    return { status: 'verified', content_identity: identity, selection_evidence: selectionEvidence, source_identity: report.source_identity,
      subject_content_identity: report.subject_content_identity, contract_ids:trace.clauses.map(c=>c.contract), measurements };
  } catch (error) { return { status: 'not_verified', reason: error.message }; }
}

export function compareEfficiency({ baseline, measurements, subjectIdentity, dispositions = [], trustedDispositionIdentities = [] }) {
  const results = scenarioDefinitions.map(([id, facet, warm, loss]) => {
    const current = measurements.filter(m => m.id === id);
    const previous = baseline?.measurements?.filter(m => m.id === id) ?? [];
    const result = { scenario: id, measurement_basis: 'selected governing UTF-8 bytes including entry/selector and applicable procedures',
      baseline_evidence: baseline?.content_identity ?? null, baseline_commit: baseline?.record_commit ?? null };
    const unknown = reason => ({ ...result, status: 'not_comparable', reason, previous_release_comparison: 'NOT VERIFIED' });
    if (current.length !== 1 || !bytes(current[0].selected_governing_bytes) ||
      !same([current[0].facet,current[0].warm,current[0].loss], [facet,warm,loss])) return unknown('Missing, duplicate or invalid current scenario');
    const now = current[0];
    result.current_bytes = now.selected_governing_bytes;
    if (baseline?.status !== 'verified') return unknown(baseline?.reason ?? 'Historical baseline not verified');
    if (previous.length !== 1 || !bytes(previous[0].selected_governing_bytes)) return unknown('Missing, duplicate or invalid historical scenario');
    const old = previous[0];
    result.previous_bytes = old.selected_governing_bytes;
    result.method_identity = now.method_identity;
    result.scope_identity = now.scope_identity;
    if (!now.method_identity || old.method_identity !== now.method_identity) return unknown('Measurement methodology changed or unidentified');
    if (!now.scope_identity || old.scope_identity !== now.scope_identity) return unknown('Effective semantic workload changed or unidentified; source/coverage review remains required');
    result.delta_bytes = now.selected_governing_bytes - old.selected_governing_bytes;
    result.ratio = old.selected_governing_bytes === 0 ? null : now.selected_governing_bytes / old.selected_governing_bytes;
    if (result.delta_bytes <= 0) return { ...result, status: 'passed' };
    // Trust anchors must come from separate maintainer review, never from the disposition itself.
    // Production supplies none: no new approval has been granted by this implementation.
    const disposition = dispositions.find(d => trustedDispositionIdentities.includes(digest(JSON.stringify(d))) &&
      d.scenario === id && d.baseline_identity === baseline.content_identity && d.subject_identity === subjectIdentity &&
      d.method_identity === now.method_identity && d.scope_identity === now.scope_identity &&
      d.previous_bytes === old.selected_governing_bytes && d.current_bytes === now.selected_governing_bytes &&
      d.decision === 'authorized_justified_increase' && typeof d.reason === 'string' && d.reason.trim() &&
      d.author && d.reviewer && d.author !== d.reviewer && d.authorized_by && d.review_evidence && d.authorization_evidence);
    return { ...result, status: disposition ? 'justified_regression' : 'unexplained_regression',
      ...(disposition ? { disposition_identity: digest(JSON.stringify(disposition)), disposition } : {}) };
  });
  const invalidCurrent = measurements.length !== scenarioDefinitions.length || results.some(r => r.current_bytes === undefined);
  return { status: invalidCurrent || results.some(r => r.status === 'unexplained_regression') ? 'failed'
    : results.every(r => ['passed','justified_regression'].includes(r.status)) ? 'passed' : 'not_verified',
    readiness_allowed: !invalidCurrent && results.every(r => ['passed','justified_regression'].includes(r.status)),
    comparable: results.filter(r => r.delta_bytes !== undefined).length, results,
    policy: 'Unexplained comparable increases block readiness. Unknown comparability proves neither regression nor improvement and limits comparative readiness until separately reviewed; current conformance remains independent.' };
}
