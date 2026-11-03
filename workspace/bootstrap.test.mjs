import test from 'node:test';
import assert from 'node:assert/strict';
import { seededWorkspace } from './bootstrap.mjs';
import { exampleArtifact } from './artifact.mjs';
const draft = { ...exampleArtifact(), title: 'Synthetic narrative', prose: 'A complete narrative ready for editing.' };
test('configured draft opens populated narrative in its own namespace', () => { const s = seededWorkspace({ id: 'fixture', draft }, () => null); assert.equal(s.key, 'pyramid-workspace-v1:fixture'); assert.equal(s.drafts.presentation.title, draft.title); assert.equal(s.view, 'narrative'); assert.equal(s.example.presentation, undefined); });
test('reload preserves edited content and view instead of applying seed again', () => { const edited = { ...draft, title: 'My edit' }; const s = seededWorkspace({ id: 'fixture', draft }, () => ({ drafts: { presentation: edited }, format: 'presentation', view: 'storyline' })); assert.equal(s.drafts.presentation.title, 'My edit'); assert.equal(s.view, 'storyline'); assert.equal(s.restored, true); });
test('malformed saved drafts fail instead of being overwritten', () => { assert.throws(() => seededWorkspace({ id: 'fixture', draft }, () => ({ drafts: {} })), /not been replaced/); assert.throws(() => seededWorkspace({ id: 'fixture', draft }, () => ({ drafts: { presentation: draft }, format: 'wrong' })), /not been replaced/); });
