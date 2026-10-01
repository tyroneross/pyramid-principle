import test from 'node:test';
import assert from 'node:assert/strict';
import { validateArtifact, exampleArtifact, blankArtifact, moveCard, reviewDraft } from './artifact.mjs';

test('JSON round trip preserves the complete argument and exact source', () => {
  const draft = exampleArtifact();
  assert.deepEqual(validateArtifact(JSON.parse(JSON.stringify(draft))), draft);
});
test('all writing formats can start blank', () => {
  for (const format of ['short-form', 'long-form', 'presentation']) assert.equal(validateArtifact(blankArtifact(format)).format, format);
});
test('dangling support and duplicate IDs are rejected', () => {
  const draft = exampleArtifact();
  draft.cards[1].reasonId = 'not-a-reason';
  assert.throws(() => validateArtifact(draft), /valid supporting reason/);
  draft.cards[1].reasonId = draft.reasons[0].id;
  draft.cards[1].id = draft.cards[0].id;
  assert.throws(() => validateArtifact(draft), /unique/);
});
test('source excerpts must match exactly, including punctuation', () => {
  const draft = exampleArtifact();
  draft.cards[0].bullets[0].quote += ' fabricated';
  assert.throws(() => validateArtifact(draft), /does not match/);
});
test('reordering preserves stable IDs, reason relationships, and source excerpts', () => {
  const draft = exampleArtifact();
  const before = structuredClone(draft.cards[1]);
  moveCard(draft, draft.cards[1].id, draft.cards[3].id);
  assert.deepEqual(draft.cards[3], before);
  validateArtifact(draft);
  moveCard(draft, draft.cards[3].id, draft.cards[0].id);
  assert.deepEqual(draft.cards[0], before);
  assert.ok(reviewDraft(draft).some(n => /Move the answer/.test(n)));
});
test('invalid versions, roles, nested types, and extra fields cannot enter the editor', () => {
  for (const mutate of [d => d.schemaVersion = 2, d => d.cards[0].role = 'whatever', d => d.cards[0].bullets = 'text', d => d.apiKey = 'nope', d => d.reasons[0].claim = 9]) {
    const draft = exampleArtifact(); mutate(draft); assert.throws(() => validateArtifact(draft));
  }
});
test('non-support cards cannot hide a parent reference', () => {
  const draft = exampleArtifact(); draft.cards[0].reasonId = draft.reasons[0].id;
  assert.throws(() => validateArtifact(draft), /Only support/);
});
