import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { discoverSkillDirs, parseFrontmatter } from './validate-skills.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const README_PATH = path.join(REPO_ROOT, 'README.md');
const START_MARKER = '<!-- SKILLS_TABLE:START -->';
const END_MARKER = '<!-- SKILLS_TABLE:END -->';

function escapePipe(text) {
  return text.replaceAll('|', '\\|').replace(/\r?\n+/g, ' ').trim();
}

function buildTable(eol = '\n') {
  const skillDirs = discoverSkillDirs();
  const rows = [
    '| Skill | 简介 | 使用文档 | 源码 |',
    '| --- | --- | --- | --- |',
  ];

  for (const skillDir of skillDirs) {
    const skillMdPath = path.join(skillDir, 'SKILL.md');
    const relSkillMd = path.relative(REPO_ROOT, skillMdPath).replaceAll('\\', '/');
    const { frontmatter } = parseFrontmatter(fs.readFileSync(skillMdPath, 'utf8'));
    if (!frontmatter?.name) continue;

    const name = frontmatter.name;
    const desc = escapePipe(frontmatter.description ?? '');
    const docRel = `docs/${name}.md`;
    const docCell = fs.existsSync(path.join(REPO_ROOT, docRel))
      ? `[使用文档](${docRel})`
      : '—';
    const srcCell = `[SKILL.md](${relSkillMd})`;

    rows.push(`| \`${name}\` | ${desc} | ${docCell} | ${srcCell} |`);
  }

  return rows.join(eol);
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const readme = fs.readFileSync(README_PATH, 'utf8');
  const startIdx = readme.indexOf(START_MARKER);
  const endIdx = readme.indexOf(END_MARKER);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    console.error(`ERROR: Missing ${START_MARKER} / ${END_MARKER} markers in README.md`);
    process.exit(1);
  }

  const eol = readme.includes('\r\n') ? '\r\n' : '\n';
  const nextSection = `${START_MARKER}${eol}${buildTable(eol)}${eol}${END_MARKER}`;
  const updated =
    readme.slice(0, startIdx) +
    nextSection +
    readme.slice(endIdx + END_MARKER.length);

  if (checkOnly) {
    if (updated !== readme) {
      console.error('ERROR: README.md skills table is out of date. Run: node scripts/update-readme.mjs');
      process.exit(1);
    }
    console.log('README.md skills table is up to date.');
    return;
  }

  if (updated !== readme) {
    fs.writeFileSync(README_PATH, updated, 'utf8');
    console.log('Updated README.md skills table.');
  } else {
    console.log('README.md skills table is already up to date.');
  }
}

main();
