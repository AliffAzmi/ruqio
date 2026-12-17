import { cp, mkdir, readFile, readdir, lstat, readlink, rm, writeFile } from 'node:fs/promises';
import { resolve, relative, isAbsolute, dirname, basename } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const root = process.cwd();
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
if (!/^[a-f0-9]{40}$/.test(commit)) throw new Error('Invalid source commit');
const output = resolve('.cache/release');
const bundle = resolve(output, 'bundle');
await rm(output, { recursive: true, force: true });
await mkdir(bundle, { recursive: true });
await cp('.next/standalone', bundle, { recursive: true, verbatimSymlinks: true });
await cp('.next/static', resolve(bundle, '.next/static'), { recursive: true });
await cp('public', resolve(bundle, 'public'), { recursive: true });
const forbidden =
  /^(\.env(?:\..*)?|\.local|\.git|\.tools|coverage|test-results|playwright-report)$/;
let fileCount = 0;
async function inspect(folder) {
  for (const entry of await readdir(folder)) {
    if (forbidden.test(entry)) throw new Error(`Forbidden artifact entry: ${entry}`);
    const path = resolve(folder, entry);
    const stat = await lstat(path);
    if (stat.isSymbolicLink()) {
      const link = await readlink(path);
      const target = resolve(dirname(path), link);
      if (isAbsolute(link) || relative(bundle, target).startsWith('..'))
        throw new Error('Artifact symlink escapes release');
    } else if (stat.isDirectory()) await inspect(path);
    else if (stat.isFile()) fileCount++;
    else throw new Error('Unsupported artifact entry');
  }
}
await inspect(bundle);
await readFile(resolve(bundle, 'server.js'));
const manifest = {
  sourceCommit: commit,
  nodeVersion: (await readFile('.node-version', 'utf8')).trim(),
  mode: 'production-foundation',
  accountAccessEnabled: false,
  files: fileCount,
};
await writeFile(resolve(bundle, 'ruqio-release.json'), JSON.stringify(manifest, null, 2) + '\n');
const filename = `ruqio-${commit}-linux-x64.tar.gz`;
execFileSync('tar', ['-czf', resolve(output, filename), '-C', bundle, '.']);
const digest = createHash('sha256')
  .update(await readFile(resolve(output, filename)))
  .digest('hex');
await writeFile(resolve(output, `${filename}.sha256`), `${digest}  ${filename}\n`);
await writeFile(
  resolve(output, 'manifest.json'),
  JSON.stringify({ ...manifest, archive: filename, sha256: digest }, null, 2) + '\n',
);
console.log(
  `Packaged ${basename(root)} release ${commit}; ${fileCount} files inspected; SHA-256 recorded.`,
);
