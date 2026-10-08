import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

// Explicit transitive inputs of acceptance, its suites and the reviewed generator.
// Historical comparisons consume explicitly trusted portable content; ancestry is never required.
export const testFiles = [
  'tools/operations-portability.test.mjs',
  'tools/ticket-rules.test.mjs',
  'tools/knowledge-workflow.test.mjs',
  'tools/context-acquisition.test.mjs',
  'tools/knowledge-currency.test.mjs',
  'tools/knowledge-profiles.test.mjs',
  'tools/context-runtime.test.mjs',
  'tools/session-turn-storage.test.mjs',
  'tools/context-controller.test.mjs',
  'tools/runtime-feedback.test.mjs',
  'tools/action-reconciliation.test.mjs',
  'tools/session-guidance.test.mjs',
  'tools/runtime-declaration.test.mjs',
  'tools/native-delivery-plan.test.mjs',
  'tools/runtime-rendering.test.mjs',
  'tools/runtime-framework.test.mjs',
  'tools/current-state.test.mjs',
  'tools/neutrality.test.mjs',
  'tools/runtime-coordination.test.mjs',
  'tools/oop-runtime-adapter-installation.test.mjs',
  'tools/installation-contract.test.mjs',
  'tools/runtime-checkpoint.test.mjs',
  'tools/effect-boundary.test.mjs',
  'tools/installation-lifecycle.test.mjs',
  'tools/install-plan.test.mjs',
  'tools/bootstrap-language.test.mjs',
  'tools/enforcement.test.mjs',
  'tools/reference-engine.test.mjs',
  'tools/release.test.mjs',
  'tools/prune-artifacts.test.mjs',
  'tools/producer-safety.test.mjs',
  'tools/organizational-scenarios.test.mjs',
  'tools/routing-coordination.test.mjs',
  'tools/efficiency-regression.test.mjs',
  'tools/genesis.test.mjs',
  'tools/remote-entry.test.mjs',
];

export const inputs = [
  ...testFiles,
  'release.json',
  'tools/verify-release.mjs',
  'tools/checkout-backend.cjs',
  'tools/presentation-policy.cjs',
  'tools/operations-portability.mjs',
  'tools/schemas/runtime-configuration.schema.json',
  'tools/ticket-rules.cjs',
  'tools/fixtures/context-session.cjs',
  'tools/fixtures/request-runtime.mjs',
  'tools/fixtures/filesystem.cjs',
  'tools/fixtures/knowledge.cjs',
  'tools/mandatory-source.cjs',
  'tools/knowledge-profiles.mjs',
  'tools/knowledge-records.cjs',
  'tools/knowledge-workflow.cjs',
  'tools/runtime-guidance.cjs',
  'tools/templates/runtime-configuration.json',
  'tools/fixtures/native-context-adapter.cjs',
  'examples/oop-runtime-adapter-example.json',
  'tools/runtime-paths.cjs',
  'tools/context-controller.cjs',
  'tools/context-runtime.cjs',
  'tools/context-acquisition.cjs',
  'tools/context-contract.mjs',
  'tools/context-reconciliation.cjs',
  'tools/runtime-instructions.cjs',
  'tools/runtime-feedback.cjs',
  'tools/runtime-action.cjs',
  'tools/requirement-matrix.mjs',
  'tools/current-state.mjs',
  'tools/native-delivery-plan.mjs',
  'tools/runtime-rendering.cjs',
  'tools/fixtures/oop-runtime-adapter.cjs',
  'tools/runtime-declaration.cjs',
  'tools/runtime-observations.cjs',
  'tools/runtime-framework.cjs',
  'tools/oop-runtime-adapter-installation.cjs',
  'tools/templates/oop-reference-adapter.js',
  'tools/fixtures/neutrality-terms.json',
  'tools/fixtures/controller-budgets.json',
  'tools/templates/oop-request-adapter.js',
  'tools/installation-contract.cjs',
  'tools/fixtures/native-configuration.cjs',
  'tools/fixtures/machine.cjs',
  'tools/schemas/installation-identity.schema.json',
  'tools/runtime-coordination.cjs',
  'tools/module-semantics.mjs',
  'tools/runtime-checkpoint.cjs',
  'tools/fixtures/runtime-checkpoint-store.cjs',
  'tools/installation-lifecycle.cjs',
  'tools/schemas/installation-state.schema.json',
  'tools/schemas/enforcement-install.schema.json',
  'tools/enforcement-install.cjs',
  'tools/install-plan.cjs',
  'tools/enforcement-engine.mjs',
  'tools/enforcement-contract.mjs',
  'tools/enforcement-adapter.cjs',
  'tools/enforcement.md',
  'PROTOCOL.md',
  'tools/release-plan.mjs',
  'tools/release-review.json',
  'tools/generate-release.mjs',
  'tools/bootstrap-document.mjs',
  'tools/bootstrap-contracts.cjs',
  'tools/brief-plan.mjs',
  'tools/brief-render.cjs',
  'tools/brief-preamble.cjs',
  'tools/handoff-package.cjs',
  'tools/release-engine.mjs',
  'tools/accept-release.mjs',
  'tools/acceptance-observations.json',
  'tools/fixtures/language-policy.txt',
  'tools/reference-engine.mjs',
  'tools/schema-profile.mjs',
  'tools/schemas/contract.schema.json',
  'tools/evidence/release-traceability.json',
  'README.md',
  'examples.md',
  'CHANGELOG.md',
  'tools/README.md',
  '.gitignore',
  '.gitattributes',
  'tools/prune-artifacts.mjs',
  'tools/fixtures/catalog.json',
  'tools/fixtures/procedures.json',
  'tools/fixtures/operations-access.json',
  'tools/fixtures/incomplete-entry.json',
  'tools/acceptance-inputs.mjs',
  '.github/workflows/producer-tests.yml',
  'tools/genesis.mjs',
  'tools/fixtures/organizational-scenarios.json',
  'tools/maintainer-report-scenarios.md',
  'tools/maintainer-workflow.test.mjs',
  'tools/validate-maintainer-report.mjs',
  'tools/validate-maintainer-report.test.mjs',
  'tools/efficiency-regression.mjs',
];
export const expectedObservations = Object.entries(JSON.parse(readFileSync(new URL('./acceptance-observations.json', import.meta.url), 'utf8')))
  .flatMap(([family, ids]) => ids.map(id => family + '-' + String(id).padStart(3, '0')));
export const referenceRoot = 'tools/evidence/reference/';
export const referencePath = relative => referenceRoot + relative;
export function subjects(root) {
  const files = directory => readdirSync(join(root, directory), { withFileTypes: true }).flatMap(item =>
    item.isDirectory() ? files(`${directory}/${item.name}`) : [`${directory}/${item.name}`]);
  const referenceFiles = [...files(referencePath('modules')), ...files(referencePath('details')), referencePath('routing.json'), referencePath('request-interface.json')];
  return [...files('dist').filter(path => (path.endsWith('.json') || ['dist/oop-controller.js','dist/operations/oop-knowledge.js','dist/operations/oop-ticket.js'].includes(path) || path.startsWith('dist/templates/') || path.startsWith('dist/brief/') || path==='dist/bootstrap.md')), ...referenceFiles, ...inputs].sort();
}
export const identify = (root, paths) => Object.fromEntries(paths.map(path => [path,
  `sha256:${createHash('sha256').update(readFileSync(join(root, path))).digest('hex')}`]));

// The current role-separated document structure is mandatory at every checkpoint.
export function protocolSource(text) {
  const normalized = text.replace(/\r\n/g, '\n');
  const runtime = '# Rules for the runtime';
  const maintainer = '# Rules for the maintainer';
  const lines = normalized.split('\n');
  const runtimeCount = lines.filter(line => line === runtime).length;
  const maintainerCount = lines.filter(line => line === maintainer).length;
  {
    if (runtimeCount !== 1 || maintainerCount !== 1) throw new Error('Missing or duplicate required role heading');
    const title = '# Cross-Tool Organization Orchestration Protocol\n\n';
    const runtimeOffset = normalized.indexOf('\n\n' + runtime + '\n\n');
    if (!normalized.startsWith(title) || runtimeOffset < title.length - 2) {
      throw new Error('Malformed runtime section or heading order');
    }
    const offset = normalized.indexOf('\n\n' + maintainer + '\n');
    if (offset < normalized.indexOf(runtime) || !normalized.slice(offset + maintainer.length + 3).trim()) {
      throw new Error('Malformed maintainer section or heading order');
    }
    const source = title + normalized.slice(runtimeOffset + runtime.length + 4, offset);
    if (!source.slice(source.indexOf('\n\n') + 2).trim()) throw new Error('Empty runtime section');
    return source;
  }

}

// Source allocation uses logical lines; published locators name actual document lines.
export function protocolSourceLocator(start, end, document) {
  protocolSource(document);
  const offset = document.replace(/\r\n/g, '\n').split('\n').indexOf('# Rules for the runtime');
  return `lines:${start <= 2 ? start : start + offset}-${end <= 2 ? end : end + offset}`;
}

// Validate the fixed producer inventory independently of report suites.
export function completeProducerObservations(run, observations) {
  const ids = observations.map(item => item.id);
  return run.status === 0 && ids.length === expectedObservations.length && new Set(ids).size === ids.length &&
    expectedObservations.every(id => ids.includes(id)) && observations.every(item => item.actual === 'passed') &&
    /^# fail 0$/m.test(run.stdout) && new RegExp(`^# tests ${expectedObservations.length}$`, 'm').test(run.stdout);
}
