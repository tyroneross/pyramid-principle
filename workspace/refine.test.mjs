import { principlesBlock } from './principles.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { blankArtifact, exampleArtifact } from './artifact.mjs';
import { applyReview, modalChange, reviewInput, validateReview, priorities } from './refine.mjs';
import { createServer, refineDraft } from './server.mjs';

const sample = { ...blankArtifact('short-form'), prose: 'One. Two. Three.' };
const input = reviewInput(sample);
const edit = { field: 0, before: 'One.', after: 'Second.', priority: 'Clarity', why: 'Names the sequence.' };
const report = (...edits) => ({ summary: 'Review complete.', edits });
const config = { base: 'http://localhost', model: 'default', local: true };
const response = value => Response.json({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(value) } }] });

test('review presents optional changes and safely replaces only selected ranges', () => {
  const second = { ...edit, before: 'Two.', after: 'One. $&' };
  assert.equal(applyReview(sample, input, [second]).prose, 'One. One. $& Three.');
  assert.equal(applyReview(sample, input, [second, edit]).prose, 'Second. One. $& Three.');
  assert.equal(sample.prose, 'One. Two. Three.');
  assert.deepEqual(validateReview(report(), input.fields), []);
});

test('rejects stale context, ambiguous, missing, identical, overlapping or invalid edits', () => {
  assert.throws(() => applyReview({ ...sample, audience: 'New audience' }, input, [edit]), /changed/);
  for (const bad of [{ before: '.' }, { before: 'Missing' }, { after: 'One.' }, { after: '' }, { priority: 'Other' }, { field: -1 }, { field: 'sourceText' }, { why: '' }])
    assert.throws(() => applyReview(sample, input, [{ ...edit, ...bad }]));
  assert.throws(() => applyReview(sample, input, [edit, { ...edit, before: 'One. Two.' }]), /overlap/);
  assert.throws(() => validateReview(report(...Array(13).fill(edit)), input.fields), /incomplete/);
});

test('slides keep IDs, reason links, notes, source text and exact quotations', () => {
  const draft = exampleArtifact(), snapshot = reviewInput(draft);
  const field = snapshot.fields.find(f => f.label.includes('Point 1'));
  const next = applyReview(draft, snapshot, [{ ...edit, field: field.field, before: field.text }]);
  assert.equal(next.sourceText, draft.sourceText);
  const changed = next.cards.flatMap(card => card.bullets).find(b => b.text === edit.after);
  assert.ok(changed);
  changed.text = field.text;
  assert.deepEqual(next, draft);
});

test('structured review edits working pages without sending originals or saved versions', () => {
  const page = { id: 'p', title: 'Scope', sections: [{ id: 's', level: 2, heading: 'Finding', body: 'One.' }] };
  const draft = { ...sample, pages: [page], review: { todayPages: [{ ...page, title: 'Private original' }], proposedPages: [], sourceUrl: '', sourceLabel: '', capturedAt: '' } };
  const snapshot = reviewInput(draft);
  assert.ok(!JSON.stringify(snapshot).includes('Private original'));
  assert.ok(!JSON.stringify(snapshot).includes(sample.prose));
  const field = snapshot.fields.find(f => f.text === 'One.').field;
  const next = applyReview(draft, snapshot, [{ ...edit, field }]);
  assert.equal(next.pages[0].sections[0].body, edit.after);
  assert.equal(next.prose, sample.prose);
  assert.deepEqual(next.review, draft.review);
  assert.throws(() => applyReview(draft, snapshot, [{ ...edit, before: 'Scope', after: 'x'.repeat(501) }]), /size/);
});

test('flags changed wording without treating the unchanged modal as removed', () => {
  assert.equal(modalChange('We should act and they will see.', 'We should act.'), 'Removes “will”');
  assert.equal(modalChange('They could apply', 'They may apply'), 'Changes “could” to “may”');
  assert.equal(modalChange('They would arrive', 'They would arrive earlier'), '');
});

test('every format and model receives the same independent review contract', async () => {
  const prompts = new Set();
  for (const model of ['opus','sonnet','neon','sol']) {
    for (const format of ['short-form','long-form','presentation']) {
      const result = await refineDraft({ ...input, format, model }, config, { fetchImpl: async (_, options) => {
        const request = JSON.parse(options.body);
        assert.equal(request.model, model);
        assert.equal(request.response_format.json_schema.name, 'pyramid_review');
        assert.equal(request.response_format.json_schema.strict, true);
        assert.equal(JSON.parse(request.messages[1].content).format, format);
        const prompt = request.messages[0].content;
        assert.match(prompt, /## Editorial priorities/);
        assert.equal(prompt.split('## Choose what matters').length, 2);
        assert.match(prompt, /# Review and refine/);
        assert.match(prompt, /Select ideas before shortening sentences/);
        assert.match(prompt, /Separate logical hierarchy from reading order/);
        assert.deepEqual([...prompt.matchAll(/^\d+\. \*\*(\w+)\.\*\*/gm)].map(m=>m[1]).slice(0,6), priorities);
        prompts.add(prompt);
        return response(report(edit, { ...edit, priority: 'Accuracy', before: 'Two.' }));
      }});
      assert.equal(result.model, model);
      assert.equal(result.edits[0].priority, 'Accuracy');
    }
  }
  assert.equal(prompts.size, 1);
});

test('review route checks origin, empty input, malformed results and successful review', async t => {
  let calls = 0;
  const server = createServer({ config, fetchImpl: async () => response(++calls === 1 ? report({ ...edit, field: 999 }) : report(edit)) });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const origin = 'http://127.0.0.1:' + server.address().port;
  const post = (body, from = origin) => fetch(origin + '/api/refine', { method: 'POST', headers: { origin: from, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  assert.equal((await post(input, 'https://example.org')).status, 403);
  assert.equal((await post({ ...input, fields: [] })).status, 400);
  assert.equal(calls, 0);
  assert.equal((await post(input)).status, 400);
  assert.deepEqual(await (await post(input)).json(), { ...report(edit), model: config.model });
});

test('all three plugin manifests share the same portable skill set', async () => {
  const root = new URL('../', import.meta.url);
  const json = async name => JSON.parse(await readFile(new URL(name, root)));
  const pkg = await json('package.json');
  for (const host of ['claude','codex','antigravity']) {
    const folder = '.' + host + '-plugin/';
    const manifest = await json(folder + 'plugin.json');
    assert.equal(manifest.name, 'pyramid-principle');
    assert.ok(pkg.files.includes(folder));
    if (host === 'antigravity') assert.equal(manifest.version, pkg.version);
  }
  const skills = await readdir(new URL('skills/', root), { withFileTypes: true });
  const names = skills.filter(item => item.isDirectory()).map(s => s.name);
  assert.ok(names.includes('pyramid-refine'));
  for (const name of names) {
    const skill = new URL('skills/' + name + '/SKILL.md', root);
    const content = await readFile(skill, 'utf8');
    assert.doesNotMatch(content, /CLAUDE_PLUGIN_ROOT/);
    for (const match of content.matchAll(/`(\.\.\/[^\s`]+\.md)`/g)) await readFile(new URL(match[1], skill));
  }
});

test('standalone writing and review skills embed the canonical principles exactly once', async () => {
  const readSkill = name => readFile(new URL(`../skills/pyramid-${name}/SKILL.md`, import.meta.url), 'utf8');
  const original = await readSkill('big-idea');
  const shared = original.match(principlesBlock)?.[0];
  assert.ok(shared?.includes('## Choose what matters'));
  for (const name of ['big-idea', 'principle-core', 'short-form', 'long-form', 'presentation', 'audit', 'refine']) {
    const text = await readSkill(name);
    assert.deepEqual(text.match(new RegExp(principlesBlock.source, 'g')), [shared], name + ' needs npm run sync:principles');
  }
  assert.doesNotMatch(await readSkill('source-integrity'), principlesBlock);
});
