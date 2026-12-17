import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
test('22 reserved domain boundaries', () =>
  assert.equal(readdirSync(new URL('src/modules/', root)).length, 22));
test('locale keys match', () =>
  assert.deepEqual(
    Object.keys(read('messages/en-MY/common.json')).sort(),
    Object.keys(read('messages/ms-MY/common.json')).sort(),
  ));
test('strict TypeScript and pinned package manager', () => {
  assert.equal(read('tsconfig.json').compilerOptions.strict, true);
  assert.match(read('package.json').packageManager, /^pnpm@\d+\.\d+\.\d+$/);
});
test('preview routes exist', () => {
  for (const s of ['parent', 'kid', 'tv', 'admin'])
    assert.ok(existsSync(new URL(`src/app/${s}/page.tsx`, root)));
});
