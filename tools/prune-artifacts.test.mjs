import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pruneArtifacts } from './prune-artifacts.mjs';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'oop-prune-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const directory of ['modules', 'details']) mkdirSync(join(root, 'dist', directory), { recursive: true });
  const write = path => writeFileSync(join(root, path), '{}\n');
  mkdirSync(join(root,'dist','procedures'));
  const expected = ['dist/bootstrap.md'];
  expected.forEach(write);
  return { root, write, expected };
}

test('REL-TOOL-001: removed or renamed modules lose both old generated artifacts', t => {
  const { root, write, expected } = fixture(t);
  for (const directory of ['modules', 'details']) write(`dist/${directory}/old.json`);
  write('dist/routing.json');
  write('dist/entry.json');
  write('dist/installation-contract.json');
  write('dist/enforcement-install.json');
  assert.deepEqual(pruneArtifacts(root, expected).sort(), ['dist/details/old.json', 'dist/enforcement-install.json', 'dist/entry.json', 'dist/installation-contract.json', 'dist/modules/old.json', 'dist/routing.json']);
  for(const directory of ['modules','details'])assert.ok(!existsSync(join(root,'dist',directory)));
  for (const path of expected) assert.ok(existsSync(join(root, path)));
  assert.deepEqual(pruneArtifacts(root, expected), []);
});
test('REL-TOOL-002: cleanup preserves files outside the generated JSON boundary', t => {
  const { root, write, expected } = fixture(t);
  for (const path of ['dist/modules/notes.md', 'dist/details/notes.txt', 'dist/bootstrap.md']) write(path);
  mkdirSync(join(root, 'dist/modules/archive'));
  assert.deepEqual(pruneArtifacts(root, expected), []);
  assert.ok(existsSync(join(root, 'dist/modules/notes.md')));
  assert.ok(existsSync(join(root, 'dist/bootstrap.md')));
});
test('REL-TOOL-003: incomplete generation prevents all orphan deletion', t => {
  const { root, write, expected } = fixture(t);
  write('dist/modules/old.json');
  assert.throws(() => pruneArtifacts(root, [...expected, 'dist/enforcement-install.json']));
  assert.ok(existsSync(join(root, 'dist/modules/old.json')));
});
test('REL-TOOL-004: unsafe inventory and empty allocation fail before deletion', t => {
  const { root, write, expected } = fixture(t);
  write('dist/modules/old.json');
  assert.throws(() => pruneArtifacts(root, [...expected, 'dist/details/../entry.json']));
  assert.throws(() => pruneArtifacts(root, ['dist/entry.json']));
  assert.ok(existsSync(join(root, 'dist/modules/old.json')));
});
