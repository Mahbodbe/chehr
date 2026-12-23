import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build as esbuild } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');

// Load real TS data modules via esbuild instead of fragile regex scanning
const tmpFile = path.join(os.tmpdir(), `chehr-validate-${Date.now()}.mjs`);
await esbuild({
  stdin: {
    contents: `
      export { ATLAS_ENTITIES } from './src/data/entities';
      export { ATLAS_STORIES } from './src/data/stories';
      export { CONCEPT_GUIDES, IRAN_TIMELINE, NORSE_TIMELINE, GREECE_TIMELINE, EGYPT_TIMELINE, READING_PATHS } from './src/data/guides';
      export { MYTH_TREE } from './src/data/tree';
      export { QUESTION_BANK } from './src/data/quizQuestions';
    `,
    resolveDir: ROOT,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: tmpFile,
});

const {
  ATLAS_ENTITIES,
  ATLAS_STORIES,
  CONCEPT_GUIDES,
  IRAN_TIMELINE,
  NORSE_TIMELINE,
  GREECE_TIMELINE,
  EGYPT_TIMELINE,
  READING_PATHS,
  MYTH_TREE,
  QUESTION_BANK,
} = await import(pathToFileURL(tmpFile).href);
fs.rmSync(tmpFile, { force: true });

const errors = [];
const entityIds = new Set();

for (const e of ATLAS_ENTITIES) {
  if (!e.id) {
    errors.push('Entity missing id');
    continue;
  }
  if (entityIds.has(e.id)) errors.push(`Duplicate entity ID: ${e.id}`);
  entityIds.add(e.id);

  if (!e.title?.trim()) errors.push(`Entity ${e.id}: missing title`);
  if (!e.summary?.trim()) errors.push(`Entity ${e.id}: missing summary`);
  if (!e.etymology?.trim()) errors.push(`Entity ${e.id}: missing etymology`);
  if (!Array.isArray(e.lenses) || e.lenses.length === 0) {
    errors.push(`Entity ${e.id}: must have at least 1 lens`);
  } else {
    for (const lens of e.lenses) {
      if (!Array.isArray(lens.sources) || lens.sources.length === 0) {
        errors.push(`Entity ${e.id} (${lens.label}): missing sources`);
      }
    }
  }
  if (e.image?.url?.startsWith('./images/')) {
    const imgPath = path.join(ROOT, 'public', e.image.url.slice(2));
    if (!fs.existsSync(imgPath)) errors.push(`Entity ${e.id}: missing image ${e.image.url}`);
  }
}

for (const e of ATLAS_ENTITIES) {
  for (const rel of e.relations ?? []) {
    if (!entityIds.has(rel.targetId)) {
      errors.push(`Entity ${e.id}: unknown relation targetId '${rel.targetId}'`);
    }
  }
}

const storyIds = new Set();
for (const s of ATLAS_STORIES) {
  if (storyIds.has(s.id)) errors.push(`Duplicate story ID: ${s.id}`);
  storyIds.add(s.id);
  for (const hid of s.heroIds ?? []) {
    if (!entityIds.has(hid)) errors.push(`Story ${s.id}: unknown heroId '${hid}'`);
  }
  if (s.image?.startsWith('./images/')) {
    const imgPath = path.join(ROOT, 'public', s.image.slice(2));
    if (!fs.existsSync(imgPath)) errors.push(`Story ${s.id}: missing image ${s.image}`);
  }
}

for (const g of CONCEPT_GUIDES) {
  for (const eid of g.relatedEntityIds ?? []) {
    if (!entityIds.has(eid)) errors.push(`Guide ${g.id}: unknown relatedEntityId '${eid}'`);
  }
}
for (const era of [...IRAN_TIMELINE, ...NORSE_TIMELINE, ...GREECE_TIMELINE, ...EGYPT_TIMELINE]) {
  for (const eid of era.entityIds ?? []) {
    if (!entityIds.has(eid)) errors.push(`Timeline ${era.id}: unknown entityId '${eid}'`);
  }
}
for (const p of READING_PATHS) {
  for (const step of p.steps ?? []) {
    if (!entityIds.has(step.entityId)) errors.push(`ReadingPath ${p.id}: unknown entityId '${step.entityId}'`);
  }
}
function checkTree(nodes) {
  for (const n of nodes) {
    if (n.entityId && !entityIds.has(n.entityId)) errors.push(`Tree ${n.id}: unknown entityId '${n.entityId}'`);
    if (n.children) checkTree(n.children);
  }
}
checkTree(MYTH_TREE);

for (const q of QUESTION_BANK) {
  if (q.entityId && !entityIds.has(q.entityId)) errors.push(`Quiz ${q.id}: unknown entityId '${q.entityId}'`);
}

if (errors.length > 0) {
  console.error(`\nData validation FAILED (${errors.length} issue(s)):\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `Data validation PASSED: ${entityIds.size} unique entities, ${storyIds.size} stories, 0 broken references.`
);
