import { cp, rm, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const local = new URL('./', import.meta.url);
const rootVersion = JSON.parse(await readFile(new URL('../package.json', import.meta.url))).version;
const nativeVersion = JSON.parse(await readFile(new URL('package.json', local))).version;
if (rootVersion !== nativeVersion) throw new Error('Atualize a versão desktop junto com o package.json raiz.');
const result = spawnSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
if (result.status !== 0) process.exit(result.status || 1);
await rm(new URL('game/', local), { recursive: true, force: true });
await cp(new URL('../dist/', import.meta.url), new URL('game/', local), { recursive: true });
