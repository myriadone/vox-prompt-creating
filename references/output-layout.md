# Output Layout

```text
project/
├── input/script.md
├── style/风格提示词.md
├── style/风格板.png
├── storyboard/关键帧分镜.md
├── storyboard/shot-map.json
├── storyboard/confirmation-state.json
├── storyboard/validation-report.md
├── keyframe-prompts/00-style-lock.md
├── keyframe-prompts/batch-XX-shots-XXX-XXX.md
├── keyframe-prompts/manifest.json
├── video-prompts/00-omni-flash-text-lock.md
├── video-prompts/batch-XX-shots-XXX-XXX.md
├── video-prompts/manifest.json
└── review/review-report.md
```

Default batches contain three consecutive Shots. Keep temporary files and generated images outside prompt directories unless the project defines a dedicated media folder.
