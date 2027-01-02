import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles/app.css', import.meta.url), 'utf8');
const settings = await readFile(new URL('../src/ui/SettingsPanel.jsx', import.meta.url), 'utf8');

test('menus com conteúdo variável usam um corpo rolável separado das ações', () => {
  const saves = app.slice(app.indexOf('{showSaves && ('), app.indexOf('{mostrarPaineisFinais && ('));
  assert.match(saves, /className="menu-modal-body saves-list"/);
  assert.match(saves, /<\/div>\s*<form\s+className="saves-new"/);
  assert.match(saves, /\) : apagando \? \(/, 'exclusão substitui as ações normais');
  assert.match(app, /className="menu-modal-body language-list"/);
  assert.match(app, /className="menu-modal-body lobby-modal-body"/);
  assert.match(app, /className="menu-modal-body">\s*<div className="biome-select-grid"/);
  assert.match(app, /className="menu-modal-body">\s*<section className="menu-info-card"/);
  assert.match(settings, /className="menu-modal-body"/);
});

test('somente o miolo dos modais pode encolher: filhos inteiros e rodapé no fluxo', () => {
  const body = css.match(/\.menu-modal-body\s*\{([^}]+)\}/)[1];
  assert.match(body, /flex:\s*0 1 auto/);
  assert.match(body, /min-height:\s*0/);
  assert.match(body, /overflow-y:\s*auto/);
  assert.match(css, /\.menu-modal-body > \*\s*\{\s*flex:\s*none/);
  assert.match(css, /\.menu-settings-modal > :not\(\.menu-modal-body\)[\s\S]*?\{ flex: none/);
  const actions = css.match(/\.modal-actions,\s*\.biome-select-actions,\s*\.settings-actions\s*\{([^}]+)\}/)[1];
  assert.doesNotMatch(actions, /position:\s*(sticky|absolute|fixed)/);
  assert.match(actions, /flex:\s*none/);
  assert.match(css, /\.menu-settings-modal \.menu-modal-body\s*\{\s*flex:\s*0 0 auto;\s*max-height:\s*none;\s*overflow:\s*visible/);
});
