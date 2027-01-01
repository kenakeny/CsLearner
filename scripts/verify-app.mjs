import { build } from 'esbuild';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cslearner-verify-'));
const outFile = path.join(tmpDir, 'bundle.mjs');

await build({
  stdin: {
    contents: `
      export { ALGORITHMS } from './src/algorithms/index.ts';
      export { NOTION_CLUSTERS } from './src/data/notionProblems.ts';
      export { getCurriculumMeta } from './src/core/curriculum.ts';
    `,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: outFile,
  logLevel: 'silent',
});

const { ALGORITHMS, NOTION_CLUSTERS } = await import(
  pathToFileURL(outFile).href
);

function collectVisualIds(visual) {
  const ids = new Set();
  if (visual.kind === 'array' || visual.kind === 'linear') {
    for (const item of visual.items) ids.add(item.id);
  } else if (visual.kind === 'graph' || visual.kind === 'tree') {
    for (const node of visual.nodes) ids.add(node.id);
  } else if (visual.kind === 'dp-table') {
    for (const row of visual.cells) {
      for (const cell of row) ids.add(cell.id);
    }
  }
  return ids;
}

const failures = [];
const warnings = [];
const seenIds = new Set();
let totalPresets = 0;
let totalSteps = 0;
let totalChallenges = 0;

for (const algo of ALGORITHMS) {
  if (seenIds.has(algo.id)) failures.push(`Duplicate algorithm id: ${algo.id}`);
  seenIds.add(algo.id);

  if (!algo.presets || algo.presets.length === 0) {
    failures.push(`${algo.id}: missing presets`);
    continue;
  }
  if (!algo.interviewPrep) {
    warnings.push(`${algo.id}: missing interviewPrep metadata`);
  }

  let algoChallenges = 0;
  for (const preset of algo.presets) {
    totalPresets++;
    let result;
    try {
      result = algo.generateSteps(preset.input);
    } catch (err) {
      failures.push(`${algo.id} [${preset.label}]: threw ${err.message}`);
      continue;
    }

    if (result.error) {
      failures.push(`${algo.id} [${preset.label}]: returned error "${result.error}"`);
      continue;
    }
    if (!result.steps || result.steps.length === 0) {
      failures.push(`${algo.id} [${preset.label}]: produced 0 steps`);
      continue;
    }

    totalSteps += result.steps.length;
    result.steps.forEach((step, idx) => {
      if (step.codeLine < 0 || step.codeLine >= algo.pseudocode.length) {
        failures.push(
          `${algo.id} [${preset.label}] step ${idx}: codeLine ${step.codeLine} out of range 0..${algo.pseudocode.length - 1}`
        );
      }

      if (step.visual.kind !== algo.visualizerType) {
        failures.push(
          `${algo.id} [${preset.label}] step ${idx}: visual.kind "${step.visual.kind}" != visualizerType "${algo.visualizerType}"`
        );
      }

      if (step.challenge) {
        totalChallenges++;
        algoChallenges++;
        if (step.challenge.type === 'direct') {
          const validIds = collectVisualIds(step.visual);
          const expected = step.challenge.expectedIds ?? [];
          if (expected.length === 0) {
            failures.push(`${algo.id} [${preset.label}] step ${idx}: direct challenge has empty expectedIds`);
          }
          for (const eid of expected) {
            if (!validIds.has(eid)) {
              failures.push(
                `${algo.id} [${preset.label}] step ${idx}: direct challenge target "${eid}" not found in visual IDs [${Array.from(validIds).join(', ')}]`
              );
            }
          }
        } else if (step.challenge.type === 'predict') {
          if (!step.challenge.expectedAnswer) {
            failures.push(`${algo.id} [${preset.label}] step ${idx}: predict challenge missing expectedAnswer`);
          } else if (
            step.challenge.options &&
            !step.challenge.options.some(
              (o) => o.trim().toLowerCase() === step.challenge.expectedAnswer.trim().toLowerCase()
            )
          ) {
            failures.push(
              `${algo.id} [${preset.label}] step ${idx}: expectedAnswer "${step.challenge.expectedAnswer}" not in options [${step.challenge.options.join(', ')}]`
            );
          }
        }
      }
    });
  }

  if (algoChallenges === 0) {
    warnings.push(`${algo.id}: 0 interactive challenges across all presets`);
  }
}

// Verify all Notion links resolve to real algorithms
for (const cluster of NOTION_CLUSTERS) {
  for (const prob of cluster.problems) {
    if (!seenIds.has(prob.labAlgoId)) {
      failures.push(`Notion problem #${prob.lc} (${prob.title}) points to missing labAlgoId "${prob.labAlgoId}"`);
    }
  }
}

fs.rmSync(tmpDir, { recursive: true, force: true });

console.log(
  `Verified ${ALGORITHMS.length} algorithms, ${totalPresets} presets, ${totalSteps} steps, ${totalChallenges} interactive challenges.`
);
if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) console.log(`  - ${w}`);
}
if (failures.length > 0) {
  console.error(`\nFailures (${failures.length}):`);
  for (const f of failures) console.error(`  x ${f}`);
  process.exit(1);
}
console.log('ALL CHECKS PASSED');
