import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SKILLS_ROOT = path.join(REPO_ROOT, 'skills');
const MAX_DISCOVERY_DEPTH = 3;
const KEBAB_CASE_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function discoverSkillDirs(rootDir = SKILLS_ROOT) {
  const found = [];
  if (!fs.existsSync(rootDir)) {
    return found;
  }

  function walk(currentDir, depth) {
    if (depth > MAX_DISCOVERY_DEPTH) return;
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    const hasSkillMd = entries.some((e) => e.isFile() && e.name === 'SKILL.md');

    if (hasSkillMd && depth >= 1) {
      found.push(currentDir);
      return;
    }

    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
      walk(path.join(currentDir, entry.name), depth + 1);
    }
  }

  walk(rootDir, 0);
  return found.sort((a, b) => a.localeCompare(b));
}

export function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) {
    return { frontmatter: null, body: content };
  }

  const raw = match[1];
  const body = content.slice(match[0].length);
  const lines = raw.split(/\r?\n/);
  const data = {};

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (/^\s+/.test(line)) continue; // nested key under an object (e.g. metadata)

    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;

    const key = kv[1];
    let val = kv[2].trim();

    // Handle YAML block scalars (>, >-, |, |-)
    if (/^[>|][+-]?$/.test(val)) {
      const folded = val.startsWith('>');
      const blockLines = [];
      let baseIndent = null;
      while (i + 1 < lines.length) {
        const nextLine = lines[i + 1];
        if (!nextLine.trim()) {
          blockLines.push('');
          i += 1;
          continue;
        }
        const indentMatch = nextLine.match(/^(\s+)/);
        if (!indentMatch) break;
        if (baseIndent === null) baseIndent = indentMatch[1].length;
        if (indentMatch[1].length < baseIndent) break;
        blockLines.push(nextLine.slice(baseIndent));
        i += 1;
      }
      val = folded
        ? blockLines.join(' ').replace(/\s+/g, ' ').trim()
        : blockLines.join('\n').trim();
    } else if (
      (val.startsWith("'") && val.endsWith("'") && val.length >= 2) ||
      (val.startsWith('"') && val.endsWith('"') && val.length >= 2)
    ) {
      val = val.slice(1, -1);
    }

    data[key] = val;
  }

  return { frontmatter: data, body };
}

function stripFencedCodeBlocks(markdown) {
  const lines = markdown.split(/\r?\n/);
  const result = [];
  let inFence = false;
  let fenceChar = '';

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const char = fenceMatch[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = char;
      } else if (char === fenceChar) {
        inFence = false;
        fenceChar = '';
      }
      result.push('');
      continue;
    }
    result.push(inFence ? '' : line);
  }
  return result.join('\n');
}

function collectMarkdownFiles(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(full);
    }
  }
  return files;
}

function toGitHubSlug(heading) {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-');
}

function validate() {
  const errors = [];
  const warnings = [];
  const skillDirs = discoverSkillDirs();

  if (skillDirs.length === 0) {
    errors.push('No SKILL.md found under skills/ (up to depth 3).');
  }

  const seenNames = new Map();

  for (const skillDir of skillDirs) {
    const relSkillDir = path.relative(REPO_ROOT, skillDir).replaceAll('\\', '/');
    const dirName = path.basename(skillDir);
    const skillMdPath = path.join(skillDir, 'SKILL.md');
    const relSkillMd = path.relative(REPO_ROOT, skillMdPath).replaceAll('\\', '/');
    const content = fs.readFileSync(skillMdPath, 'utf8');
    const { frontmatter, body } = parseFrontmatter(content);

    if (!frontmatter) {
      errors.push(`${relSkillMd}: missing YAML frontmatter.`);
      continue;
    }

    const name = frontmatter.name ?? '';
    const description = frontmatter.description ?? '';

    if (!name) {
      errors.push(`${relSkillMd}: missing required frontmatter field 'name'.`);
    } else {
      if (!KEBAB_CASE_RE.test(name)) {
        errors.push(`${relSkillMd}: 'name' ("${name}") must be kebab-case (lowercase letters, digits, hyphens).`);
      }
      if (name.length > 64) {
        errors.push(`${relSkillMd}: 'name' exceeds 64 characters (${name.length}).`);
      }
      if (name !== dirName) {
        errors.push(`${relSkillMd}: 'name' ("${name}") does not match directory name ("${dirName}").`);
      }
      if (seenNames.has(name)) {
        errors.push(`${relSkillMd}: duplicate skill name "${name}" (also in ${seenNames.get(name)}).`);
      } else {
        seenNames.set(name, relSkillDir);
      }
    }

    if (!description) {
      errors.push(`${relSkillMd}: missing required frontmatter field 'description'.`);
    } else if (description.length > 1024) {
      errors.push(`${relSkillMd}: 'description' exceeds 1024 characters (${description.length}).`);
    }

    const bodyLineCount = body.split(/\r?\n/).length;
    if (bodyLineCount > 500) {
      warnings.push(
        `${relSkillMd}: body has ${bodyLineCount} lines (> 500). Consider moving detailed material into references/.`
      );
    }

    // Validate relative links and anchors in all markdown files under this skill
    const mdFiles = collectMarkdownFiles(skillDir);
    for (const mdFile of mdFiles) {
      const relMd = path.relative(REPO_ROOT, mdFile).replaceAll('\\', '/');
      const cleaned = stripFencedCodeBlocks(fs.readFileSync(mdFile, 'utf8'));
      const headings = new Set();

      for (const hMatch of cleaned.matchAll(/^#{1,6}\s+(.+?)\s*$/gm)) {
        const rawHeading = hMatch[1].trim();
        headings.add(rawHeading);
        headings.add(toGitHubSlug(rawHeading));
      }

      for (const linkMatch of cleaned.matchAll(/(?<!!)\[[^\]]+\]\(([^)]+)\)/g)) {
        const rawTarget = linkMatch[1].trim().split(/\s+/)[0];
        if (!rawTarget || /^(https?:|mailto:)/i.test(rawTarget)) continue;

        if (rawTarget.startsWith('#')) {
          const anchor = decodeURIComponent(rawTarget.slice(1));
          if (!headings.has(anchor) && !headings.has(toGitHubSlug(anchor))) {
            errors.push(`${relMd}: broken internal anchor '${rawTarget}'.`);
          }
          continue;
        }

        // Ignore target-project doc path examples (e.g., docs/proposal.md)
        if (rawTarget.startsWith('docs/')) continue;

        const [filePart] = rawTarget.split('#');
        if (!filePart) continue;
        const resolved = path.resolve(path.dirname(mdFile), filePart);
        if (!fs.existsSync(resolved)) {
          errors.push(`${relMd}: broken relative link '${rawTarget}'.`);
        }
      }
    }
  }

  for (const warn of warnings) {
    console.warn(`WARN: ${warn}`);
  }

  if (errors.length > 0) {
    for (const err of errors) {
      console.error(`ERROR: ${err}`);
    }
    process.exit(1);
  }

  console.log(`Validated ${skillDirs.length} skill(s) successfully.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  validate();
}
