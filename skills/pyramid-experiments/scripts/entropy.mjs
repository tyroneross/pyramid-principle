import { readFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const sum = xs => xs.reduce((a,b) => a+b, 0);
function check(ok, message) {
  if (!ok) throw new Error(message);
}
function entropy(weights) {
  const total = sum(weights);
  check(Number.isFinite(total) && total > 0, 'Expected a positive finite total');
  return sum(weights.map(w => {
    const p = w / total;
    return p ? -p * Math.log2(p) : 0;
  }));
}

export function calculate(input) {
  check(input && Object.keys(input).length === 1, 'Supply exactly one measure');
  const [kind] = Object.keys(input);
  check(['counts','memberships','joint'].includes(kind), 'Unknown measure');
  const rows = kind === 'counts' ? [input.counts] : input[kind];
  check(Array.isArray(rows) && Array.isArray(rows[0]) && rows[0].length >= 2,
    'Expected at least two categories');
  const k = rows[0].length;
  for (const row of rows) {
    check(Array.isArray(row) && row.length === k &&
      row.every(x => Number.isFinite(x) && x >= 0), 'Invalid weights or row dimensions');
  }
  if (kind === 'counts') {
    const counts = rows[0];
    check(counts.every(Number.isSafeInteger) && Number.isSafeInteger(sum(counts)), 'Expected safe integer counts');
    const bits = entropy(counts);
    return { total: sum(counts), bits, normalized: bits / Math.log2(k) };
  }
  if (kind === 'memberships') {
    check(rows.every(row => row.every(x => x <= 1) && Math.abs(sum(row)-1) < 1e-9),
      'Each membership row must sum to one');
    const itemBits = rows.map(entropy);
    return { itemBits, normalized: sum(itemBits) / rows.length / Math.log2(k) };
  }
  const totals = rows.map(sum);
  const total = sum(totals);
  check(Number.isFinite(total) && total > 0, 'Expected a positive finite joint weight');
  const priorBits = entropy(rows[0].map((_,j) => sum(rows.map(row => row[j]))));
  const remainingBits = sum(rows.map((row,i) => totals[i] ? totals[i]/total * entropy(row) : 0));
  return { priorBits, remainingBits, gainBits: Math.max(0, priorBits-remainingBits) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    console.log(JSON.stringify(calculate(JSON.parse(readFileSync(0, 'utf8')))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
