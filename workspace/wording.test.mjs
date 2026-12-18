import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { principlesBlock } from './principles.mjs';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const guide = await read('docs/wording-routes.md');
const shared = (await read('skills/pyramid-big-idea/SKILL.md')).match(principlesBlock)[0];

test('the common rules distinguish instructions, headings and observed results', () => {
  for (const word of ['specific verb', 'heading', 'observed change', 'scope', 'reading effort'])
    assert.ok(shared.includes(word), word);
});
test('the route guide covers each entry point and keeps review separate from edits', async () => {
  for (const name of ['big-idea','principle-core','audit','refine','presentation','short-form',
                      'long-form','source-integrity','experiments']) {
    const file = await read('skills/pyramid-' + name + '/SKILL.md');
    assert.ok(guide.includes('`pyramid-' + name + '`'));
    if (!['source-integrity','experiments'].includes(name))
      assert.equal(file.match(principlesBlock)?.[0], shared);
  }
  assert.match(guide, /pyramid-audit.*no edit/);
  assert.match(guide, /pyramid-refine.*actual behavior/);
  assert.match(guide, /pyramid-experiments.*opt-in/);
});

test('Cursor exposes every shipped skill and limits session context to writing', async () => {
  const manifest = JSON.parse(await read('.cursor-plugin/plugin.json'));
  const { readdir } = await import('node:fs/promises');
  const skills = await readdir(new URL('../skills/', import.meta.url), { withFileTypes: true });
  assert.deepEqual(manifest.skills, skills.filter(s => s.isDirectory() && s.name.startsWith('pyramid-'))
    .map(s => './skills/' + s.name).sort());
  for (const dir of manifest.skills) await read(dir + '/SKILL.md');
  const { hooks } = JSON.parse(await read(manifest.hooks));
  assert.deepEqual(Object.keys(hooks), ['sessionStart']);
  const { execFileSync } = await import('node:child_process');
  const { fileURLToPath } = await import('node:url');
  const command = hooks.sessionStart[0].command;
  assert.equal(command, 'sh "$CURSOR_PLUGIN_ROOT/hooks/writing-context.sh"');
  const out = execFileSync('/bin/sh', ['-c', command], {
    env: { CURSOR_PLUGIN_ROOT: fileURLToPath(new URL('../', import.meta.url)) },
    input: '{"prompt":"private sample"}', encoding: 'utf8'
  });
  const { additional_context: hint } = JSON.parse(out);
  assert.doesNotMatch(hint, /private sample/);
  for (const dir of manifest.skills.filter(s => !s.endsWith('experiments')))
    assert.ok(hint.includes(dir.split('/').pop()), dir);
  assert.match(hint, /Skip routine replies, math and code/);
  assert.match(hint, /Experiments require an explicit request/);
});
