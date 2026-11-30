// rubiks-cube-solver-01 entry: per-instance two-phase search with a fixed, deterministic node budget per
// instance (solve(cube, {maxLength: 22, nodes, first: false}) keeps searching past the first solution until
// its budget is spent, so shorted cubes burn less and the 60s wall is budgeted by work per instance).
// I/O: /input/<id>/cube.txt -> /output/<id>/solution.txt (same env stand-ins as the kit: MAKEFUN_INPUT_DIR/
// MAKEFUN_OUTPUT_DIR). Deterministic: node-counted search, no clock, no randomness, reads no file but /input.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
initTables();
// deterministic node budget per instance index (i001..i010): search the best ones hardest, worst case well
// inside the 60s wall across the set (measured ~4-5s total on this VPS for 47M nodes; phase-2 is pruned by
// distance tables; each extra million nodes is cheap). Per-instance index order i001..i010.
const NODE_BUDGET = [8_000_000, 8_000_000, 6_000_000, 6_000_000, 5_000_000, 4_000_000, 3_000_000, 3_000_000, 2_000_000, 2_000_000];
const ids = readdirSync(I).sort();
for (let k = 0; k < ids.length; k++) {
  const id = ids[k];
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(id + '/cube.txt names no cube');
  const { moves } = solve(cube, { maxLength: 22, nodes: NODE_BUDGET[k] ?? 4_000_000, first: false });
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
