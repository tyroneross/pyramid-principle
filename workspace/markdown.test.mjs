import test from 'node:test';
import assert from 'node:assert/strict';
import { draftMarkdown, formattedCopy } from './markdown.mjs';
import { blankArtifact, exampleArtifact } from './artifact.mjs';

test('copy separates ideas and preserves heading hierarchy, emphasis, links and lists', () => {
  const source = '# Proposal\n\n## Decision\n\nWe **should** pilot support.\n\nWe need *two* checks.\n\n1. First\n2. Second\n\n[Plan](https://example.org/)';
  const draft = { ...blankArtifact('short-form'), title: 'Proposal', prose: source };
  assert.equal(draftMarkdown(draft, 'narrative'), source);
  const { html, plain } = formattedCopy(source);
  for (const tag of ['h1','h2','strong','em','ol','li','p','a']) assert.ok(html.includes('<' + tag));
  assert.match(html, /margin:0 0 9pt/);
  assert.match(plain, /We should pilot support.\n\nWe need two checks./);
  assert.match(plain, /1\. First\n2\. Second/);
  assert.match(plain, /Plan \(https:\/\/example.org\/\)/);
});

test('table, code and untrusted markup remain data', () => {
  const {html} = formattedCopy('| Date | Cost |\n| --- | --- |\n| Tue | 5 |\n\n```\n<b>literal</b>\n```\n\n[bad](javascript:alert%281%29) ![image](https://example.org/)\n\n<script>bad()</script>');
  assert.match(html, /<table/);
  assert.match(html, /&lt;b&gt;literal/);
  assert.doesNotMatch(html, /<script|<img|href=|javascript:/);
});

test('copy uses the working pages or slide track without reference notes or older versions', () => {
  const draft = exampleArtifact();
  draft.pages = [{id:'p',title:'Current',sections:[{id:'s', level:2,heading:'Plan',body:'Use this.'}]}];
  assert.equal(draftMarkdown(draft, 'pages'), '# Current\n\n## Plan\n\nUse this.\n');
  const slides = draftMarkdown(draft, 'storyline');
  assert.ok(slides.includes(draft.cards[0].headline));
  assert.ok(!slides.includes('Use this.'));
  assert.ok(!slides.includes(draft.sourceText));
});
