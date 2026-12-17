import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, symlink, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
const packager = resolve('scripts/package-release.mjs');
async function fixture(operation) {
  const root = await mkdtemp(join(tmpdir(), 'ruqio-release-test-'));
  try {
    execFileSync('git', ['init', '--quiet', root]);
    execFileSync(
      'git',
      [
        '-c',
        'user.name=Ruqio fixture',
        '-c',
        'user.email=fixture@example.test',
        'commit',
        '--allow-empty',
        '-m',
        'fixture',
        '--quiet',
      ],
      { cwd: root },
    );
    await mkdir(join(root, '.next/standalone'), { recursive: true });
    await mkdir(join(root, '.next/static'), { recursive: true });
    await mkdir(join(root, 'public'), { recursive: true });
    await writeFile(join(root, '.next/standalone/server.js'), '// synthetic fixture');
    await writeFile(join(root, '.next/static/example.js'), '// synthetic asset');
    await writeFile(join(root, 'public/example.txt'), 'synthetic public asset');
    await writeFile(join(root, '.node-version'), '22.24.0\n');
    await operation(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}
function pack(root) {
  return execFileSync(process.execPath, [packager], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}
test('release contains standalone, static and public assets with a verified source hash', async () =>
  fixture(async (root) => {
    pack(root);
    const manifest = JSON.parse(await readFile(join(root, '.cache/release/manifest.json'), 'utf8'));
    const archive = await readFile(join(root, '.cache/release', manifest.archive));
    assert.equal(createHash('sha256').update(archive).digest('hex'), manifest.sha256);
    assert.match(manifest.sourceCommit, /^[a-f0-9]{40}$/);
    const listing = execFileSync('tar', ['-tzf', join(root, '.cache/release', manifest.archive)], {
      encoding: 'utf8',
    });
    for (const name of [
      'server.js',
      '.next/static/example.js',
      'public/example.txt',
      'ruqio-release.json',
    ])
      assert(listing.includes(name));
  }));
test('release rejects copied environment files before archiving', async () =>
  fixture(async (root) => {
    await writeFile(
      join(root, '.next/standalone/.env.production'),
      'SYNTHETIC_SECRET=must-not-be-published',
    );
    assert.throws(() => pack(root), /Forbidden artifact entry: .env.production/);
  }));
test('release rejects symlinks outside the deployment boundary', async () =>
  fixture(async (root) => {
    await writeFile(join(root, 'outside.txt'), 'synthetic private fixture');
    await symlink(join(root, 'outside.txt'), join(root, '.next/standalone/escape'));
    assert.throws(() => pack(root), /Artifact symlink escapes release/);
  }));
test('release preserves safe relative package links', async () =>
  fixture(async (root) => {
    await symlink('server.js', join(root, '.next/standalone/internal-link'));
    pack(root);
    const manifest = JSON.parse(await readFile(join(root, '.cache/release/manifest.json'), 'utf8'));
    const listing = execFileSync('tar', ['-tzf', join(root, '.cache/release', manifest.archive)], {
      encoding: 'utf8',
    });
    assert(listing.includes('internal-link'));
  }));
