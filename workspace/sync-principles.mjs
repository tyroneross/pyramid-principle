import { readFile, writeFile } from 'node:fs/promises';
import { principlesBlock } from './principles.mjs';

const skill = name => new URL(`../skills/pyramid-${name}/SKILL.md`, import.meta.url);
const source = await readFile(skill('big-idea'), 'utf8');
const block = source.match(principlesBlock)?.[0];
if (!block) throw Error('Missing shared principles in pyramid-big-idea');
for (const name of ['principle-core', 'short-form', 'long-form', 'presentation', 'audit', 'refine']) {
  const file = skill(name);
  const text = await readFile(file, 'utf8');
  if (!principlesBlock.test(text)) throw Error(`Missing shared principles markers in ${name}`);
  const updated = text.replace(principlesBlock, () => block);
  if (updated !== text) await writeFile(file, updated);
}
