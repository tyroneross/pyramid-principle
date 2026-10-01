import test from 'node:test';
import assert from 'node:assert/strict';
import { insertCard, insertionSlot } from './reorder.mjs';

const rect = (id, left, top) => ({ id, left, top, right:left+280, bottom:top+240 });
const cards = [rect('a',0,0),rect('b',300,0),rect('c',600,0),rect('d',0,260),rect('e',300,260)];
test('grid insertion markers occupy gaps rather than target cards', () => {
  for (const x of [275,295,310]) {
    const slot = insertionSlot(cards, {x,y:100});
    assert.equal(slot.beforeId, 'b');
    assert.ok(slot.left >= cards[0].right);
    assert.ok(slot.left+slot.width <= cards[1].left);
  }
  const rowGap = insertionSlot(cards, {x:800,y:250});
  assert.equal(rowGap.beforeId, 'd');
  assert.ok(rowGap.top >= cards[2].bottom);
  assert.ok(rowGap.top+rowGap.height <= cards[3].top);
});
test('single-column slots support both boundaries and the end', () => {
  const column = [cards[0],cards[3]];
  assert.equal(insertionSlot(column,{x:140,y:10}).beforeId,'a');
  const middle = insertionSlot(column,{x:140,y:240});
  assert.equal(middle.beforeId,'d'); assert.ok(middle.top >= 240 && middle.top+middle.height <= 260);
  assert.equal(insertionSlot(column,{x:140,y:499}).beforeId,null);
  assert.equal(insertionSlot([],{x:0,y:0}),null);
});
test('forward, backward and end moves preserve card identity and evidence', () => {
  const draft = { cards:cards.map(c => ({id:c.id,reasonId:'r',bullets:[{quote:'original'}]})) };
  const original = draft.cards[0];
  assert.equal(insertCard(draft,'a','d'),true);
  assert.deepEqual(draft.cards.map(c=>c.id),['b','c','a','d','e']);
  assert.equal(draft.cards[2],original);
  assert.equal(insertCard(draft,'e','b'),true);
  assert.deepEqual(draft.cards.map(c=>c.id),['e','b','c','a','d']);
  assert.equal(insertCard(draft,'a',null),true);
  assert.deepEqual(draft.cards.map(c=>c.id),['e','b','c','d','a']);
  for(const [id,before] of [['a',null],['b','c'],['b','b'],['missing','b'],['b','missing']]) assert.equal(insertCard(draft,id,before),false);
  assert.equal(draft.cards.at(-1).bullets[0].quote,'original');
});

test('expanded cards keep insertion in the gap with unequal row heights', () => {
  const rows = [rect('a',0,0),{...rect('b',0,260),bottom:650},rect('c',0,670)];
  const slot=insertionSlot(rows,{x:140,y:660});
  assert.equal(slot.beforeId,'c');
  assert.ok(slot.top >= 650 && slot.top+slot.height <= 670);
});
