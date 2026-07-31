import fs from 'node:fs';
import path from 'node:path';

const projectArg = process.argv[process.argv.indexOf('--project') + 1];
if (!projectArg || projectArg.startsWith('--')) { console.error('Usage: --project <dir>'); process.exit(2); }
const project = path.resolve(projectArg);
const fail = (message) => { console.error(`FAIL ${message}`); process.exit(1); };
const readJson = (relative) => {
  const target = path.join(project, relative);
  if (!fs.existsSync(target)) fail(`missing ${relative}`);
  try { return JSON.parse(fs.readFileSync(target, 'utf8')); } catch (error) { fail(`${relative} invalid JSON: ${error.message}`); }
};
const shots = readJson('storyboard/shot-map.json');
const state = readJson('storyboard/confirmation-state.json');
const legalStates = ['input-ready','models-confirmed','storyboard-confirmed','trial-generated','trial-confirmed','keyframes-complete','keyframes-confirmed','videos-complete'];
if (!legalStates.includes(state.state) || typeof state.confirmedByUser !== 'boolean' || !state.timestamp || !state.confirmationEvidence) fail('invalid confirmation-state contract');
const keyManifest = readJson('keyframe-prompts/manifest.json');
const videoManifest = readJson('video-prompts/manifest.json');
if (legalStates.indexOf(state.state) < legalStates.indexOf('trial-generated') && keyManifest.length) fail('keyframe artifacts exist before trial-generated');
if (legalStates.indexOf(state.state) < legalStates.indexOf('keyframes-confirmed') && videoManifest.length) fail('video artifacts exist before keyframes-confirmed');
if (keyManifest.length !== shots.length || videoManifest.length !== shots.length) fail('manifest coverage mismatch');
const batchText = (dir) => fs.readdirSync(path.join(project, dir)).filter((name) => /^batch-.*\.md$/.test(name)).sort().map((name) => fs.readFileSync(path.join(project, dir, name), 'utf8')).join('\n');
const keyText = batchText('keyframe-prompts');
const videoText = batchText('video-prompts');
for (const [index, shot] of shots.entries()) {
  const key = keyManifest[index];
  const video = videoManifest[index];
  if (key.id !== shot.id || video.id !== shot.id) fail(`${shot.id} manifest sequence mismatch`);
  for (const record of [key, video]) {
    if (JSON.stringify(record.sceneTexts) !== JSON.stringify(shot.sceneTexts) || JSON.stringify(record.textMappings) !== JSON.stringify(shot.textMappings)) fail(`${shot.id} scene text parity mismatch`);
  }
  for (const required of ['style','scene','typography','negative']) if (!key.promptFields.includes(required)) fail(`${shot.id} keyframe manifest missing ${required}`);
  for (const required of ['firstFrame','camera','objectMotion','depthFocus','endState','textLock','negative']) if (!video.promptFields.includes(required)) fail(`${shot.id} video manifest missing ${required}`);
  if (![4,6,8].includes(video.duration)) fail(`${shot.id} video duration must be 4/6/8`);
  if (video.duration !== shot.recommendedDuration) fail(`${shot.id} video duration ${video.duration} does not match recommendedDuration ${shot.recommendedDuration}`);
  if (!keyText.includes(`## ${shot.id} ·`) || !videoText.includes(`## ${shot.id} ·`)) fail(`${shot.id} missing batch block`);
  for (const token of shot.sceneTexts) if (!keyText.includes(token) || !videoText.includes(token)) fail(`${shot.id} missing exact scene text ${token}`);
}
for (const token of ['**GPT Image 编辑提示词：**','**GPT Image 从头生成提示词：**','文字排版规则','不要旁白字幕']) if (!keyText.includes(token)) fail(`keyframe prompts missing ${token}`);
for (const token of ['**Omni Flash 完整提示词：**','严格首帧','一个连续运镜','对象运动','景深视差','稳定终帧','文字锁定','禁止闪烁漂移乱码数字跳变','不要旁白字幕']) if (!videoText.includes(token)) fail(`video prompts missing ${token}`);
for (const [index, shot] of shots.entries()) {
  const start = videoText.indexOf(`## ${shot.id} ·`);
  const end = index + 1 < shots.length ? videoText.indexOf(`## ${shots[index + 1].id} ·`, start) : videoText.length;
  const block = videoText.slice(start, end);
  const durationContract = `镜头时长：${shot.recommendedDuration} 秒，必须输出完整 ${shot.recommendedDuration} 秒视频。`;
  if (!block.includes(durationContract)) fail(`${shot.id} missing explicit video duration contract: ${durationContract}`);
  if (!block.includes('包含在镜头总时长内，不得额外延长输出')) fail(`${shot.id} stable end must be included in total duration, not added after it`);
}
console.log(`PASS prompts shots=${shots.length} keyframes=${keyManifest.length} videos=${videoManifest.length} scene-text=100% text-lock=100%`);
