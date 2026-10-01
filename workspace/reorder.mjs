// A drop names the card AFTER the insertion slot; null means the end.
export function insertCard(draft, id, beforeId) {
  const from = draft.cards.findIndex(c => c.id === id);
  if (from < 0 || beforeId === id || (draft.cards[from + 1]?.id || null) === beforeId) return false;
  if (beforeId !== null && !draft.cards.some(c => c.id === beforeId)) return false;
  const [card] = draft.cards.splice(from, 1);
  const to = beforeId === null ? draft.cards.length : draft.cards.findIndex(c => c.id === beforeId);
  draft.cards.splice(to, 0, card);
  return true;
}

export function insertionSlot(cards, point, gap = 20) {
  if (!cards.length) return null;
  const rows = [];
  for (const card of cards) {
    let row = rows.find(r => Math.abs(r[0].top - card.top) < 2);
    if (!row) rows.push(row = []);
    row.push(card);
  }
  const distance = row => Math.max(row[0].top - point.y, point.y - Math.max(...row.map(c => c.bottom)), 0);
  const row = rows.reduce((best, r) => distance(r) < distance(best) ? r : best);
  let card = row.reduce((best, c) => Math.abs((c.left + c.right) / 2 - point.x) < Math.abs((best.left + best.right) / 2 - point.x) ? c : best);
  let horizontal = row.length === 1;
  let after;
  if (point.y < row[0].top || point.y > Math.max(...row.map(c => c.bottom))) {
    horizontal = true; after = point.y > row[0].top; card = after ? row.at(-1) : row[0];
  } else after = horizontal ? point.y > (card.top + card.bottom) / 2 : point.x > (card.left + card.right) / 2;
  const index = cards.indexOf(card);
  const size = Math.min(12, gap * .65);
  return {
    beforeId: after ? cards[index + 1]?.id || null : card.id,
    left: horizontal ? card.left : (after ? card.right + gap / 2 : card.left - gap / 2) - size / 2,
    top: horizontal ? (after ? card.bottom + gap / 2 : card.top - gap / 2) - size / 2 : card.top,
    width: horizontal ? card.right - card.left : size,
    height: horizontal ? size : card.bottom - card.top
  };
}
