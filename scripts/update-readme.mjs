import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { discoverSkillDirs, parseFrontmatter } from './validate-skills.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const REPO_SLUG = 'Astrivore/skills';
const START_MARKER = '<!-- SKILLS_TABLE:START -->';
const END_MARKER = '<!-- SKILLS_TABLE:END -->';

const TARGETS = [
  {
    file: 'README.md',
    lang: 'en',
    headers: ['Skill', 'Description', 'Guide', 'Quick Install'],
    docLabel: 'Guide',
  },
  {
    file: 'README.zh-CN.md',
    lang: 'zh',
    headers: ['Skill', '简介', '使用文档', '快速安装'],
    docLabel: '使用文档',
  },
];

function escapePipe(text) {
  return text.replaceAll('|', '\\|').replace(/\r?\n+/g, ' ').trim();
}

function unquote(val) {
  const trimmed = val.trim();
  if (
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2) ||
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2)
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseMetadata(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return {};

  const lines = match[1].split(/\r?\n/);
  const metadata = {};
  let inMetadata = false;
  let baseIndent = null;

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue;

    if (!inMetadata) {
      if (/^metadata:\s*$/.test(line)) {
        inMetadata = true;
      }
      continue;
    }

    const indentMatch = line.match(/^(\s+)/);
    if (!indentMatch) break;
    if (baseIndent === null) baseIndent = indentMatch[1].length;
    if (indentMatch[1].length < baseIndent) break;

    const kv = line.slice(baseIndent).match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    metadata[kv[1]] = unquote(kv[2]);
  }

  return metadata;
}

function collectSkills() {
  const skillDirs = discoverSkillDirs();
  const skills = [];

  for (const skillDir of skillDirs) {
    const skillMdPath = path.join(skillDir, 'SKILL.md');
    const content = fs.readFileSync(skillMdPath, 'utf8');
    const { frontmatter } = parseFrontmatter(content);
    if (!frontmatter?.name) continue;

    const metadata = parseMetadata(content);
    const name = frontmatter.name;
    const docRel = `docs/${name}.md`;

    skills.push({
      name,
      hasDoc: fs.existsSync(path.join(REPO_ROOT, docRel)),
      docRel,
      description: frontmatter.description ?? '',
      descriptionEn: metadata['description-en'] ?? frontmatter.description ?? '',
      descriptionZh: metadata['description-zh'] ?? frontmatter.description ?? '',
    });
  }

  return skills;
}

function buildTable(target, skills, eol = '\n') {
  const rows = [
    `| ${target.headers.join(' | ')} |`,
    '| :--- | :--- | :--- | :--- |',
  ];

  for (const skill of skills) {
    const rawDesc = target.lang === 'en' ? skill.descriptionEn : skill.descriptionZh;
    const desc = escapePipe(rawDesc);
    const docCell = skill.hasDoc ? `[${target.docLabel}](${skill.docRel})` : '—';
    const installCell = `\`npx skills add ${REPO_SLUG} --skill ${skill.name}\``;

    rows.push(`| \`${skill.name}\` | ${desc} | ${docCell} | ${installCell} |`);
  }

  return rows.join(eol);
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const skills = collectSkills();
  let hasOutOfDate = false;

  for (const target of TARGETS) {
    const targetPath = path.join(REPO_ROOT, target.file);
    if (!fs.existsSync(targetPath)) {
      console.error(`ERROR: Missing ${target.file}`);
      process.exit(1);
    }

    const readme = fs.readFileSync(targetPath, 'utf8');
    const startIdx = readme.indexOf(START_MARKER);
    const endIdx = readme.indexOf(END_MARKER);

    if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
      console.error(`ERROR: Missing ${START_MARKER} / ${END_MARKER} markers in ${target.file}`);
      process.exit(1);
    }

    const eol = readme.includes('\r\n') ? '\r\n' : '\n';
    const nextSection = `${START_MARKER}${eol}${buildTable(target, skills, eol)}${eol}${END_MARKER}`;
    const updated =
      readme.slice(0, startIdx) +
      nextSection +
      readme.slice(endIdx + END_MARKER.length);

    if (checkOnly) {
      if (updated !== readme) {
        console.error(`ERROR: ${target.file} skills table is out of date. Run: node scripts/update-readme.mjs`);
        hasOutOfDate = true;
      } else {
        console.log(`${target.file} skills table is up to date.`);
      }
      continue;
    }

    if (updated !== readme) {
      fs.writeFileSync(targetPath, updated, 'utf8');
      console.log(`Updated ${target.file} skills table.`);
    } else {
      console.log(`${target.file} skills table is already up to date.`);
    }
  }

  if (hasOutOfDate) {
    process.exit(1);
  }
}

main();
