# Agent Skills

> 个人开源的 AI Agent Skills 集合，遵循 [Agent Skills 开放规范](https://agentskills.io)，开箱兼容 Antigravity、Claude Code、Codex、Cursor、Gemini CLI 等主流编码 Agent。

## 安装

### 方式一：使用 `npx skills` 一键安装（推荐）

```bash
# 查看仓库中的全部可用 Skill
npx skills add Astrivore/skills --list

# 安装全部或交互式勾选安装
npx skills add Astrivore/skills

# 仅安装指定 Skill
npx skills add Astrivore/skills --skill arc-spec

# 更新已安装的 Skill
npx skills update
```

### 方式二：手动复制到本地 Skill 目录

克隆本仓库后，将 `skills/<skill-name>` 复制到对应客户端的 Skill 目录：

| 客户端 / 标准 | 项目级路径 | 用户全局路径 |
| --- | --- | --- |
| 通用 Agent Skills 标准 | `.agents/skills/<skill-name>` | `~/.agents/skills/<skill-name>` |
| Claude Code | `.claude/skills/<skill-name>` | `~/.claude/skills/<skill-name>` |
| Codex | `.codex/skills/<skill-name>` | `~/.codex/skills/<skill-name>` |

## 技能列表

<!-- SKILLS_TABLE:START -->
| Skill | 简介 | 使用文档 | 源码 |
| --- | --- | --- | --- |
| `arc-spec` | 推荐当前变更下一步工作，只读核对交付验收证据，配置 Arc 文档路径，初始化 AGENTS.md，讨论、编写或调整 Markdown 需求规范、技术设计和 ADR，以及拆解可交给新任务独立验收的实施清单。 | [使用文档](docs/arc-spec.md) | [SKILL.md](skills/arc-spec/SKILL.md) |
<!-- SKILLS_TABLE:END -->

## 仓库结构

```text
skills/
├── .github/workflows/
│   └── validate-skills.yml   # CI：自动校验所有 SKILL.md 规范与链接
├── docs/                     # 面向人类读者的使用指南与设计说明
├── scripts/
│   ├── validate-skills.mjs   # 校验 SKILL.md frontmatter、命名与相对链接
│   └── update-readme.mjs     # 自动扫描 skills/ 并同步 README 技能列表
├── skills/                   # 面向 Agent 加载的开源 Skill 目录
│   └── arc-spec/
│       ├── SKILL.md          # Skill 入口元数据与核心指令
│       ├── assets/           # 模板与静态资源（按需加载）
│       └── references/       # 参考文档（按需加载）
├── CONTRIBUTING.md           # 新增与维护 Skill 的规范说明
└── LICENSE                   # MIT License
```

## 开发与校验

新增或修改 Skill 后，在仓库根目录执行：

```bash
# 校验所有 Skill 规范与相对链接
node scripts/validate-skills.mjs

# 同步更新 README 中的技能列表
node scripts/update-readme.mjs
```

详细规范见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## License

[MIT](LICENSE)
