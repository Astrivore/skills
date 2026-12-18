# 贡献与维护指南

本仓库遵循 [Agent Skills 开放规范](https://agentskills.io)，采用**「给 Agent 看的放 `skills/`，给人看的放 `docs/`」**的分离结构。

## 新增一个 Skill

1. 在 `skills/` 下创建独立目录，目录名使用 `kebab-case`（仅小写字母、数字和连字符，不超过 64 字符）：

```text
skills/<skill-name>/
├── SKILL.md        # 必填：YAML frontmatter + 核心指令（建议 <= 500 行）
├── references/     # 可选：按需加载的参考文档、规则或示例
├── scripts/        # 可选：可执行脚本（Node / Python / Shell）
└── assets/         # 可选：模板文件、配置桩或静态资源
```

2. 编写 `SKILL.md`，文件头部必须包含 YAML frontmatter：

```markdown
---
name: skill-name
description: '清晰描述该技能的能力及触发场景（Use when ...）。'
license: MIT
metadata:
  author: Astrivore
  version: "1.0.0"
---
```

**编写要点（渐进式披露）：**
- `name` 必须与所在目录名完全一致。
- `description` 不超过 1024 字符，Agent 启动时只读它来决定是否触发，请把核心能力与触发边界写清楚。
- `SKILL.md` 正文保持精炼、步骤化（建议不超过 500 行），把长规范拆到 `references/`，把模板拆到 `assets/`，在正文中用相对路径链接。

3. （可选）在 `docs/<skill-name>.md` 编写面向人类读者的使用指南、流程图与示例。

4. 运行本地校验与目录同步：

```bash
node scripts/validate-skills.mjs
node scripts/update-readme.mjs
```

5. 使用 `npx skills` 本地验证可被正确发现：

```bash
npx skills add . --list
```
