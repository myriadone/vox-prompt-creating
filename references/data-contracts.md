# Data Contracts

## Confirmation state

Legal states: `input-ready`, `models-confirmed`, `storyboard-confirmed`, `trial-generated`, `trial-confirmed`, `keyframes-complete`, `keyframes-confirmed`, `videos-complete`.

Every state record contains `state`, `confirmedByUser`, ISO `timestamp`, and non-empty `confirmationEvidence`. Files do not imply confirmation.

## Shot map

`storyboard/shot-map.json` is an ordered array. Each object requires:

`id`, `title`, `sourceSpan`, `narration`, `estimatedNarrationDuration`, `baseDuration`, `recommendedDuration`, `adjustmentReason`, `concept`, `visualEvent`, `cameraFamily`, `cameraInstruction`, `sceneTexts`, `textMappings`, `redCardUsage`, `redCardAreaLimit`, `redTextReason`, `requiredFields`.

IDs are `SHOT-001...` without gaps. Source spans are unique. Durations are 4/6/8 and follow storyboard rules.

Each text mapping requires:

`text`, `carrierId`, `carrierDescription`, `isGiantNumber`, `typographyRole`, `textColor`, `carrierColor`, `lineCount`.

Enums:

- typography: `primary-title`, `giant-number`, `machine-label`, `status-label`, `annotation`
- text color: `ink-black`, `warm-white`, `hot-red`
- carrier: `archival-tan`, `warm-white`, `ink-black`, `halftone-gray`, `hot-red`, `mustard`
- red card: `none`, `alert-state`, `critical-statistic`
- adjustment: `按旁白映射`, `多对象错峰`, `计数增长`, `三阶段动作`, `警报色洗`, `状态替换`

## Prompt manifests

Both manifests are ordered arrays with `id`, `sceneTexts`, `textMappings`, `promptFields`, and `batch`. Keyframe prompt fields include `style`, `scene`, `typography`, `negative`. Video records additionally require `duration`, which must equal the matching shot's `recommendedDuration` and must be 4, 6, or 8. Video prompt fields include `firstFrame`, `camera`, `objectMotion`, `depthFocus`, `endState`, `textLock`, `negative`.

## Markdown markers

Keyframe blocks use `## SHOT-XXX · Title`, `**GPT Image 编辑提示词：**`, and `**GPT Image 从头生成提示词：**`.

Video blocks use `## SHOT-XXX · Title`, `**Omni Flash 完整提示词：**`, and an explicit `镜头时长：N 秒，必须输出完整 N 秒视频。` line.

Every complete prompt explicitly includes its required fields, exact scene text, typography rules, and no-subtitle constraint.
