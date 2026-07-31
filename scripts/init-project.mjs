import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, value, index, all) => {
  if (value.startsWith('--')) pairs.push([value.slice(2), all[index + 1]]);
  return pairs;
}, []));
if (!args.project || !args.script) {
  console.error('Usage: node init-project.mjs --project <dir> --script <script.md>');
  process.exit(2);
}
const project = path.resolve(args.project);
const sourceScript = path.resolve(args.script);
if (!fs.existsSync(sourceScript) || !fs.statSync(sourceScript).isFile()) {
  console.error(`FAIL script not found: ${sourceScript}`);
  process.exit(1);
}
if (fs.existsSync(project)) {
  console.error(`FAIL project already exists: ${project}`);
  process.exit(1);
}
const skillRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dirs = ['input', 'style', 'storyboard', 'keyframe-prompts', 'video-prompts', 'review'];
try {
  fs.mkdirSync(project, { recursive: false });
  for (const dir of dirs) fs.mkdirSync(path.join(project, dir));
  fs.copyFileSync(sourceScript, path.join(project, 'input/script.md'), fs.constants.COPYFILE_EXCL);
  fs.copyFileSync(path.join(skillRoot, 'assets/风格提示词.md'), path.join(project, 'style/风格提示词.md'), fs.constants.COPYFILE_EXCL);
  fs.copyFileSync(path.join(skillRoot, 'assets/风格板.png'), path.join(project, 'style/风格板.png'), fs.constants.COPYFILE_EXCL);
  const state = { state: 'input-ready', confirmedByUser: false, timestamp: new Date().toISOString(), confirmationEvidence: 'Project initialized; no user confirmation recorded.' };
  fs.writeFileSync(path.join(project, 'storyboard/confirmation-state.json'), `${JSON.stringify(state, null, 2)}\n`, { flag: 'wx' });
  console.log(`PASS initialized ${project}`);
} catch (error) {
  console.error(`FAIL initialization: ${error.message}`);
  process.exit(1);
}
