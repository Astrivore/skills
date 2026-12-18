<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/banner-zh-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/banner-zh-light.svg" />
    <img alt="Astrivore / skills" src="./assets/banner-zh-light.svg" width="100%" />
  </picture>
</p>

<p align="center">
  <a href="./README.md">English</a> · <strong>简体中文</strong>
</p>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/Astrivore/skills?color=EA580C" alt="License" /></a>
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent_Skills-Standard-EA580C" alt="Agent Skills Standard" /></a>
  <a href="https://github.com/Astrivore/skills/actions/workflows/validate-skills.yml"><img src="https://github.com/Astrivore/skills/actions/workflows/validate-skills.yml/badge.svg" alt="Validate Skills" /></a>
  <a href="https://github.com/Astrivore/skills/stargazers"><img src="https://img.shields.io/github/stars/Astrivore/skills?style=flat&color=F97316" alt="GitHub Stars" /></a>
</p>

<p align="center">
  <a href="#-特性">特性</a> ·
  <a href="#-快速安装">快速安装</a> ·
  <a href="#-技能目录">技能目录</a> ·
  <a href="#-仓库结构">仓库结构</a> ·
  <a href="#-开发与校验">开发与校验</a>
</p>

> 个人开源的 AI Agent Skills 合集，遵循 [Agent Skills 开放规范](https://agentskills.io)，开箱兼容 Antigravity、Claude Code、Codex、Cursor、Gemini CLI、GitHub Copilot 等主流编码 Agent。

---

## ✨ 特性

- **人机分离、渐进加载**：采用「给 Agent 加载的放 `skills/`，给人阅读的放 `docs/`」结构，遵循渐进式披露原则，尽量减少上下文 Token 消耗。
- **跨工具通用**：严格遵循 Agent Skills 开放规范，一套标准目录结构即可通过 `npx skills` 安装到多款主流编码 Agent。
- **自动化校验与同步**：内置 Frontmatter 校验、相对链接检查与目录自动同步脚本，由 GitHub Actions CI 持续守护规范一致性。

---

## 📦 快速安装

### 方式一：使用 `npx skills` 一键安装（推荐）

适用于大多数兼容 Agent Skills 开放规范的客户端，支持预览列表、交互式多选、单独安装与一键更新：

```bash
# 查看仓库中的全部可用 Skill
npx skills add Astrivore/skills --list

# 交互式安装（可单选、多选或安装全部）
npx skills add Astrivore/skills

# 仅安装指定 Skill（例如 arc-spec）
npx skills add Astrivore/skills --skill arc-spec

# 更新已安装的 Skill
npx skills update
```

### 方式二：手动复制到本地 Skill 目录

克隆本仓库后，将 `skills/<skill-name>` 复制到对应客户端的 Skill 目录：

| 客户端 / 标准 | 项目级路径 | 用户全局路径 |
| :--- | :--- | :--- |
| 通用 Agent Skills 标准 | `.agents/skills/<skill-name>` | `~/.agents/skills/<skill-name>` |
| Claude Code | `.claude/skills/<skill-name>` | `~/.claude/skills/<skill-name>` |
| Codex | `.codex/skills/<skill-name>` | `~/.codex/skills/<skill-name>` |

---

## 🧩 技能目录

下方目录由 `scripts/update-readme.mjs` 自动扫描 `skills/` 目录并同步生成：

<!-- SKILLS_TABLE:START -->
| Skill | 简介 | 使用文档 | 快速安装 |
| :--- | :--- | :--- | :--- |
| `arc-spec` | 推荐当前变更下一步工作，只读核对交付验收证据，配置 Arc 文档路径，初始化 AGENTS.md，讨论、编写或调整 Markdown 需求规范、技术设计和 ADR，以及拆解可交给新任务独立验收的实施清单。 | [使用文档](docs/arc-spec.md) | `npx skills add Astrivore/skills --skill arc-spec` |
<!-- SKILLS_TABLE:END -->

> [!TIP]
> 安装完成后，不同客户端显式触发前缀略有差异（如 Codex 使用 `$arc-spec`，Claude Code 使用 `/arc-spec`，或直接在对话中提及技能名称自动触发），完整示例见各 Skill 的使用文档。

---

## 📁 仓库结构

```text
skills/
├── README.md          # 英文文档
├── README.zh-CN.md    # 中文文档
├── assets/            # 随深浅主题切换的双语 Banner
├── skills/            # 面向 Agent 加载的开源 Skill 目录
├── docs/              # 面向人类读者的使用指南与设计说明
├── scripts/           # 规范校验与 README 目录同步脚本
├── CONTRIBUTING.md    # 新增与维护 Skill 的规范说明
└── LICENSE            # MIT 开源协议
```

---

## 🛠️ 开发与校验

新增或修改 Skill 后，在仓库根目录执行以下命令完成本地校验与目录同步：

```bash
# 校验所有 Skill 的 frontmatter、命名规范与相对链接
node scripts/validate-skills.mjs

# 同步更新 README 中的技能目录
node scripts/update-readme.mjs

# 使用 CLI 验证本地 Skill 可被正确发现
npx skills add . --list
```

完整的编写规范与渐进式披露建议见 [CONTRIBUTING.md](CONTRIBUTING.md)。

---

## 🤝 反馈与贡献

欢迎提交 [Issue](https://github.com/Astrivore/skills/issues) 反馈问题或提出新 Skill 想法，也欢迎提交 Pull Request 一起完善！

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 开源。
