import { FORMATS, validateArtifact } from './artifact.mjs';

export const priorities = ['Accuracy', 'Intent', 'Relevance', 'Clarity', 'Precision', 'Economy'];
const string = { type: 'string' };
const record = properties => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
export const reviewSchema = record({
  summary: string,
  edits: { type: 'array', items: record({
    field: { type: 'integer' }, before: string, after: string,
    priority: { type: 'string', enum: priorities }, why: string
  }) }
});

// Only these bindings can be edited. A model never supplies a property name or an object path.
function bindings(draft) {
  const fields = [];
  function add(owner, key, label) {
    if (owner[key].trim()) fields.push({ owner, key, label });
  }
  add(draft, 'title', 'Title');
  add(draft, 'answer', 'Main answer');
  draft.reasons.forEach((reason, i) => add(reason, 'claim', 'Reason ' + (i + 1)));
  if (!draft.pages?.length && !draft.review) add(draft, 'prose', 'Narrative');
  draft.cards.forEach((card, i) => {
    const name = (draft.format === 'presentation' ? 'Slide ' : 'Card ') + (i + 1);
    add(card, 'headline', name + ' · Headline');
    card.bullets.forEach((bullet, j) => add(bullet, 'text', name + ' · Point ' + (j + 1)));
  });
  draft.pages?.forEach((page, i) => {
    const name = 'Page ' + (i + 1);
    add(page, 'title', name + ' · Title');
    page.sections.forEach((section, j) => {
      const label = name + ' · Section ' + (j + 1);
      add(section, 'heading', label + ' · Heading');
      add(section, 'body', label);
    });
  });
  return fields;
}

export function reviewInput(draft) {
  const { format, audience, question, sourceText } = draft;
  const fields = bindings(draft).map(({ owner, key, label }, field) => ({ field, label, text: owner[key] }));
  return { format, audience, question, sourceText, fields };
}

const nonempty = value => typeof value === 'string' && !!value.trim();
export function validateReviewInput(input) {
  if (!FORMATS.includes(input?.format) || !['sourceText','audience','question'].every(key => typeof input[key] === 'string')
    || !Array.isArray(input.fields) || !input.fields.length
    || !input.fields.every((item, i) => item?.field === i && nonempty(item.label) && nonempty(item.text))) {
    throw Error('Add draft text before requesting a review.');
  }
}

export function validateReview(result, fields) {
  if (!nonempty(result?.summary) || !Array.isArray(result.edits) || result.edits.length > 12)
    throw Error('The review is incomplete. Try again.');
  const ranges = [];
  for (const edit of result.edits) {
    if (!Number.isInteger(edit?.field) || !fields[edit.field] || !priorities.includes(edit.priority)
      || ![edit.before, edit.after, edit.why].every(nonempty) || edit.before.trim() === edit.after.trim())
      throw Error('A suggestion is incomplete or targets an unknown field. Try again.');
    const text = fields[edit.field].text;
    const start = text.indexOf(edit.before), end = start + edit.before.length;
    if (start < 0 || text.lastIndexOf(edit.before) !== start)
      throw Error('A suggestion does not match a unique passage in this draft. Try again.');
    if (ranges.some(r => r.field === edit.field && start < r.end && end > r.start))
      throw Error('Two suggestions overlap. Try again for separate edits.');
    ranges.push({ field: edit.field, start, end, after: edit.after });
  }
  return ranges;
}

export function applyReview(draft, snapshot, edits) {
  if (JSON.stringify(reviewInput(draft)) !== JSON.stringify(snapshot))
    throw Error('The draft changed. Review it again before applying edits.');
  const ranges = validateReview({ summary: 'Selected edits', edits }, snapshot.fields);
  // A page and a saved version can share section references in memory.
  // Clone each editable branch independently of saved versions.
  const next = structuredClone(draft);
  if (draft.pages) next.pages = structuredClone(draft.pages);
  const fields = bindings(next);
  // Replace from right to left so earlier offsets remain valid, even for repeated replacement text.
  for (const { field, start, end, after } of ranges.sort((a, b) => b.start - a.start)) {
    const { owner, key } = fields[field];
    owner[key] = owner[key].slice(0, start) + after + owner[key].slice(end);
  }
  return validateArtifact(next);
}

// Show wording differences without guessing which reading is correct.
export function modalChange(before, after) {
  const words = text => text.toLowerCase().match(/\b(?:can|could|may|might|must|shall|should|will|would)\b/g) || [];
  const removed = words(before), added = words(after);
  for (let i = removed.length - 1; i >= 0; i--) {
    const match = added.indexOf(removed[i]);
    if (match >= 0) {
      removed.splice(i, 1);
      added.splice(match, 1);
    }
  }
  const from = removed.join(', '), to = added.join(', ');
  if (from === to) return '';
  if (!from) return 'Adds “' + to + '”';
  if (!to) return 'Removes “' + from + '”';
  return 'Changes “' + from + '” to “' + to + '”';
}
