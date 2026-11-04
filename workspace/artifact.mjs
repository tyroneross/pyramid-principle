import { textReviewSchema, validateTextReview } from './text-review.mjs';
import { pagesSchema, validatePages } from './pages.mjs';
export const FORMATS = ['presentation', 'short-form', 'long-form'];
export const ORDERS = ['structural', 'comparative', 'chronological', 'deductive'];
export const ROLES = ['answer', 'support', 'context', 'closing'];
const string = { type: 'string' };
const object = properties => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const array = items => ({ type: 'array', items });
export const artifactSchema = object({
  schemaVersion: { type: 'integer', enum: [1] },
  format: { type: 'string', enum: FORMATS },
  title: string, audience: string, question: string, answer: string,
  order: { type: 'string', enum: ORDERS },
  sourceText: string,
  prose: string,
  reasons: array(object({ id: string, claim: string })),
  cards: array(object({
    id: string, role: { type: 'string', enum: ROLES }, reasonId: string,
    headline: string, notes: string,
    bullets: array(object({ text: string, quote: string }))
  }))
});

export const workspaceArtifactSchema = { ...artifactSchema, properties: { ...artifactSchema.properties, pages: pagesSchema, review: textReviewSchema } };

// Shared by the browser and server. Keep the exported shape closed and versioned.
export function validateArtifact(value) {
  function walk(node, schema, path) {
    if (schema.type === 'object') {
      if (!node || typeof node !== 'object' || Array.isArray(node)) throw Error(`${path} must be an object.`);
      for (const key of Object.keys(node)) if (!Object.hasOwn(schema.properties, key)) throw Error(`${path}.${key} is not supported.`);
      for (const key of schema.required) {
        if (!Object.hasOwn(node, key)) throw Error(`${path}.${key} is missing.`);
      }
      for (const key of Object.keys(node)) walk(node[key], schema.properties[key], `${path}.${key}`);
    } else if (schema.type === 'array') {
      if (!Array.isArray(node)) throw Error(`${path} must be a list.`);
      node.forEach((item, i) => walk(item, schema.items, `${path}[${i}]`));
    } else {
      if (schema.type === 'integer' ? !Number.isInteger(node) : typeof node !== schema.type) throw Error(`${path} must be ${schema.type}.`);
      if (schema.enum && !schema.enum.includes(node)) throw Error(`${path} has an unsupported value.`);
    }
  }
  walk(value, workspaceArtifactSchema, 'Draft');
  if (value.pages !== undefined) validatePages(value.pages);
  if (value.review !== undefined) validateTextReview(value.review);
  const allIds = new Set();
  for (const item of [...value.reasons, ...value.cards]) {
    if (!item.id.trim() || allIds.has(item.id)) throw Error('Each card and reason needs a unique, nonempty ID.');
    allIds.add(item.id);
  }
  const reasonIds = new Set(value.reasons.map(r => r.id));
  for (const card of value.cards) {
    if (card.role === 'support' && !reasonIds.has(card.reasonId)) throw Error(`Slide “${card.headline}” needs a valid supporting reason.`);
    if (card.role !== 'support' && card.reasonId !== '') throw Error('Only support cards can link to a reason.');
    for (const bullet of card.bullets) {
      if (bullet.quote && !value.sourceText.includes(bullet.quote)) throw Error(`An excerpt on “${card.headline}” does not match the source. Use an exact excerpt or leave it empty.`);
    }
  }
  return value;
}

export function blankArtifact(format = 'presentation') {
  return { schemaVersion: 1, format, title: '', audience: '', question: '', answer: '', order: 'structural', sourceText: '', prose: '', reasons: [], cards: [] };
}

export function moveCard(draft, id, targetId) {
  const from = draft.cards.findIndex(c => c.id === id);
  const to = draft.cards.findIndex(c => c.id === targetId);
  if (from < 0 || to < 0 || from === to) return;
  const [card] = draft.cards.splice(from, 1);
  draft.cards.splice(to, 0, card);
}

// Attaching a new brief is explicit: preserve claims and reject broken excerpt bindings.
export function attachBrief(draft, brief) {
  const attached = structuredClone(draft);
  for (const field of ['sourceText', 'audience', 'question']) attached[field] = brief[field];
  try { return validateArtifact(attached); }
  catch (error) {
    if (error.message.includes('does not match')) throw Error('An existing excerpt does not match this material. Keep the original source, or update or remove that excerpt before attaching.');
    throw error;
  }
}

export function reviewDraft(draft) {
  const notes = [];
  if (!draft.answer.trim()) notes.push('State the main answer before building the supporting argument.');
  if (!draft.question.trim()) notes.push('Name the audience’s question so you can test whether the answer addresses it.');
  if (!draft.reasons.length) notes.push('Add the distinct reasons that support your main answer.');
  for (const reason of draft.reasons) {
    if (!reason.claim.trim()) notes.push('Write each supporting reason as a claim.');
    else if (!draft.cards.some(c => c.reasonId === reason.id)) notes.push(`Add a card for: ${reason.claim}`);
  }
  if (draft.format === 'presentation') {
    const firstAnswer = draft.cards.findIndex(c => c.role === 'answer');
    if (firstAnswer < 0) notes.push('Add a slide that states the main answer.');
    if (firstAnswer >= 0 && draft.cards.slice(0, firstAnswer).some(c => c.role !== 'context')) notes.push('Move the answer before its supporting slides.');
  }
  if (draft.cards.some(c => !c.headline.trim())) notes.push('Give every card one assertion headline.');
  const missing = draft.cards.flatMap(c => c.bullets).filter(b => b.text.trim() && !b.quote).length;
  if (missing) notes.push(`${missing} supporting point${missing === 1 ? '' : 's'} have no source excerpt. Review their support before presenting.`);
  return notes;
}

export function exampleArtifact() {
  const sourceText = 'The Pyramid Principle plugin has separate skills for short-form writing, long-form writing, and presentations. The presentation workspace should let the user choose a big idea for each slide and add supporting bullet points. The overall presentation should follow Pyramid Principle structure. The user should be able to paste information, drag and drop slide cards, and save an AI-readable JSON file. The user wants draft generation through a connected model API.';
  return {
    ...blankArtifact(), title: 'Turn ideas into a clear argument', audience: 'People drafting a presentation',
    question: 'How should the Pyramid Principle workspace help people build a presentation?',
    answer: 'Build a presentation around one main answer, with editable slide cards that show its support.', sourceText,
    reasons: [
      { id: 'reason-structure', claim: 'A visible hierarchy connects every slide to the main answer.' },
      { id: 'reason-editing', claim: 'Editable cards let the author shape each slide and its order.' },
      { id: 'reason-handoff', claim: 'A connected draft and JSON file keep the work usable by AI.' }
    ],
    cards: [
      { id: 'slide-answer', role: 'answer', reasonId: '', headline: 'Build your deck around one clear answer', notes: '', bullets: [
        { text: 'State the answer your audience needs before showing the support.', quote: 'The overall presentation should follow Pyramid Principle structure.' },
        { text: 'Use the supporting reasons to organize the slides that follow.', quote: '' }
      ] },
      { id: 'slide-structure', role: 'support', reasonId: 'reason-structure', headline: 'Give every slide a place in the argument', notes: '', bullets: [
        { text: 'Choose one big idea for each slide.', quote: 'The presentation workspace should let the user choose a big idea for each slide and add supporting bullet points.' },
        { text: 'Link the slide to the reason it supports.', quote: '' }
      ] },
      { id: 'slide-editing', role: 'support', reasonId: 'reason-editing', headline: 'Shape the story by moving and editing cards', notes: '', bullets: [
        { text: 'Drag cards to change the presentation sequence.', quote: 'The user should be able to paste information, drag and drop slide cards, and save an AI-readable JSON file.' },
        { text: 'Edit the main idea and supporting points together.', quote: 'The presentation workspace should let the user choose a big idea for each slide and add supporting bullet points.' }
      ] },
      { id: 'slide-handoff', role: 'support', reasonId: 'reason-handoff', headline: 'Keep the draft editable by people and AI', notes: '', bullets: [
        { text: 'Generate a draft from the source material through a connected model.', quote: 'The user wants draft generation through a connected model API.' },
        { text: 'Save the complete structure in readable JSON.', quote: 'The user should be able to paste information, drag and drop slide cards, and save an AI-readable JSON file.' }
      ] }
    ]
  };
}
