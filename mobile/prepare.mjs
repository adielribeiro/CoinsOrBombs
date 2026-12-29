import { access, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const platform = process.argv[2];
if (!['android','ios'].includes(platform)) throw new Error('Use android ou ios.');
if (platform === 'ios' && process.platform !== 'darwin') throw new Error('iOS requer macOS com Xcode.');
const root = fileURLToPath(new URL('../', import.meta.url));
const mobile = fileURLToPath(new URL('./', import.meta.url));
const version = JSON.parse(await readFile(new URL('../package.json', import.meta.url))).version;
const localVersion = JSON.parse(await readFile(new URL('./package.json', import.meta.url))).version;
if (version !== localVersion) throw new Error('Atualize a versão mobile junto com o package.json raiz.');
function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio:'inherit', shell:process.platform === 'win32' });
  if (result.status !== 0) process.exit(result.status || 1);
}
run('npm',['run','build'],root);
let exists = true;
try { await access(new URL('./' + platform, import.meta.url)); } catch { exists = false; }
if (!exists) run('npx',['--no-install','cap','add',platform],mobile);
run('npx',['--no-install','cap','sync',platform],mobile);
if (platform === 'android') {
  const manifest = new URL('./android/app/src/main/AndroidManifest.xml', import.meta.url);
  const text = await readFile(manifest,'utf8');
  const updated = text.replace(/<activity\b[^>]*android:name="\.MainActivity"[^>]*>/, tag => {
    if (/android:screenOrientation=/.test(tag)) return tag.replace(/android:screenOrientation="[^"]*"/,'android:screenOrientation="sensorLandscape"');
    return tag.replace(/>$/, ' android:screenOrientation="sensorLandscape">');
  });
  if (!updated.includes('android:screenOrientation="sensorLandscape"')) throw new Error('MainActivity não encontrada no manifest.');
  await writeFile(manifest,updated);
  const gradle = new URL('./android/app/build.gradle', import.meta.url);
  const source = await readFile(gradle,'utf8');
  const versionCode = version.split('.').reduce((value, number) => value * 100 + Number(number), 0);
  await writeFile(gradle, source.replace(/versionName\s+"[^"]+"/, 'versionName "' + version + '"').replace(/versionCode\s+\d+/, 'versionCode ' + versionCode));
} else {
  const plist = new URL('./ios/App/App/Info.plist', import.meta.url);
  const text = await readFile(plist,'utf8');
  // Permite as duas orientações paisagem também no iPad.
  const updated = text.replace(/(<key>UISupportedInterfaceOrientations(?:~ipad)?<\/key>\s*)<array>[\s\S]*?<\/array>/g,
    '$1<array><string>UIInterfaceOrientationLandscapeLeft</string><string>UIInterfaceOrientationLandscapeRight</string></array>');
  await writeFile(plist,updated);
  const project = new URL('./ios/App/App.xcodeproj/project.pbxproj', import.meta.url);
  const config = await readFile(project, 'utf8');
  const buildNumber = version.split('.').reduce((value, number) => value * 100 + Number(number), 0);
  await writeFile(project, config.replace(/MARKETING_VERSION = [^;]+;/g, 'MARKETING_VERSION = ' + version + ';')
    .replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, 'CURRENT_PROJECT_VERSION = ' + buildNumber + ';'));
}
