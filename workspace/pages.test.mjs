import test from 'node:test';
import assert from 'node:assert/strict';
import { branchEnd, reorderSection, setSectionDepth, narrativePages, pagesMarkdown, validatePages } from './pages.mjs';
import { blankArtifact, validateArtifact, artifactSchema, workspaceArtifactSchema } from './artifact.mjs';
const sections = () => [
    { id: 'a', level: 2, heading: 'Current work', body: 'Work paragraph.' },
    { id: 'b', level: 3, heading: 'AI', body: 'AI detail.' },
    { id: 'c', level: 3, heading: 'Investing', body: 'Founder perspective.' },
    { id: 'd', level: 2, heading: 'Background', body: 'Prior work.' },
    { id: 'e', level: 3, heading: 'Research', body: 'Simulation.' }
];
test('section moves retain the parent with all its children', () => { const s = sections(); assert.equal(branchEnd(s, 0), 3); assert.equal(reorderSection(s, 0, 1), true); assert.deepEqual(s.map(s => s.id), ['d', 'e', 'a', 'b', 'c']); assert.equal(reorderSection(s, 1, 1), false); });
test('unnesting places a child after the remaining parent subtree', () => { const s = sections(); assert.equal(setSectionDepth(s, 1, -1), true); assert.deepEqual(s.map(s => s.id), ['a', 'c', 'b', 'd', 'e']); assert.equal(s[2].level, 2); validatePages([{ id: 'page', title: 'About', sections: s }]); });
test('nesting carries descendants and rejects excessive depth', () => { const s = sections(); assert.equal(setSectionDepth(s, 3, 1), true); assert.equal(s[3].level, 3); assert.equal(s[4].level, 4); assert.equal(setSectionDepth(s, 3, 1), false); });
test('optional pages round trip without changing the strict model generation schema', () => { const d = { ...blankArtifact(), pages: [{ id: 'page', title: 'About', sections: sections() }] }; assert.deepEqual(validateArtifact(JSON.parse(JSON.stringify(d))), d); assert.equal(artifactSchema.properties.pages, undefined); assert.ok(workspaceArtifactSchema.properties.pages); assert.equal(workspaceArtifactSchema.required.includes('pages'), false); });
test('page validation rejects duplicate IDs, unsupported fields and skipped heading parents', () => { const d = { ...blankArtifact(), pages: [{ id: 'page', title: 'About', sections: sections() }] }; d.pages[0].sections[0].level = 3; assert.throws(() => validateArtifact(d), /parent/); d.pages[0].sections[0].level = 2; d.pages[0].sections[0].id = 'page'; assert.throws(() => validateArtifact(d), /unique/); d.pages[0].sections[0].id = 'a'; d.pages[0].privateField = 'unsupported'; assert.throws(() => validateArtifact(d), /not supported/); });
test('explicit markdown headings form pages and retain body paragraphs', () => { const prose = '# About\n\n## Current work\n\nOne paragraph.\n\n### AI\n\nSupporting detail.\n\n# Contact\n\n## Reach me\n\nContact content.'; const pages = narrativePages(prose, 'Draft'); assert.equal(pages.length, 2); assert.equal(pages[0].sections[0].body, 'One paragraph.'); assert.equal(pages[0].sections[1].level, 3); assert.match(pagesMarkdown(pages), /### AI\n\nSupporting detail\./); });
test('plain prose stays intact rather than guessing which sentences are headings', () => { const prose = 'An opening.\n\nAnother paragraph.'; assert.equal(narrativePages(prose, 'About')[0].sections[0].body, prose); });
