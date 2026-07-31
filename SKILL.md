---
name: vox-video-prompt-workflow
description: Use when a user explicitly requests a Vox-style or built-in paper-collage explainer-video workflow, names vox-video-prompt-workflow, or requests the complete Vox GPT Image plus Omni Flash pipeline from a narration or article.
---

# Vox Video Prompt Workflow

## Overview

Turn narration into a validated Vox paper-collage storyboard, self-contained scene-text keyframe prompts, and Omni Flash text-lock video prompts. Use the bundled style assets unless the user explicitly requests a new style system.

## Hard Gates

Never infer confirmation from existing files, prior effort, urgency, or user permission to skip gates. Read `storyboard/confirmation-state.json`; only explicit recorded user confirmation advances state.

Legal sequence:

1. `input-ready`
2. `models-confirmed`
3. `storyboard-confirmed`
4. `trial-generated`
5. `trial-confirmed`
6. `keyframes-complete`
7. `keyframes-confirmed`
8. `videos-complete`

The first 1–3 keyframe trial and explicit user approval are mandatory. A request to stop asking later only applies after `trial-confirmed`. Never create remaining keyframes before that state. Never create video prompts before `keyframes-confirmed`.

Support only ChatGPT / GPT Image for keyframes and Omni Flash for video. Stop on another model and explain that no dedicated template exists.

## Workflow

### 1. Initialize

Require a narration file or text. Run:

```bash
node scripts/init-project.mjs --project <project-dir> --script <script.md>
```

Show the bundled `assets/风格板.png`, summarize `assets/风格提示词.md`, and ask the user to confirm the built-in style plus supported models. Record explicit evidence before changing state.

### 2. Design the storyboard

Read these references completely:

- `references/storyboard-rules.md`
- `references/scene-text-rules.md`
- `references/typography-system.md`
- `references/data-contracts.md`
- `references/output-layout.md`

Apply: one concept + one visual event + one complete camera move = one clip. Use only 4, 6, or 8 seconds. Split narration again when a clip exceeds 8 seconds.

Create `storyboard/关键帧分镜.md` and `storyboard/shot-map.json`. Run `validate-storyboard.mjs`, perform the manual semantic review, then ask for visual approval. Do not generate trial prompts before approval.

### 3. Produce the mandatory trial

After `storyboard-confirmed`, read `references/gpt-image-prompts.md`. Generate only the first 1–3 self-contained keyframe prompts; default to three. Include exact scene text as physical labels, cards, gauges, stamps, signs, or paper numbers, never narration subtitles.

Set state to `trial-generated`, show the prompts or generated images, and stop for explicit approval. Existing downstream files never substitute for this approval.

### 4. Complete keyframe prompts

Only after `trial-confirmed`, apply accepted feedback and generate all remaining prompts. The user may now waive later batch-by-batch pauses. Run `validate-prompts.mjs` and manually check text spelling, carrier mapping, typography, contrast, safe margins, and red-card area.

Ask the user to confirm the keyframe direction before video prompts.

### 5. Produce Omni Flash prompts

Only after `keyframes-confirmed`, read `references/omni-flash-prompts.md`. Each prompt must independently begin with an explicit `镜头时长：N 秒` field copied from the matching shot's `recommendedDuration`, then include strict first-frame preservation, one camera trajectory, forward-only paper-object motion, depth/parallax, optional single rack focus, stable end state, complete visual lock, exact scene-text lock, negatives, and post-production SFX. Duration is a hard output contract, not wording buried inside the camera instruction. Any 0.3–0.5s stable end hold must be inside the declared N-second duration and must never be described as additive time.

Use the matching text-bearing keyframe. Omni Flash must never generate or correct text. Lock spelling, glyphs, case, spacing, line count, position, perspective, color, and paper carrier; forbid mutation, gibberish, drift, flicker, mirroring, disappearance, duplication, and number changes.

Validate, manually review, and deliver the organized project.

## Validation and Review

Run deterministic checks before every handoff:

```bash
node scripts/validate-storyboard.mjs --project <project-dir>
node scripts/validate-prompts.mjs --project <project-dir>
```

Treat non-zero exit as blocking. Scripts validate contracts, not artistic quality. Also review narration coverage, semantic clarity, visual repetition, physical text carriers, actual text accuracy, paper depth, one-camera discipline, and first-frame feasibility.

Every model prompt must be directly copyable. Never require the user to assemble fragments from multiple documents.

## Pressure Resistance

- Deadline pressure does not remove gates.
- User authority to “skip everything” does not remove the first trial gate.
- Existing artifacts or sunk cost do not prove confirmation.
- Resume from recorded state and confirmation evidence only.
- Do not modify unrelated files while auditing or resuming a project.
