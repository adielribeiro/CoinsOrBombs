import { packager } from '@electron/packager';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('./', import.meta.url));
const results = await packager({
  dir, name: 'CoinsOrBombs', out: fileURLToPath(new URL('./release/', import.meta.url)),
  overwrite: true, asar: true,
  ignore: [/^\/release(?:\/|$)/, /^\/prepare\.mjs$/, /^\/package\.mjs$/, /^\/package-lock\.json$/],
  win32metadata: { CompanyName: 'ArchangelSoft', ProductName: 'CoinsOrBombs' }
});
console.log(results.join('\n'));
