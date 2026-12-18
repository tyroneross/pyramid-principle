import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createServer, generateDraft, modelConfig } from './server.mjs';
import { exampleArtifact } from './artifact.mjs';

const config = { apiKey: 'fixture-secret-never-real', base: 'https://provider.example/v1', model: 'fixture-model', local: false }; // nosec: Fake credential for mocked provider calls and key-redaction assertions; not a real secret.
const input = { format: 'presentation', sourceText: exampleArtifact().sourceText, audience: 'Authors', question: 'What should we build?', answer: '' };
function fixtureResponse(draft = exampleArtifact()) { return Response.json({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(draft) } }] }); }

test('generation uses the actual format skill and structured schema, retaining original source', async () => {
  for (const format of ['presentation', 'short-form', 'long-form']) {
    const value = exampleArtifact(); value.format = format; value.sourceText = 'a model rewrite must not survive'; value.cards.forEach(c => c.bullets.forEach(b => b.quote = ''));
    let request;
    const result = await generateDraft({ ...input, format }, config, { fetchImpl: async (url, options) => { request = JSON.parse(options.body); assert.equal(url, 'https://provider.example/v1/chat/completions'); return fixtureResponse(value); } });
    assert.equal(result.draft.sourceText, input.sourceText);
    assert.equal(request.response_format.json_schema.strict, true);
    assert.match(request.messages[0].content, /Pyramid Principle Core/);
    assert.match(request.messages[0].content, format === 'presentation' ? /Pyramid Presentation/ : format === 'short-form' ? /Pyramid Short-Form/ : /Pyramid Long-Form/);
    assert.match(request.messages[0].content, /one complete sentence that states a point of view and conveys what's at stake/);
    const bigIdea = await readFile(new URL('../skills/pyramid-big-idea/SKILL.md', import.meta.url), 'utf8');
    assert.doesNotMatch(request.messages[0].content, /map-cli|skill-map-sync/);
    assert.equal(request.messages[0].content.split(bigIdea.replace(/<!-- host sync -->[\s\S]*?<!-- end host sync -->/, '')).length, 2);
    assert.equal(request.messages[0].content.split('## Choose what matters').length, 2);
    const priorities = request.messages[0].content.split('## Editorial priorities')[1].split('## Direct Language')[0];
    const checks = [...priorities.matchAll(/^\d+\. \*\*(\w+)\.\*\*/gm)].map(match => match[1]);
    assert.deepEqual(checks, ['Accuracy', 'Intent', 'Relevance', 'Clarity', 'Precision', 'Economy']);
    assert.match(request.messages[0].content, /A finding can express the consequence in its main clause/);
    assert.match(priorities, /Leave a condition implicit/);
    assert.match(priorities, /only if.*at most.*unless/);
    assert.match(priorities, /keep the writer’s modal verb unless/);
    assert.match(request.messages[0].content, /If stakes are missing, keep the claim grounded/);
  }
});
test('provider rejection, refusal, malformed JSON, and wrong format do not become drafts', async () => {
  for (const response of [new Response('', { status: 401 }), Response.json({ choices: [{ message: { refusal: 'no' } }] }), Response.json({ choices: [{ message: { content: 'not JSON' } }] }), fixtureResponse({ ...exampleArtifact(), format: 'short-form' })]) {
    await assert.rejects(generateDraft(input, config, { fetchImpl: async () => response }));
  }
});
test('fabricated excerpts and truncation are rejected', async () => {
  const value = exampleArtifact(); value.cards[0].bullets[0].quote = 'unsupported quotation';
  await assert.rejects(generateDraft(input, config, { fetchImpl: async () => fixtureResponse(value) }), /does not match/);
  await assert.rejects(generateDraft(input, config, { fetchImpl: async () => Response.json({ choices: [{ finish_reason: 'length', message: { content: '{}' } }] }) }), /output space/);
});
test('provider metadata and an intended answer cannot be silently rewritten', async () => {
  const result = await generateDraft(input, config, { fetchImpl: async () => fixtureResponse() });
  assert.equal(result.draft.audience, input.audience);
  assert.equal(result.draft.question, input.question);
  await assert.rejects(generateDraft({ ...input, answer: 'The supplied decision must stay exact.' }, config, { fetchImpl: async () => fixtureResponse() }), /changed your supplied/);
  await assert.rejects(generateDraft(input, config, { fetchImpl: async () => new Response('fixture-secret-must-not-be-echoed', { status: 200 }) }), error => !error.message.includes('fixture-secret') && /unreadable response/.test(error.message));
});
test('missing credentials fail before a request; custom loopback endpoints allow no key', async () => {
  await assert.rejects(generateDraft(input, { ...config, apiKey: '' }, { fetchImpl: () => { throw Error('must not call'); } }), /No API key/);
  assert.equal(modelConfig({ PYRAMID_API_BASE: 'http://127.0.0.1:1234/v1' }).local, true);
  assert.equal(modelConfig({ OPENROUTER_API_KEY: 'fixture' }).base, 'https://openrouter.ai/api/v1');
});
test('HTTP config does not expose the key; foreign origins and hostnames cannot generate', async t => {
  let calls = 0;
  const server = createServer({ config, fetchImpl: async () => { calls++; return fixtureResponse(); } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const metadata = await (await fetch(`${base}/api/config`)).text();
  assert.ok(!metadata.includes(config.apiKey));
  assert.deepEqual(JSON.parse(metadata), { ready: true, model: config.model, provider: 'provider.example', researchAvailable: false });
  for (const origin of ['https://foreign.example', undefined]) {
    const response = await fetch(`${base}/api/generate`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(origin ? { Origin: origin } : {}) }, body: JSON.stringify(input) });
    assert.equal(response.status, 403);
  }
  const foreignHostStatus = await new Promise(resolve => http.get(`${base}/api/config`, { headers: { Host: 'foreign.example' } }, response => { response.resume(); resolve(response.statusCode); }));
  assert.equal(foreignHostStatus, 403);
  assert.equal((await fetch(`${base}/server.mjs`)).status, 404);
  assert.equal((await fetch(`${base}/../package.json`)).status, 404);
  assert.equal(calls, 0);
  const valid = await fetch(`${base}/api/generate`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: base }, body: JSON.stringify(input) });
  assert.equal(valid.status, 200);
  assert.equal(calls, 1);
});
test('HTTP malformed and oversized payloads fail without calling the provider', async t => {
  const server = createServer({ config, fetchImpl: () => { throw Error('must not call'); } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const headers = { 'Content-Type': 'application/json', Origin: base };
  assert.equal((await fetch(`${base}/api/generate`, { method: 'POST', headers, body: '{broken' })).status, 400);
  assert.equal((await fetch(`${base}/api/generate`, { method: 'POST', headers, body: 'x'.repeat(1024 * 1024 + 1) })).status, 413);
});

test('Save JSON persists a private portable file and serves it without a model call', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'pyramid-export-'));
  const server = createServer({ config, exportDirectory: pathToFileURL(`${directory}/`), fetchImpl: () => { throw Error('must not call'); } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => { await new Promise(resolve => server.close(resolve)); await rm(directory, { recursive: true }); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const headers = { 'Content-Type': 'application/json', Origin: base };
  const value = exampleArtifact(); value.title = '../../name with / paths';
  value.pages=[{id:'page-fixture',title:'About',sections:[{id:'section-fixture',level:2,heading:'Work',body:'A complete authored paragraph.'}]}];
  value.review={todayPages:structuredClone(value.pages),proposedPages:structuredClone(value.pages),sourceUrl:'',sourceLabel:'Synthetic source',capturedAt:'',alternates:[{id:'option-a',name:'Option A',basedOn:'proposed',createdAt:'2026-11-04T06:00:00Z',pages:structuredClone(value.pages)}],drafts:[{versionId:'today',pages:structuredClone(value.pages)}]};
  const response = await fetch(`${base}/api/save`, { method: 'POST', headers, body: JSON.stringify(value) });
  assert.equal(response.status, 200);
  const saved = await response.json();
  assert.ok(saved.path.startsWith(`${directory}/`));
  assert.ok(!saved.name.includes('/'));
  assert.deepEqual(JSON.parse(await readFile(saved.path, 'utf8')), value);
  const downloaded = await fetch(`${base}${saved.url}`);
  assert.equal(downloaded.status, 200);
  assert.match(downloaded.headers.get('content-disposition'), /attachment/);
  assert.deepEqual(await downloaded.json(), value);
  assert.equal((await fetch(`${base}/api/save`, { method: 'POST', headers, body: '{}' })).status, 400);
  assert.equal((await fetch(`${base}/api/save`, { method: 'POST', headers: { ...headers, Origin: 'https://foreign.example' }, body: JSON.stringify(value) })).status, 403);
});

test('supplied starting draft is validated and available without model calls',async t=>{
 const draft={...exampleArtifact(),title:'Fixture supplied narrative',prose:'The complete story.'};
 const server=createServer({config,initialArtifact:draft,workspaceId:'fixture-about',fetchImpl:()=>{throw Error('No provider request expected');}});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>new Promise(resolve=>server.close(resolve)));const seed=await(await fetch(`http://127.0.0.1:${server.address().port}/api/bootstrap`)).json();assert.equal(seed.id,'fixture-about');assert.equal(seed.draft.prose,'The complete story.');assert.equal(seed.draft.answer,draft.answer);assert.throws(()=>createServer({initialArtifact:{bad:'shape'}}),/Draft/);
});

test('topic angles use Big Idea selection while unresearched proposals stay qualified', async () => {
  const draft = exampleArtifact();
  for (const card of draft.cards) for (const bullet of card.bullets) bullet.quote = '';
  const recommendations = ['Compare alternatives.', 'Explain the mechanism.', 'Assess the cost.'];
  const result = await generateDraft({ ...input, inputMode: 'topic', sourceText: 'Scheduling' }, config, {
    fetchImpl: async (_, options) => {
      const prompt = JSON.parse(options.body).messages[0].content;
      assert.match(prompt, /Choose by relevance, then validity, then significance/);
      assert.match(prompt, /Distinguish the angles by audience question/);
      return fixtureResponse({ draft, recommendations });
    }
  });
  assert.equal(result.proposalOnly, true);
  assert.deepEqual(result.recommendations, recommendations);
  assert.ok(result.draft.cards.every(card => card.notes.startsWith('Unverified topic proposal.')));
});
