import fs from 'node:fs';
import path from 'node:path';

const projectArg = process.argv[process.argv.indexOf('--project') + 1];
if (!projectArg || projectArg.startsWith('--')) { console.error('Usage: --project <dir>'); process.exit(2); }
const file = path.join(path.resolve(projectArg), 'storyboard/shot-map.json');
const fail = (message) => { console.error(`FAIL ${message}`); process.exit(1); };
if (!fs.existsSync(file)) fail('missing storyboard/shot-map.json');
let shots;
try { shots = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (error) { fail(`invalid JSON: ${error.message}`); }
if (!Array.isArray(shots) || shots.length === 0) fail('shot map must be a non-empty array');
const required = ['id','title','sourceSpan','narration','estimatedNarrationDuration','baseDuration','recommendedDuration','adjustmentReason','concept','visualEvent','cameraFamily','cameraInstruction','sceneTexts','textMappings','redCardUsage','redCardAreaLimit','redTextReason','requiredFields'];
const roles = new Set(['primary-title','giant-number','machine-label','status-label','annotation']);
const textColors = new Set(['ink-black','warm-white','hot-red']);
const carrierColors = new Set(['archival-tan','warm-white','ink-black','halftone-gray','hot-red','mustard']);
const redUses = new Set(['none','alert-state','critical-statistic']);
const reasons = new Set(['按旁白映射','多对象错峰','计数增长','三阶段动作','警报色洗','状态替换']);
const spans = new Set();
for (const [index, shot] of shots.entries()) {
  const expected = `SHOT-${String(index + 1).padStart(3, '0')}`;
  if (shot.id !== expected) fail(`sequence expected ${expected}, got ${shot.id}`);
  for (const key of required) if (!(key in shot)) fail(`${shot.id} missing ${key}`);
  if (!shot.title || !shot.narration || !shot.concept || !shot.visualEvent || !shot.cameraFamily || !shot.cameraInstruction) fail(`${shot.id} has empty semantic field`);
  if (spans.has(shot.sourceSpan)) fail(`${shot.id} duplicate sourceSpan ${shot.sourceSpan}`);
  spans.add(shot.sourceSpan);
  if (![4,6,8].includes(shot.baseDuration) || ![4,6,8].includes(shot.recommendedDuration)) fail(`${shot.id} duration must be 4/6/8`);
  if (shot.estimatedNarrationDuration > 8) fail(`${shot.id} narration exceeds 8s; split the shot`);
  const expectedBase = shot.estimatedNarrationDuration <= 4 ? 4 : shot.estimatedNarrationDuration <= 6 ? 6 : 8;
  if (shot.baseDuration !== expectedBase) fail(`${shot.id} baseDuration mismatch`);
  if (!reasons.has(shot.adjustmentReason)) fail(`${shot.id} invalid adjustmentReason`);
  if (!Array.isArray(shot.sceneTexts) || !Array.isArray(shot.textMappings) || shot.sceneTexts.length !== shot.textMappings.length) fail(`${shot.id} scene text mapping count mismatch`);
  let primaryCount = 0;
  for (const [textIndex, mapping] of shot.textMappings.entries()) {
    for (const key of ['text','carrierId','carrierDescription','isGiantNumber','typographyRole','textColor','carrierColor','lineCount']) if (!(key in mapping)) fail(`${shot.id} mapping ${textIndex} missing ${key}`);
    if (mapping.text !== shot.sceneTexts[textIndex]) fail(`${shot.id} mapping text order mismatch`);
    if (!roles.has(mapping.typographyRole) || !textColors.has(mapping.textColor) || !carrierColors.has(mapping.carrierColor)) fail(`${shot.id} invalid typography enum`);
    if (![1,2].includes(mapping.lineCount) || (mapping.typographyRole === 'annotation' && mapping.lineCount > 2)) fail(`${shot.id} invalid lineCount`);
    if (['primary-title','giant-number'].includes(mapping.typographyRole)) primaryCount += 1;
    if (['ink-black','halftone-gray'].includes(mapping.carrierColor) && mapping.textColor !== 'warm-white') fail(`${shot.id} dark carrier requires warm-white text`);
    if (mapping.carrierColor === 'hot-red' && mapping.textColor !== 'warm-white') fail(`${shot.id} red carrier requires warm-white text`);
  }
  if (primaryCount > 1) fail(`${shot.id} has more than one primary text focal point`);
  if (!redUses.has(shot.redCardUsage)) fail(`${shot.id} invalid redCardUsage`);
  if (shot.redCardUsage === 'none' ? shot.redCardAreaLimit !== 0 : shot.redCardAreaLimit !== 0.1) fail(`${shot.id} redCardAreaLimit mismatch`);
}
console.log(`PASS storyboard shots=${shots.length} sequence=001..${String(shots.length).padStart(3, '0')} durations=4|6|8 typography=100%`);
