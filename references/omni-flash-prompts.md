# Omni Flash Prompt Contract

Use the text-bearing keyframe as strict first frame. Preserve composition, camera angle, object identities/count, palette, paper texture, light, and every printed token.

Each prompt includes these sections inline:

1. Explicit `镜头时长：N 秒` copied exactly from `recommendedDuration` in `shot-map.json`; only 4, 6, or 8 seconds are legal. Also state `必须输出完整 N 秒视频`.
2. Strict first frame.
3. One continuous camera family and trajectory.
4. Object motion continuing from the visible state; never reset completed action.
5. Foreground occlusion, paper-layer parallax, shallow depth, and at most one sourced rack focus.
6. Stable end frame held for the final 0.3–0.5s inside the declared total duration. State explicitly: `稳定终帧包含在镜头总时长内，不得额外延长输出。`
7. Exact text-to-carrier lock.
8. Negative constraints.
9. Post-production SFX recommendation.

Do not rely on phrases such as `在 8 秒内` inside the camera instruction as the duration contract. The dedicated duration field must remain independently visible and machine-verifiable.

The stable-end hold is an editing handle within the clip, not extra runtime after the clip. Never write only `保持 0.4 秒` without the inclusive-duration sentence; models may interpret it as an additional tail.

Printed numbers remain fixed. Animate blank mechanical parts around them. Forbid cuts, second camera movement, morphing, new objects, plastic/metal conversion, text mutation, music, voiceover, or generated audio.
