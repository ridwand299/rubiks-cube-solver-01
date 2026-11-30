// rubiks-cube-solver-01 entry: per-instance two-phase search with a fixed, deterministic node budget per
// two-phase search with a fixed, deterministic node budget per instance (solve(cube, {maxLength, nodes, first:
// false}) keeps searching past the first solution until its budget is spent, so every instance is searched to
// the same measured saturation knee). I/O: /input/<id>/cube.txt -> /output/<id>/solution.txt (env stand-ins:
// MAKEFUN_INPUT_DIR/MAKEFUN_OUTPUT_DIR). Deterministic: node-counted, no clock, no randomness, reads no file
// but /input.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
initTables();
// deterministic node budget per instance index (i001..i010); ~203M nodes total with wall margin on both
// measurements and against the site's own advisory (its grade-local run here took 20-22s = ~37% of the 60s
// wall and said to leave more room for a new draw and a slower sandbox); phase-2 is pruned by distance tables,
// each extra million nodes is cheap. maxLength 25: the search keeps refining below its first solution while the
// budget lasts, and 25 comfortably spans any route on these instantiations; the budget, not the bound, is the
// wall guard.
const NODE_BUDGET = [32_000_000, 28_000_000, 24_000_000, 21_000_000, 18_000_000, 17_000_000, 15_000_000, 14_000_000, 13_000_000, 13_000_000];
const ids = readdirSync(I).sort();
for (let k = 0; k < ids.length; k++) {
  const id = ids[k];
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(id + '/cube.txt names no cube');
  const { moves } = solve(cube, { maxLength: 25, nodes: NODE_BUDGET[k] ?? 4_000_000, first: false });
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
