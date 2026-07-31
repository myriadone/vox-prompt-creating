# Vox Video Prompt Workflow

<h2 align="center">📱 欢迎大家关注抖音号：<strong>ymyriad</strong></h2>

一个用于制作 **Vox 风格 3D 纸艺拼贴解释视频**的 Codex Skill。它把旁白稿拆成镜头，为 ChatGPT / GPT Image 生成可直接复制的关键帧提示词，并为 Omni Flash 生成带文字锁定规则的视频提示词。

内置资产包括统一的 Vox 纸艺视觉规范、风格板、场景文字规范、字体系统以及分镜和提示词校验脚本。

## 核心能力

- 按“一个概念 + 一个视觉事件 + 一个完整运镜”拆解旁白
- 从 4 秒、6 秒或 8 秒中为每个镜头选择时长
- 设计背景、前景、中景、景深、拉焦、运镜、音效和避免事项
- 生成可直接粘贴到 ChatGPT / GPT Image 的完整关键帧提示词
- 将关键词和数字设计成机器标签、卡片、印章、仪表盘、标牌等场景实体，而非旁白字幕
- 生成可直接粘贴到 Omni Flash 的图生视频提示词
- 锁定文字的拼写、大小写、位置、透视、颜色和纸质载体，防止乱码、漂移、闪烁与数字跳变
- 校验镜头数据、提示词结构和确认流程

## 支持模型

| 阶段 | 支持模型 |
| --- | --- |
| 关键帧 | ChatGPT / GPT Image |
| 视频 | Omni Flash |

其他模型目前没有专用模板，Skill 会停止并说明限制，而不会套用未经验证的提示词。

## 安装

### Codex Skill 安装器

在 Codex 中要求安装此 GitHub 仓库，或使用 Skill Installer：

```text
安装 GitHub 仓库 winston3612-YSL/vox-prompt-creating 里的 Skill
```

### 手动安装

```bash
git clone https://github.com/winston3612-YSL/vox-prompt-creating.git \
  ~/.codex/skills/vox-video-prompt-workflow
```

安装后重新启动 Codex，确保 Skill 列表中出现 `vox-video-prompt-workflow`。

## 快速开始

准备一份 Markdown 格式的旁白稿，例如 `script.md`，然后在 Codex 中输入：

```text
使用 $vox-video-prompt-workflow，把 script.md 制作成一套 Vox 风格分镜、
GPT Image 关键帧提示词和 Omni Flash 视频提示词。
```

Skill 默认使用 [`assets/风格提示词.md`](assets/风格提示词.md) 和 [`assets/风格板.png`](assets/风格板.png)。如果需要新的视觉体系，请在开始时明确提出。

## 工作流程

1. **初始化项目**：复制旁白、风格提示词和风格板，建立项目目录。
2. **确认风格与模型**：用户明确确认内置风格、ChatGPT / GPT Image 和 Omni Flash。
3. **设计分镜**：拆解视觉语义，创建关键帧分镜和 Shot 数据。
4. **确认分镜**：用户确认总体视觉方向。
5. **试生成关键帧**：只生成前 1–3 个镜头，默认 3 个。
6. **确认试生成**：用户明确认可后，才能生成剩余关键帧。
7. **确认全部关键帧**：检查场景文字、构图和风格一致性。
8. **生成视频提示词**：为每个镜头输出 Omni Flash 提示词和建议时长。

首次 1–3 镜头试生成是强制质量门槛。已有文件、时间压力或“后面不用再问”都不能代替这次明确确认。

## 项目初始化

也可以直接运行脚本创建标准目录。目标目录必须尚不存在：

```bash
node scripts/init-project.mjs \
  --project /path/to/my-vox-project \
  --script /path/to/script.md
```

初始化后的主要目录：

```text
my-vox-project/
├── input/script.md
├── style/
│   ├── 风格提示词.md
│   └── 风格板.png
├── storyboard/
├── keyframe-prompts/
├── video-prompts/
└── review/
```

完整输出结构见 [`references/output-layout.md`](references/output-layout.md)。

## 输出内容

- `storyboard/关键帧分镜.md`：每个 Shot 的旁白语义、画面设计、文字、运镜、音效与避免事项
- `storyboard/shot-map.json`：机器可校验的镜头数据和推荐时长
- `keyframe-prompts/`：按批次组织、可直接复制到 ChatGPT / GPT Image 的提示词
- `video-prompts/`：按批次组织、可直接复制到 Omni Flash 的视频提示词
- `review/review-report.md`：最终人工审查结果

每条模型提示词都是独立完整的，不需要从多个文档拼接固定风格、镜头内容或负面要求。

## 场景文字原则

允许出现的是属于场景本身的叙事文字，例如：

- 纸质机器上的 `CODE`、`TEST`、`ERROR`、`FIX` 标签
- 统计装置上的巨型数字
- 节点卡、按钮、印章、仪表盘和建筑标牌

不生成逐句旁白字幕。关键帧阶段负责准确生成文字；Omni Flash 只让场景运动，并严格保持首帧文字不变。

## 校验

生成分镜后运行：

```bash
node scripts/validate-storyboard.mjs --project /path/to/my-vox-project
```

生成关键帧及视频提示词后运行：

```bash
node scripts/validate-prompts.mjs --project /path/to/my-vox-project
```

校验脚本检查文件契约、镜头时长、提示词字段和确认状态。它不能替代对视觉语义、文字准确性、画面重复度与纸艺纵深的人工审查。

## 目录说明

```text
.
├── SKILL.md                    # Skill 主流程与强制门槛
├── agents/openai.yaml          # Codex UI 元数据
├── assets/                     # 内置风格提示词与风格板
├── references/                 # 分镜、文字、字体及提示词规范
└── scripts/                    # 初始化与确定性校验脚本
```

详细运行规则以 [`SKILL.md`](SKILL.md) 为准。
