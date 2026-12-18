import { blankArtifact, validateArtifact } from './artifact.mjs';

// Flat records keep diffs small when moving a whole branch. Sibling order is file order.
export function newMap() {
  return { version: 1, title: '', audience: '', question: '', answer: '', nodes: [] };
}

export function fromDraft(draft) {
  const { title, audience, question, answer } = draft;
  const nodes = draft.reasons.map(({ id, claim }) => ({ id, parent: null, claim, quote: '' }));
  for (const card of draft.cards.filter(c => c.role === 'support')) {
    nodes.push({ id: card.id, parent: card.reasonId, claim: card.headline, quote: '' });
    for (const point of card.bullets)
      nodes.push({ id: crypto.randomUUID(), parent: card.id, claim: point.text, quote: point.quote });
  }
  return { version: 1, title, audience, question, answer, nodes };
}

export function hierarchy(map) {
  const groups = new Map();
  for (const node of map.nodes) {
    if (!groups.has(node.parent)) groups.set(node.parent, []);
    groups.get(node.parent).push(node);
  }
  const children = id => groups.get(id) || [];
  const rows = [];
  function visit(parent, prefix, reason) {
    children(parent).forEach((node, i) => {
      const number = prefix + (i + 1);
      rows.push({ node, number, reason: reason || node.id });
      if (number.split('.').length > 64) throw Error('Use at most 64 levels of support.');
      visit(node.id, number + '.', reason || node.id);
    });
  }
  visit(null, '', null);
  if (rows.length !== map.nodes.length) throw Error('Check for a missing parent or circular support.');
  return { rows, children };
}

export function validateMap(map) {
  const shape = (value, keys) => value && Object.keys(value).length === keys.split(' ').length && keys.split(' ').every(k => Object.hasOwn(value,k));
  if (!shape(map, 'answer audience nodes question title version') || map.version !== 1 ||
      !Array.isArray(map.nodes) || ![map.title,map.answer,map.audience,map.question].every(x => typeof x === 'string'))
    throw Error('Expected a version 1 argument map.');
  if (!map.title.trim() || !map.answer.trim()) throw Error('Add a title and main answer.');
  const ids = new Set();
  for (const n of map.nodes) {
    if (!shape(n,'claim id parent quote') || typeof n.id !== 'string' || !n.id.trim() || ids.has(n.id) ||
        typeof n.claim !== 'string' || !n.claim.trim() || typeof n.quote !== 'string' ||
        !(n.parent === null || typeof n.parent === 'string')) throw Error('Give each point a unique ID and a claim.');
    ids.add(n.id);
  }
  hierarchy(map);
  return map;
}

export function projectDraft(map, format) {
  const { title, audience, question, answer } = validateMap(map);
  const { rows, children } = hierarchy(map);
  const d = { ...blankArtifact(format), title, audience, question, answer };
  d.sourceText = rows.map(r => r.node.quote).filter(Boolean).join('\n\n');
  d.reasons = children(null).map(({ id, claim }) => ({ id, claim }));
  d.cards.push({ id: 'answer', role: 'answer', reasonId: '', headline: answer, bullets: [], notes: '' });
  for (const { node, reason } of rows) {
    const points = children(node.id);
    if (node.parent !== null && !points.length) continue;
    const bullets = points.map(p => ({ text: p.claim, quote: p.quote }));
    if (node.quote && node.parent === null) bullets.unshift({ text: node.claim, quote: node.quote });
    d.cards.push({ id: 'support-' + node.id, role: 'support', reasonId: reason, headline: node.claim, bullets, notes: '' });
  }
  // Imported IDs can overlap generated slide IDs.
  const used = new Set(d.reasons.map(r => r.id));
  for (const card of d.cards) {
    while (used.has(card.id)) card.id += '-';
    used.add(card.id);
  }
  if (format === 'short-form') d.prose = [answer, ...d.reasons.map(r => r.claim)].join('\n\n');
  if (format === 'long-form') d.prose = [answer, ...rows.map(({node,number}) =>
    (children(node.id).length || node.parent === null ? number + ' ' : '') + node.claim)].join('\n\n');
  return validateArtifact(d);
}
