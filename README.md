<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/banner-en-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/banner-en-light.svg" />
    <img alt="Astrivore / skills" src="./assets/banner-en-light.svg" width="100%" />
  </picture>
</p>

<p align="center">
  <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/Astrivore/skills?color=EA580C" alt="License" /></a>
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent_Skills-Standard-EA580C" alt="Agent Skills Standard" /></a>
  <a href="https://github.com/Astrivore/skills/actions/workflows/validate-skills.yml"><img src="https://github.com/Astrivore/skills/actions/workflows/validate-skills.yml/badge.svg" alt="Validate Skills" /></a>
  <a href="https://github.com/Astrivore/skills/stargazers"><img src="https://img.shields.io/github/stars/Astrivore/skills?style=flat&color=F97316" alt="GitHub Stars" /></a>
</p>

<p align="center">
  <a href="#-highlights">Highlights</a> ·
  <a href="#-quick-install">Quick Install</a> ·
  <a href="#-skills-catalog">Skills Catalog</a> ·
  <a href="#-repository-structure">Repository Structure</a> ·
  <a href="#-development--validation">Validation</a>
</p>

> A curated open-source collection of AI Agent Skills following the [Agent Skills open standard](https://agentskills.io) — compatible out of the box with Antigravity, Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot, and any compliant agent.

---

## ✨ Highlights

- **Agent-Human Separation & Progressive Disclosure**: Agent-loaded instructions live in `skills/` while human-facing guides live in `docs/`, keeping context token overhead minimal.
- **Cross-Tool Compatible**: Write once against the Agent Skills standard and install across Antigravity, Claude Code, Codex, Cursor, Gemini CLI, and GitHub Copilot via `npx skills`.
- **Automated Validation & Catalog Sync**: Built-in scripts and GitHub Actions CI validate frontmatter, naming, and relative links while keeping the README catalog in sync.

---

## 📦 Quick Install

### Option 1: Install via `npx skills` CLI (Recommended)

Works across major Agent Skills-compatible tools with listing, interactive multi-select, single-skill install, and updates:

```bash
# List all available skills in this repository
npx skills add Astrivore/skills --list

# Interactive installation (select one, multiple, or all)
npx skills add Astrivore/skills

# Install a specific skill (e.g. arc-spec)
npx skills add Astrivore/skills --skill arc-spec

# Update installed skills
npx skills update
```

### Option 2: Copy Locally to Your Agent's Skills Directory

Clone this repository and copy `skills/<skill-name>` into your client's skills folder:

| Client / Standard | Project-Level Path | User-Global Path |
| :--- | :--- | :--- |
| Agent Skills Standard | `.agents/skills/<skill-name>` | `~/.agents/skills/<skill-name>` |
| Claude Code | `.claude/skills/<skill-name>` | `~/.claude/skills/<skill-name>` |
| Codex | `.codex/skills/<skill-name>` | `~/.codex/skills/<skill-name>` |

---

## 🧩 Skills Catalog

Automatically scanned from `skills/` and synced by `scripts/update-readme.mjs`:

<!-- SKILLS_TABLE:START -->
| Skill | Description | Guide | Quick Install |
| :--- | :--- | :--- | :--- |
| `arc-spec` | Spec-Driven Development skill for coding agents: recommends next workflow steps, performs read-only acceptance verification, configures Arc doc paths, initializes AGENTS.md, authors Markdown specs/designs/ADRs, and breaks down handoff-ready tasks. | [Guide](docs/arc-spec.md) | `npx skills add Astrivore/skills --skill arc-spec` |
<!-- SKILLS_TABLE:END -->

> [!TIP]
> Invocation prefixes vary slightly by client (e.g., `$arc-spec` in Codex, `/arc-spec` in Claude Code, or mentioning the skill name directly). See each skill's guide for usage examples.

---

## 📁 Repository Structure

```text
skills/
├── README.md          # English documentation
├── README.zh-CN.md    # Chinese documentation
├── assets/            # Theme-adaptive bilingual README banners
├── skills/            # Agent-loaded open-source skills
├── docs/              # Human-facing usage guides & design notes
├── scripts/           # Validation & README catalog sync scripts
├── CONTRIBUTING.md    # Authoring & maintenance guidelines
└── LICENSE            # MIT License
```

---

## 🛠️ Development & Validation

After adding or updating a skill, run the checks below from the repository root:

```bash
# Validate SKILL.md frontmatter, naming, and relative links
node scripts/validate-skills.mjs

# Sync the README skills catalog
node scripts/update-readme.mjs

# Verify local skill discovery via CLI
npx skills add . --list
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for full authoring guidelines.

---

## 🤝 Contributing

Issues, ideas, and Pull Requests are always welcome! Open an [Issue](https://github.com/Astrivore/skills/issues) to report bugs or propose new skills.

## 📄 License

Released under the [MIT License](LICENSE).
