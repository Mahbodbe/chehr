import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');

function walkTsFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkTsFiles(full));
    else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) out.push(full);
  }
  return out;
}

function extractTopLevelIds(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const ids = [];
  const re = /^\s{2,4}id:\s*'([a-z0-9-]+)'/gm;
  let m;
  while ((m = re.exec(content)) !== null) {
    ids.push(m[1]);
  }
  return ids;
}

// 1. Collect all entity IDs from src/data/entities.ts + src/data/packs/*.ts
const packsDir = path.join(SRC, 'data', 'packs');
const entityFiles = [
  path.join(SRC, 'data', 'entities.ts'),
  ...fs.readdirSync(packsDir).filter((n) => n.endsWith('.ts')).map((n) => path.join(packsDir, n)),
];
const entityIds = new Set();
const duplicateEntities = [];
for (const filePath of entityFiles) {
  const name = path.basename(filePath);
  for (const id of extractTopLevelIds(filePath)) {
    if (entityIds.has(id)) duplicateEntities.push(`${id} (${name})`);
    entityIds.add(id);
  }
}

// 2. Collect all story IDs from src/data/stories.ts
const storiesFile = path.join(SRC, 'data', 'stories.ts');
const storyIds = new Set(extractTopLevelIds(storiesFile));

const errors = [];
if (duplicateEntities.length > 0) {
  errors.push(`Duplicate entity IDs: ${duplicateEntities.join(', ')}`);
}

// 3. Validate all references across src/
const allFiles = walkTsFiles(SRC);
const singleEntityRefRe = /\b(?:targetId|entityId):\s*'([a-z0-9-]+)'/g;
const arrayEntityRefRe = /\b(?:heroIds|entityIds|relatedEntityIds):\s*\[([^\]]*)\]/gs;
const arrayStoryRefRe = /\bstoryIds:\s*\[([^\]]*)\]/gs;
const strLitRe = /'([a-z0-9-]+)'/g;

for (const file of allFiles) {
  const rel = path.relative(ROOT, file);
  const content = fs.readFileSync(file, 'utf8');

  let m;
  while ((m = singleEntityRefRe.exec(content)) !== null) {
    const id = m[1];
    if (!entityIds.has(id)) {
      errors.push(`${rel}: unknown entity reference '${id}'`);
    }
  }

  while ((m = arrayEntityRefRe.exec(content)) !== null) {
    let s;
    strLitRe.lastIndex = 0;
    while ((s = strLitRe.exec(m[1])) !== null) {
      if (!entityIds.has(s[1])) {
        errors.push(`${rel}: unknown entity ID in array '${s[1]}'`);
      }
    }
  }

  while ((m = arrayStoryRefRe.exec(content)) !== null) {
    let s;
    strLitRe.lastIndex = 0;
    while ((s = strLitRe.exec(m[1])) !== null) {
      if (!storyIds.has(s[1])) {
        errors.push(`${rel}: unknown story ID in storyIds '${s[1]}'`);
      }
    }
  }
}

// 4. Verify all referenced ./images/*.webp exist in public/images/
const imgRefRe = /'\.\/images\/([^']+\.webp)'/g;
for (const file of allFiles) {
  const rel = path.relative(ROOT, file);
  const content = fs.readFileSync(file, 'utf8');
  let m;
  while ((m = imgRefRe.exec(content)) !== null) {
    const imgPath = path.join(ROOT, 'public', 'images', m[1]);
    if (!fs.existsSync(imgPath)) {
      errors.push(`${rel}: missing image file public/images/${m[1]}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`\nData validation FAILED (${errors.length} issue(s)):\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `Data validation PASSED: ${entityIds.size} unique entities, ${storyIds.size} stories, 0 broken references.`
);
