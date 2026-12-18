import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from '../skills/pyramid-experiments/scripts/entropy.mjs';

test('counts distinguish concentration from balance', () => {
  assert.equal(calculate({counts:[10,0]}).bits, 0);
  assert.equal(calculate({counts:[5,5]}).normalized, 1);
  assert.ok(Math.abs(calculate({counts:[8,2]}).bits - 0.7219280948873623) < 1e-12);
});

test('membership uncertainty identifies the disputed item', () => {
  assert.deepEqual(calculate({memberships:[[1,0],[0.5,0.5]]}),
    {itemBits:[0,1], normalized:0.5});
});

test('joint weights distinguish independent and informative comparisons', () => {
  assert.equal(calculate({joint:[[1,1],[1,1]]}).gainBits, 0);
  assert.equal(calculate({joint:[[1,0],[0,1],[0,0]]}).gainBits, 1);
  assert.ok(Math.abs(calculate({joint:[[4,1],[1,4]]}).gainBits - 0.2780719051126377) < 1e-12);
});

test('reject missing evidence, malformed weights and ambiguous measures', () => {
  for (const input of [{}, {counts:[0,0]}, {counts:[2]}, {counts:[1.5,2]},
    {counts:[1,2],joint:[]}, {memberships:[[1,1]]}, {memberships:[[-1,2]]},
    {joint:[[1,2],[3]]}, {joint:[[0,0]]}, {joint:[[Infinity,1]]}]) {
    assert.throws(() => calculate(input));
  }
});

test('calculator returns JSON when invoked through a symlink', async t => {
  const { mkdtempSync, symlinkSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { execFileSync } = await import('node:child_process');
  const dir = mkdtempSync(tmpdir() + '/pyramid-');
  t.after(() => rmSync(dir, {recursive:true, force:true}));
  const path = dir + '/entropy.mjs';
  symlinkSync(new URL('../skills/pyramid-experiments/scripts/entropy.mjs', import.meta.url), path);
  const result = execFileSync(process.execPath, [path], {input:'{"counts":[5,5]}'});
  assert.equal(JSON.parse(result).bits, 1);
});
