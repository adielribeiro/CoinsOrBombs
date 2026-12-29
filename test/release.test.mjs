import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

test('todos os manifests e locks usam a mesma versão', async () => {
  const root = JSON.parse(await readFile(new URL('../package.json', import.meta.url)));
  for (const dir of ['../', '../desktop/', '../mobile/']) {
    const manifest = JSON.parse(await readFile(new URL(dir + 'package.json', import.meta.url)));
    const lock = JSON.parse(await readFile(new URL(dir + 'package-lock.json', import.meta.url)));
    assert.equal(manifest.version, root.version);
    assert.equal(lock.version, root.version);
    assert.equal(lock.packages[''].version, root.version);
  }
});
test('cada fonte referenciada existe no diretório público correto', async () => {
  const cssUrl = new URL('../public/assets/fonts/fonts.css', import.meta.url);
  const css = await readFile(cssUrl, 'utf8');
  const index = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(index, /href="\/assets\/fonts\/fonts\.css"/);
  const files = [...css.matchAll(/url\(['"]?(\.\/[^'")]+)['"]?\)/g)];
  assert.ok(files.length >= 22);
  for (const [, file] of files) await access(new URL(file, cssUrl));
});
