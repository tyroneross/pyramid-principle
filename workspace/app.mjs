import { mountArgument } from './argument-editor.mjs';
import { mountCopy } from './copy-dialog.mjs';
import { mountRefine } from './refine-dialog.mjs';
import { mountTextReview } from './text-review.mjs';
import { mountPages } from './page-editor.mjs';
import { blankArtifact, exampleArtifact, validateArtifact, attachBrief, moveCard, reviewDraft } from './artifact.mjs';
import { insertCard, insertionSlot } from './reorder.mjs';
import { seededWorkspace } from './bootstrap.mjs';

const $ = id => document.getElementById(id);
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const id = () => crypto.randomUUID();
async function mapRequest(input) {
  const response = await fetch('/api/arguments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  return result;
}
const projectInfo = await mapRequest({action:'list'}).catch(error => ({ error: error.message }));
const projectKey = projectInfo.legacyDrafts ? '' : projectInfo.project;
let key = 'pyramid-workspace-v1' + (projectKey ? ':' + projectKey : '');
let storyView = 'storyline';
let proposedPages;
let canPersist = true;
let previousNarrative = null;
let format = 'presentation';
let drafts = { presentation: exampleArtifact(), 'short-form': blankArtifact('short-form'), 'long-form': blankArtifact('long-form') };
let briefs = {};
let example = { presentation: true };
let selectedId = drafts.presentation.cards[0].id;
let history = [];
let pendingDraft = null;
let generation = null;
let config = { ready: false, model: '', provider: '' };
let previewIndex = 0;
let toastTimer;
let restoringFocus = false;
let draggedId = null;
let dropBoundary = null;
const expandedCards = new Set();
let availableModels = [];

try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved) {
    for (const name of Object.keys(drafts)) if (saved.drafts?.[name]) drafts[name] = validateArtifact(saved.drafts[name]);
    briefs = saved.briefs || {};
    example = saved.example || {};
    selectedId = drafts.presentation.cards[0]?.id;
  }
} catch { $('save-status').textContent = 'Saved draft could not load'; }

function draft() { return drafts[format]; }
function brief() { return briefs[format] ||= { sourceText: draft().sourceText, audience: draft().audience, question: draft().question, answer: '' }; }
function notify(message) { $('toast').textContent = message; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').hidden = true, 5500); }
function persist() {
  if (!canPersist) { $('save-status').textContent = 'Starting draft unavailable · reload to retry'; return; }
  try { localStorage.setItem(key, JSON.stringify({ drafts, briefs, example, format, view: storyView })); $('save-status').textContent = 'Saved in this browser'; }
  catch { $('save-status').textContent = 'Browser save unavailable — export JSON'; }
  updateReview(); updateBriefState();
}
function checkpoint() {
  const value = JSON.stringify({ drafts, briefs, example, selectedId, format });
  if (history.at(-1) !== value) history.push(value);
  $('undo').disabled = !history.length;
}
function updated() { example[format] = false; $('example-label').hidden = true; $('saved-json').hidden = true; persist(); }
function setInput(name, value) { $(name).value = value; }
function fitArgument() { for (const field of [$('answer'), ...$('reasons').querySelectorAll('textarea')]) { field.style.height = 'auto'; field.style.height = `${field.scrollHeight + 2}px`; } }
function populateBrief() { const b = brief(); setInput('source', b.sourceText); setInput('audience', b.audience); setInput('question', b.question); setInput('intended-answer', b.answer); updateGenerationOptions(); }
function updateBriefState() {
  const changed = ['sourceText', 'audience', 'question'].some(field => brief()[field] !== draft()[field]);
  $('attach-material').disabled = !changed || !!generation;
  $('brief-status').textContent = changed ? 'This material differs from the current draft. Generate a new draft, or attach it before saving the current draft.' : 'This material is attached to the current draft and included in its JSON.';
  $('draft-context').textContent = [draft().audience && `For ${draft().audience}`, draft().question].filter(Boolean).join(' · ') || 'Name the audience and question in your material, then attach them to this draft.';
}
function focusEdit(element, options) {
  restoringFocus = true;
  try { element?.focus(options); }
  finally { restoringFocus = false; }
}
function showSlideEditor(rememberEdit = true) {
  if (rememberEdit) checkpoint();
  const inspector = document.querySelector('.inspector'); inspector.open = true;
  const editorDialog = $('slide-editor-dialog');
  if (editorDialog && !editorDialog.open) editorDialog.showModal();
  if (innerWidth <= 1200 && !editorDialog) inspector.scrollIntoView({ block: 'start' });
  focusEdit($('slide-headline'), { preventScroll: innerWidth <= 1200 });
}
// Keep the narrative itself ahead of argument controls; the latter remain editable.
const argumentTools = document.createElement('details'); argumentTools.id = 'argument-tools'; argumentTools.className = 'argument-tools';
const argumentSummary = document.createElement('summary'); argumentSummary.textContent = 'Edit the main answer and supporting reasons'; argumentTools.append(argumentSummary);
const answerCard = document.querySelector('.answer-card');
answerCard.insertAdjacentHTML('beforeend', `
  <p id="answer-hint" class="field-hint">State your point of view and what’s at stake for your audience in one sentence.</p>
  <details class="big-idea-help">
    <summary>See ways to draft a big idea</summary>
    <p>What should the audience understand or decide? What changes for them? Lead with the takeaway, or name the context first when it clarifies the scope.</p>
    <p><strong>Recommendation before adding the stakes</strong><br>We should bundle deployment support with the AI infrastructure offer.</p>
    <p><strong>Recommendation with the stakes</strong><br>We should bundle deployment support with the AI infrastructure offer so customers can reach production sooner.</p>
    <p><strong>Expected result if adopted</strong><br>Bundling deployment support with the AI infrastructure offer would help customers reach production sooner.</p>
    <p>Use <em>will</em> for a confident prediction the evidence supports, <em>could</em> for an option or possibility, and <em>would</em> for an expected result in a scenario. State the condition if readers need it to interpret the claim.</p>
    <p>If deployments take 90 days, that figure can support the proposal. Getting customers to production sooner is the intended outcome.</p>
    <p><strong>Finding with the consequence built in</strong><br>Deployment delays are pushing revenue into the next quarter.</p>
    <p><strong>Hypothetical result that sets up a decision</strong><br>The pilot helped customers reach production sooner, so approve funding to include deployment support in the AI infrastructure offer.</p>
  </details>`);
answerCard.before(argumentTools);
while (argumentTools.nextSibling && argumentTools.nextSibling !== $('storyline-view')) argumentTools.append(argumentTools.nextSibling);
argumentTools.before($('storyline-view'));
const pagesArea = document.createElement('section'); pagesArea.id = 'pages-area'; pagesArea.className = 'pages-area'; pagesArea.setAttribute('aria-label','Pages and sections'); pagesArea.hidden = true; $('writing-area').before(pagesArea);
const pagesButton = document.createElement('button'); pagesButton.type='button'; pagesButton.dataset.storyView='pages'; pagesButton.textContent='Pages'; pagesButton.setAttribute('aria-label','Pages and sections'); $('storyline-view').prepend(pagesButton);
const argumentMarker=document.createComment('argument-tools-position');argumentTools.before(argumentMarker);
const pageWorkspaceActions=document.createElement('div');pageWorkspaceActions.className='page-workspace-actions';pageWorkspaceActions.hidden=true;
const toolsDetails=document.createElement('details');toolsDetails.className='page-workspace-tools';const toolsSummary=document.createElement('summary');toolsSummary.textContent='Tools';const toolsMenu=document.createElement('div');toolsMenu.className='page-workspace-menu';toolsDetails.append(toolsSummary,toolsMenu);pageWorkspaceActions.append(toolsDetails);document.querySelector('.canvas-heading').append(pageWorkspaceActions);
toolsDetails.addEventListener('click',event=>{if(event.target.closest('button'))toolsDetails.open=false;});
document.addEventListener('click',event=>{if(!toolsDetails.contains(event.target))toolsDetails.open=false;});
toolsDetails.addEventListener('keydown',event=>{if(event.key==='Escape'){toolsDetails.open=false;toolsSummary.focus();}});
mountCopy({ draft, view: () => storyView, notify });
const refine = document.createElement('button');
refine.id = 'refine';
refine.textContent = 'Review and refine';
refine.onclick = mountRefine({
  draft, notify,
  connection: () => ({ ...config, modelId: $('generation-model')?.value || $('model').value || config.model }),
  commit(next) { checkpoint(); drafts[format] = next; updated(); render(); }
});
$('undo').before(refine);
const relocatedTools=[document.querySelector('.canvas-actions'),$('export'),$('connection')].map(node=>{const marker=document.createComment('page-tools');node.before(marker);return{node,marker};});
const pagesEditor = mountPages(pagesArea,{draft,beforeChange:checkpoint,changed:updated,notify,focus:focusEdit,proposal:()=>proposedPages});
const textReviewArea=document.createElement('section');textReviewArea.id='text-review-area';textReviewArea.hidden=true;
const textReviewContent=document.createElement('div');textReviewContent.className='text-review';textReviewArea.append(textReviewContent);
const originalEssay=document.createElement('details');originalEssay.className='original-essay';const originalSummary=document.createElement('summary');originalSummary.textContent='Original essay';originalEssay.append(originalSummary);
$('writing-area').before(textReviewArea);textReviewArea.append(originalEssay);originalEssay.append($('writing-area'));
const textReview=mountTextReview(textReviewContent,{draft,beforeChange:checkpoint,changed:updated,notify});
function currentCard() { return draft().cards.find(c => c.id === selectedId); }
function render() {
  const d = draft();
  if (!currentCard()) selectedId = d.cards[0]?.id;
  document.querySelectorAll('[data-format]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.format === format)));
  const presentation = format === 'presentation';
  document.querySelector('.workbench').classList.toggle('writing-mode', !presentation);
  $('saved-json').hidden = true;
  $('artifact-label').textContent = `YOUR ${presentation ? 'PRESENTATION' : format === 'short-form' ? 'SHORT WRITING' : 'DOCUMENT'}`;
  $('workspace-heading').textContent = presentation ? 'Build the argument' : format === 'short-form' ? 'Get to the point' : 'Develop the argument';
  const pageView = storyView === 'pages';
  const narrative = storyView === 'narrative' || (!presentation && !pageView);
  textReviewArea.hidden=!narrative;
  const groupedText=Boolean(d.pages?.length||d.review);
  textReviewContent.hidden=!groupedText;originalSummary.hidden=!groupedText;
  if(narrative&&groupedText)textReview.render();
  if(narrative&&!groupedText)originalEssay.open=true;
  if (previousNarrative !== (narrative || pageView)) argumentTools.open = !(narrative || pageView);
  argumentSummary.hidden = !(narrative || pageView); previousNarrative = narrative || pageView;
  if (narrative) { $('artifact-label').textContent = 'YOUR NARRATIVE'; $('workspace-heading').textContent = groupedText?'Review the text by section':'Edit the narrative'; }
  $('storyline-view').hidden = false;
  document.querySelector('[data-story-view=storyline]').hidden = !presentation;
  document.querySelector('[data-story-view=narrative]').textContent = 'Text review';
  pagesArea.hidden = !pageView;
  if(pageView){$('artifact-label').textContent='YOUR PAGE STRUCTURE';$('workspace-heading').textContent='Edit pages and sections';pagesEditor.render();}
  document.body.classList.toggle('page-layout-mode',pageView||narrative);
  document.body.classList.toggle('text-review-mode',narrative);
  pageWorkspaceActions.hidden=!(pageView||narrative);
  if (pageView || narrative) toolsDetails.before(refine);
  else $('undo').before(refine);
  if(pageView||narrative){(pageView?pagesArea:textReviewArea).after(argumentTools);for(const item of relocatedTools){if(item.node.id==='export')pageWorkspaceActions.prepend(item.node);else toolsMenu.append(item.node);}}
  else{argumentMarker.after(argumentTools);for(const item of relocatedTools)item.marker.after(item.node);}

  document.querySelectorAll('[data-story-view]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.storyView === storyView)));
  $('slides-area').hidden = !presentation || narrative || pageView;
  $('writing-area').hidden = !narrative;
  $('order-hint').hidden = !presentation;
  $('preview').hidden = !presentation || narrative || pageView;
  $('preview').disabled = !d.cards.length;
  document.querySelector('.inspector').hidden = !presentation || narrative || pageView;
  $('example-label').hidden = !example[format];
  setInput('title', d.title); setInput('answer', d.answer); setInput('order', d.order); setInput('prose', d.prose);
  $('writing-hint').textContent = narrative && groupedText ? 'The original essay is kept separately. My edits uses the structured pages shown above.' : format === 'short-form' ? 'Lead with the answer. Include only the support your reader needs.' : 'Open each section with its claim, then develop the supporting evidence.';
  $('word-count').textContent = `${d.prose.trim() ? d.prose.trim().split(/\s+/).length : 0} words`;
  populateBrief(); renderReasons(); renderCards(); renderInspector(); updateReview(); updateBriefState(); fitArgument();if(narrative&&groupedText)textReview.fit();
}
function renderReasons() {
  const d = draft();
  $('reasons').innerHTML = d.reasons.map((reason, i) => `<div class="reason"><div class="reason-top"><span>REASON ${i + 1}</span><button data-delete-reason="${escape(reason.id)}" aria-label="Delete reason ${i + 1}" title="Delete reason">×</button></div><textarea aria-label="Supporting reason ${i + 1}" data-reason="${escape(reason.id)}" rows="3" placeholder="State a distinct reason…">${escape(reason.claim)}</textarea><div class="reason-foot">${d.cards.filter(c => c.reasonId === reason.id).length} ${format === 'presentation' ? 'linked slides' : 'linked sections'}</div></div>`).join('') || '<div class="empty">What supports your answer?<p>Add a reason, or generate a draft from your material.</p></div>';
}
function reasonLabel(card) {
  if (card.role !== 'support') return ({ answer: 'Main answer', context: 'Necessary context', closing: 'Closing' })[card.role];
  const index = draft().reasons.findIndex(r => r.id === card.reasonId);
  return index < 0 ? 'Choose a supporting reason' : `Supports reason ${index + 1}`;
}
function renderCards() {
  const d = draft();
  $('card-count').textContent = `· ${d.cards.length}`;
  const index = d.cards.findIndex(c => c.id === selectedId);
  $('selected-position').textContent = index < 0 ? '' : `${$('slide-editor-dialog') ? 'Selected' : 'Editing'} slide ${index + 1}`;
  $('preview').disabled = !d.cards.length;
  const studio = document.body.classList.contains('studio');
  function slideDetails(card, i) {
    const points = card.bullets.length ? `<ul>${card.bullets.map(b => `<li>${escape(b.text || 'Add a supporting point')}</li>`).join('')}</ul>` : '<p class="field-hint">Add the points that support this headline.</p>';
    return `<article class="slide-card ${card.id === selectedId ? 'selected' : ''}" data-card-id="${escape(card.id)}"><div class="card-top"><span>SLIDE ${String(i + 1).padStart(2, '0')}</span><button class="drag-handle" draggable="true" data-drag="${escape(card.id)}" aria-label="Drag slide ${i + 1}; use the move buttons to reorder with a keyboard" title="Drag to reorder">⠿</button></div><details class="slide-details" data-expand-card="${escape(card.id)}" ${expandedCards.has(card.id) ? 'open' : ''}><summary><span class="card-headline">${escape(card.headline || 'Choose this slide’s big idea')}</span><span class="detail-indicator" aria-hidden="true">⌄</span></summary><div class="slide-support"><div class="quiet">Supporting points</div>${points}${card.notes ? `<div class="slide-notes"><div class="quiet">Speaker notes</div><p>${escape(card.notes)}</p></div>` : ''}</div></details><div class="card-bottom"><span>${escape(reasonLabel(card))}</span><div class="card-actions"><button class="card-select" data-select="${escape(card.id)}" aria-pressed="${card.id === selectedId}" aria-label="Edit slide ${i + 1}">Edit slide</button><div class="card-moves"><button data-move="up" data-id="${escape(card.id)}" ${i === 0 ? 'disabled' : ''} aria-label="Move slide ${i + 1} earlier">↑</button><button data-move="down" data-id="${escape(card.id)}" ${i === d.cards.length - 1 ? 'disabled' : ''} aria-label="Move slide ${i + 1} later">↓</button></div></div></div></article>`;
  }
  $('cards').innerHTML = d.cards.map((card, i) => studio ? slideDetails(card, i) : `<article class="slide-card ${card.id === selectedId ? 'selected' : ''}" data-card-id="${escape(card.id)}"><div class="card-top"><span>SLIDE ${String(i + 1).padStart(2, '0')}</span><button class="drag-handle" draggable="true" data-drag="${escape(card.id)}" aria-label="Drag slide ${i + 1}; use the move buttons to reorder with a keyboard" title="Drag to reorder">⠿</button></div><button class="card-select" data-select="${escape(card.id)}" aria-pressed="${card.id === selectedId}" aria-label="Edit slide ${i + 1}: ${escape(card.headline || 'Untitled slide')}"><div class="card-headline">${escape(card.headline || 'Choose this slide’s big idea')}</div>${card.bullets.length ? `<ul>${card.bullets.map(b => `<li>${escape(b.text || 'Add a supporting point')}</li>`).join('')}</ul>` : '<p class="field-hint">Add the points that support this headline.</p>'}</button><div class="card-bottom"><span>${escape(reasonLabel(card))}</span><div class="card-moves"><button data-move="up" data-id="${escape(card.id)}" ${i === 0 ? 'disabled' : ''} aria-label="Move slide ${i + 1} earlier">↑</button><button data-move="down" data-id="${escape(card.id)}" ${i === d.cards.length - 1 ? 'disabled' : ''} aria-label="Move slide ${i + 1} later">↓</button></div></div></article>`).join('') || '<div class="empty">Build your slide storyline<p>Add a slide, choose its big idea, and link its support. Or generate a first draft.</p></div>';
}
function renderInspector() {
  const active = document.activeElement;
  const inside = $('inspector-content').contains(active);
  let restore = inside && active.id ? `#${CSS.escape(active.id)}` : null;
  if (inside && active.dataset.bullet !== undefined) restore = `[data-bullet="${active.dataset.bullet}"][data-bullet-field="${active.dataset.bulletField}"]`;
  if (inside && active.dataset.deleteBullet !== undefined) restore = `[data-bullet="${active.dataset.deleteBullet}"][data-bullet-field="text"]`;
  const openExcerpts = new Set([...$('inspector-content').querySelectorAll('.bullet-editor details[open]')].map(el => el.querySelector('[data-bullet]').dataset.bullet));
  const c = currentCard();
  if (!c) { $('inspector-content').innerHTML = '<p class="panel-intro">Select or add a slide to edit its big idea and supporting points.</p>'; return; }
  const position = draft().cards.indexOf(c) + 1;
  $('inspector-content').innerHTML = `<h2>One slide. One big idea.</h2><p class="selected-meta">Editing slide ${position} of ${draft().cards.length}</p><div role="group" aria-label="Slide big idea"><label for="slide-headline">What should this slide say?</label><textarea id="slide-headline" data-card-field="headline" aria-describedby="slide-headline-hint" rows="4" placeholder="State what this slide shows or recommends">${escape(c.headline)}</textarea><p id="slide-headline-hint" class="field-hint inspector-hint">${c.role === 'context' ? 'State the background your audience needs to understand the argument.' : 'State this slide’s takeaway in one sentence. Include a consequence when it helps explain why the takeaway matters.'}</p></div><div role="group" aria-label="Slide role and supporting reason"><label for="slide-role">This slide’s role</label><select id="slide-role" data-card-field="role">${['answer', 'support', 'context', 'closing'].map(role => `<option value="${role}" ${c.role === role ? 'selected' : ''}>${({ answer: 'State the main answer', support: 'Support a reason', context: 'Set necessary context', closing: 'Close the argument' })[role]}</option>`).join('')}</select>${c.role === 'support' ? `<label for="slide-parent">Which reason does it support?</label><select id="slide-parent" data-card-field="reasonId">${draft().reasons.map((r, i) => `<option value="${escape(r.id)}" ${c.reasonId === r.id ? 'selected' : ''}>${i + 1}. ${escape(r.claim || 'Untitled reason')}</option>`).join('')}</select>` : ''}</div><div role="group" aria-label="Slide supporting points"><label>Supporting points</label>${c.bullets.map((b, i) => `<div class="bullet-editor" role="group" aria-label="Supporting point ${i + 1}"><div class="bullet-heading"><span>POINT ${i + 1}</span><button data-delete-bullet="${i}" aria-label="Remove supporting point ${i + 1}">×</button></div><textarea data-bullet="${i}" data-bullet-field="text" aria-label="Supporting point ${i + 1}" rows="3">${escape(b.text)}</textarea><details><summary>${b.quote ? 'View source excerpt' : 'Add source excerpt'}</summary><label for="quote-${i}">Exact excerpt from original source</label><textarea id="quote-${i}" data-bullet="${i}" data-bullet-field="quote" rows="3">${escape(b.quote)}</textarea><p class="field-hint">${b.quote && draft().sourceText.includes(b.quote) ? 'Matches the supplied text. The claim still needs review.' : b.quote ? 'This excerpt no longer matches the supplied text.' : 'No excerpt attached. Treat this point as proposed until supported.'}</p></details></div>`).join('')}<button id="add-bullet" class="subtle wide">Add supporting point +</button></div><div role="group" aria-label="Speaker notes and slide actions"><label for="slide-notes">Speaker notes <span class="quiet">(optional)</span></label><textarea id="slide-notes" data-card-field="notes" rows="3" placeholder="Add a transition or a note for yourself…">${escape(c.notes)}</textarea><button id="view-source" class="subtle wide">View original source</button><button id="delete-card" class="delete-card">Delete slide</button></div>`;
  for (const excerpt of $('inspector-content').querySelectorAll('.bullet-editor details')) if (openExcerpts.has(excerpt.querySelector('[data-bullet]').dataset.bullet)) excerpt.open = true;
  if (restore) focusEdit($('inspector-content').querySelector(restore) || $('add-bullet'), { preventScroll: true });
}
function updateReview() {
  const notes = reviewDraft(draft());
  $('review-count').textContent = notes.length ? `${notes.length} ${notes.length === 1 ? 'prompt' : 'prompts'}` : 'Ready for your review';
  $('review-notes').innerHTML = notes.length ? notes.map(n => `<li>${escape(n)}</li>`).join('') : '<li>Read the headline track. Do the reasons support the main answer, and does each point support its slide? Check the sources before sharing.</li>';
}

document.querySelectorAll('[data-format]').forEach(button => button.addEventListener('click', () => {
  if (generation) { notify('Cancel generation before switching formats.'); return; }
  format = button.dataset.format; selectedId = draft().cards[0]?.id; render();
}));
// One undo snapshot per field-edit session; browser-native undo remains available inside fields.
document.addEventListener('focusin', event => { if (!restoringFocus && !event.target.closest('#refine-dialog, #argument-editor') && event.target.matches('input:not([type="file"]),textarea,select,[contenteditable="plaintext-only"]')) checkpoint(); });
for (const [element, field] of [['source', 'sourceText'], ['audience', 'audience'], ['question', 'question'], ['intended-answer', 'answer']]) {
  $(element).addEventListener('input', () => { brief()[field] = $(element).value; persist(); });
}
for (const field of ['title', 'answer', 'order', 'prose']) $(field).addEventListener('input', () => {
  draft()[field] = $(field).value; updated();
  if (field === 'answer') fitArgument();
  if (field === 'prose') $('word-count').textContent = `${draft().prose.trim() ? draft().prose.trim().split(/\s+/).length : 0} words`;
});
$('reasons').addEventListener('input', event => {
  const reason = draft().reasons.find(r => r.id === event.target.dataset.reason);
  if (reason) { reason.claim = event.target.value; updated(); fitArgument(); }
});
$('reasons').addEventListener('change', () => { renderCards(); renderInspector(); });
$('reasons').addEventListener('click', event => {
  const button = event.target.closest('[data-delete-reason]');
  if (!button) return;
  const linked = draft().cards.some(c => c.reasonId === button.dataset.deleteReason);
  if (linked) { notify('Reassign or delete the linked slides before deleting this reason.'); return; }
  checkpoint(); draft().reasons = draft().reasons.filter(r => r.id !== button.dataset.deleteReason); updated(); renderReasons(); renderInspector();
});
$('add-reason').addEventListener('click', () => { checkpoint(); draft().reasons.push({ id: id(), claim: '' }); updated(); renderReasons(); renderInspector(); focusEdit($('reasons').querySelectorAll('textarea').item(draft().reasons.length - 1)); });
$('add-card').addEventListener('click', () => {
  checkpoint();
  const hasAnswer = draft().cards.some(c => c.role === 'answer');
  if (hasAnswer && !draft().reasons.length) draft().reasons.push({ id: id(), claim: '' });
  const card = { id: id(), role: hasAnswer ? 'support' : 'answer', reasonId: hasAnswer ? draft().reasons[0].id : '', headline: hasAnswer ? '' : draft().answer, bullets: [], notes: '' };
  draft().cards.push(card); selectedId = card.id; updated(); renderReasons(); renderCards(); renderInspector(); showSlideEditor(false);
});
$('cards').addEventListener('toggle', event => {
  const id = event.target.dataset.expandCard;
  if (id) { if (event.target.open) expandedCards.add(id); else expandedCards.delete(id); }
}, true);
$('cards').addEventListener('click', event => {
  const select = event.target.closest('[data-select]');
  if (select) { selectedId = select.dataset.select; renderCards(); renderInspector(); showSlideEditor(); return; }
  const move = event.target.closest('[data-move]');
  if (!move) return;
  const i = draft().cards.findIndex(c => c.id === move.dataset.id);
  const target = draft().cards[i + (move.dataset.move === 'up' ? -1 : 1)];
  if (target) { checkpoint(); moveCard(draft(), move.dataset.id, target.id); updated(); renderCards(); renderInspector(); const moved = $('cards').querySelector(`[data-card-id="${CSS.escape(move.dataset.id)}"]`); const nextMove = moved.querySelector(`[data-move="${move.dataset.move}"]`); (nextMove.disabled ? moved.querySelector('[data-drag]') : nextMove).focus(); notify('Slide order updated. Review the headline track.'); }
});
function clearDrop() {
  $('cards').querySelector('.drop-slot')?.remove();
  $('cards').querySelectorAll('.dragging').forEach(card => card.classList.remove('dragging'));
  dropBoundary = null;
}
$('cards').addEventListener('dragstart', event => {
  const handle = event.target.closest('[data-drag]');
  if (!handle) return;
  draggedId = handle.dataset.drag;
  event.dataTransfer.setData('text/plain', draggedId); event.dataTransfer.effectAllowed = 'move';
  handle.closest('[data-card-id]').classList.add('dragging');
});
function showDrop(event) {
  if (!draggedId) return;
  event.preventDefault(); event.dataTransfer.dropEffect = 'move';
  const bounds = $('cards').getBoundingClientRect();
  const cards = [...$('cards').querySelectorAll('[data-card-id]')].map(card => ({ id:card.dataset.cardId, ...card.getBoundingClientRect().toJSON() }));
  const styles = getComputedStyle($('cards'));
  const slot = insertionSlot(cards, { x:event.clientX, y:event.clientY }, parseFloat(styles.gap) || 20);
  if (!slot) return;
  dropBoundary = slot.beforeId;
  let marker = $('cards').querySelector('.drop-slot');
  if (!marker) { marker = document.createElement('div'); marker.className = 'drop-slot'; marker.setAttribute('aria-hidden', 'true'); $('cards').append(marker); }
  Object.assign(marker.style, { left:`${slot.left - bounds.left}px`, top:`${slot.top - bounds.top}px`, width:`${slot.width}px`, height:`${slot.height}px` });
}
$('cards').addEventListener('dragover', showDrop);
$('cards').addEventListener('dragenter', showDrop);
$('cards').addEventListener('dragleave', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) { $('cards').querySelector('.drop-slot')?.remove(); dropBoundary = null; }
});
$('cards').addEventListener('dragend', () => { clearDrop(); draggedId = null; });
$('cards').addEventListener('drop', event => {
  event.preventDefault();
  const source = event.dataTransfer.getData('text/plain');
  const from = draft().cards.findIndex(c => c.id === source);
  if ($('cards').querySelector('.drop-slot') && source === draggedId && from >= 0 && source !== dropBoundary && (draft().cards[from + 1]?.id || null) !== dropBoundary) {
    checkpoint();
    if (insertCard(draft(), source, dropBoundary)) { updated(); renderCards(); renderInspector(); notify('Slide order updated.'); }
  }
  clearDrop(); draggedId = null;
});
$('inspector-content').addEventListener('input', event => {
  const c = currentCard(); if (!c) return;
  if (event.target.dataset.cardField) c[event.target.dataset.cardField] = event.target.value;
  if (event.target.dataset.bullet !== undefined) c.bullets[Number(event.target.dataset.bullet)][event.target.dataset.bulletField] = event.target.value;
  updated(); renderCards();
});
$('inspector-content').addEventListener('change', event => {
  const c = currentCard(); if (!c) return;
  if (event.target.dataset.cardField === 'role') {
    if (c.role === 'support' && !draft().reasons.length) draft().reasons.push({ id: id(), claim: '' });
    c.reasonId = c.role === 'support' ? draft().reasons[0].id : '';
    updated(); renderReasons(); renderCards(); renderInspector();
  } else if (event.target.dataset.cardField === 'reasonId') { renderReasons(); fitArgument(); }
  else if (event.target.dataset.bulletField === 'quote') renderInspector();
});
$('inspector-content').addEventListener('click', event => {
  const button = event.target.closest('button'); if (!button) return;
  const c = currentCard(); if (!c) return;
  if (button.id === 'add-bullet') { checkpoint(); c.bullets.push({ text: '', quote: '' }); updated(); renderCards(); renderInspector(); focusEdit($('inspector-content').querySelector(`[data-bullet="${c.bullets.length - 1}"][data-bullet-field="text"]`)); }
  if (button.dataset.deleteBullet !== undefined) { checkpoint(); c.bullets.splice(Number(button.dataset.deleteBullet), 1); updated(); renderCards(); renderInspector(); }
  if (button.id === 'delete-card') { checkpoint(); draft().cards = draft().cards.filter(card => card.id !== c.id); selectedId = draft().cards[0]?.id; updated(); renderReasons(); renderCards(); renderInspector(); if (currentCard()) showSlideEditor(false); else $('add-card').focus(); notify('Slide deleted. Undo edit restores it.'); }
  if (button.id === 'view-source') { $('json-output').textContent = draft().sourceText || 'No original source attached.'; $('json-dialog').querySelector('h2').textContent = 'Original source material'; $('json-dialog').showModal(); }
});
$('undo').addEventListener('click', () => {
  const value = history.pop(); if (!value) return;
  ({ drafts, briefs, example, selectedId, format } = JSON.parse(value)); $('undo').disabled = !history.length; persist(); render(); notify('Previous edit restored.');
});
$('blank').addEventListener('click', () => { checkpoint(); drafts[format] = blankArtifact(format); delete briefs[format]; selectedId = undefined; updated(); render(); notify('Blank draft started. Undo edit restores your previous draft.'); });
$('example').addEventListener('click', () => {
  if (generation) return;
  checkpoint(); format = 'presentation'; drafts[format] = exampleArtifact(); delete briefs[format]; example[format] = true; selectedId = draft().cards[0].id; persist(); render(); notify('Example loaded. These are design examples, not model output.');
});

function serialize() { validateArtifact(draft()); return JSON.stringify(draft(), null, 2); }
$('view-json').addEventListener('click', () => { try { $('json-output').textContent = serialize(); $('json-dialog').querySelector('h2').textContent = 'AI-readable draft'; $('json-dialog').showModal(); } catch (error) { notify(error.message); } });
$('export').addEventListener('click', async () => {
  try {
    $('export').disabled = true;
    const submitted = serialize();
    const response = await fetch('/api/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: submitted });
    const saved = await response.json(); if (!response.ok) throw Error(saved.error || 'Could not save JSON. Try again.');
    $('saved-json').href = saved.url; $('saved-json').hidden = false; $('saved-json').title = saved.path;
    const current = submitted === JSON.stringify(draft(), null, 2);
    $('saved-json').textContent = current ? 'Download saved JSON' : 'Download earlier saved version';
    $('save-status').textContent = current ? 'JSON file saved' : 'Earlier JSON saved · current edits remain in this browser';
    notify(`Saved ${saved.name} in .pyramid-workspace/exports/`);
  } catch (error) { notify(error instanceof TypeError ? 'The local server could not be reached. Restart npm run workspace, then save again.' : error.message); } finally { $('export').disabled = false; }
});
$('import').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async () => {
  const file = $('import-file').files[0]; if (!file) return;
  try {
    if (file.size > 1024 * 1024) throw Error('This file exceeds 1 MiB. Import a smaller draft.');
    const value = validateArtifact(JSON.parse(await file.text()));
    checkpoint(); format = value.format; drafts[format] = value; delete briefs[format]; example[format] = false; selectedId = value.cards[0]?.id; persist(); render(); notify('Draft imported. Undo edit restores the previous version.');
  } catch (error) { notify(`Import failed: ${error.message}`); }
  $('import-file').value = '';
});
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => $(button.dataset.close).close()));
function renderPreview() {
  const card = draft().cards[previewIndex]; if (!card) return;
  $('preview-slide').innerHTML = `<div class="eyebrow">${escape(draft().title)}</div><h3>${escape(card.headline || 'Untitled slide')}</h3><ul>${card.bullets.map(b => `<li>${escape(b.text)}</li>`).join('')}</ul>`;
  $('preview-position').textContent = `${previewIndex + 1} / ${draft().cards.length}`;
  $('preview-announcement').textContent = `Slide ${previewIndex + 1} of ${draft().cards.length}: ${card.headline || 'Untitled slide'}`;
  $('previous-slide').disabled = previewIndex === 0; $('next-slide').disabled = previewIndex === draft().cards.length - 1;
}
$('preview').addEventListener('click', () => { previewIndex = Math.max(0, draft().cards.findIndex(c => c.id === selectedId)); renderPreview(); $('preview-dialog').showModal(); });
$('previous-slide').addEventListener('click', () => { if (previewIndex > 0) previewIndex--; renderPreview(); });
$('next-slide').addEventListener('click', () => { if (previewIndex < draft().cards.length - 1) previewIndex++; renderPreview(); });
$('preview-dialog').addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') $('next-slide').click();
  if (event.key === 'ArrowLeft') $('previous-slide').click();
});

function updateGenerationOptions() {
  if (!$('generation-model')) return;
  const b = brief();
  const mode = b.inputMode ??= b.sourceText.trim() ? 'material' : 'topic';
  document.querySelectorAll('[data-input-mode]').forEach(button => button.setAttribute('aria-pressed', button.dataset.inputMode === mode));
  $('source-label').textContent = mode === 'topic' ? 'What are you writing about?' : 'Paste your material';
  $('source').placeholder = mode === 'topic' ? 'e.g. Secret Lives of Birds' : 'Paste notes, research or an existing draft…';
  $('input-mode-hint').textContent = mode === 'topic' ? 'Get suggested angles and a structure to edit. Without research, the result is a set of ideas to verify.' : 'Build an answer-first structure from the information you provide.';
  $('generation-model').value = b.model || config.model;
  const selected = availableModels.find(m => m.id === $('generation-model').value);
  $('model-name').textContent = selected?.name || (config.ready ? 'Use the connected model, or choose another from the list.' : 'Connect a model to generate. Manual editing stays available.');
  $('research').checked = !!b.research;
  $('research').disabled = !config.researchAvailable || !!generation;
  $('research-hint').textContent = config.researchAvailable ? 'Find sources to support the structure. Adds a research step and provider charges.' : 'Internet research is available with an OpenRouter connection.';
  if ($('chosen-direction')) { $('chosen-direction').hidden = !b.direction; $('chosen-direction').textContent = b.direction ? `Selected angle: ${b.direction}` : ''; }
}
document.querySelectorAll('[data-input-mode]').forEach(button => button.addEventListener('click', () => {
  const b = brief(); b.inputMode = button.dataset.inputMode; delete b.direction;
  if (b.inputMode === 'topic') { if (b.question === draft().question) b.question = ''; if (b.audience === draft().audience) b.audience = ''; }
  populateBrief(); persist();
}));
$('model').addEventListener('change', () => { if ($('generation-model')) { brief().model = $('model').value; updateGenerationOptions(); persist(); } });
$('generation-model')?.addEventListener('input', () => {
  brief().model = $('generation-model').value; $('model').value = brief().model;
  $('model-name').textContent = availableModels.find(m => m.id === brief().model)?.name || 'Use a model ID supported by your provider.'; persist();
});
$('generation-model')?.addEventListener('change', () => {
  const value = $('generation-model').value;
  brief().model = availableModels.find(m => m.name === value)?.id || value;
  $('model').value = brief().model; updateGenerationOptions(); persist();
});
$('research')?.addEventListener('change', () => { brief().research = $('research').checked; persist(); });
$('source').addEventListener('input', () => { delete brief().direction; if ($('chosen-direction')) $('chosen-direction').hidden = true; });
$('connection').addEventListener('click', () => {
  $('connection-description').textContent = config.ready ? `Configured for ${config.provider}. Credentials stay on the local server. A successful draft confirms provider access.` : 'No connected model is configured. You can edit and export drafts now, or configure the server to generate drafts.';
  $('connection-dialog').showModal();
});
async function connect() {
  try { const response = await fetch('/api/config'); if (!response.ok) throw Error(); config = await response.json(); }
  catch { config = { ready: false, model: '', provider: '' }; }
  $('connection-label').textContent = config.ready ? 'Model configured' : 'Connect model';
  $('connection').classList.toggle('ready', config.ready); $('model').value = config.model;
  if ($('available-models') && config.ready) {
    try { const response = await fetch('/api/models'); if (!response.ok) throw Error(); availableModels = (await response.json()).models; } catch { availableModels = []; }
    $('available-models').innerHTML = availableModels.map(m => `<option value="${escape(m.id)}" label="${escape(m.name)}"></option>`).join('');
    updateGenerationOptions();
  }
}
function generationState(active) {
  refine.disabled = active;
  $('generate').disabled = active; $('generate').textContent = active ? 'Building the argument…' : ($('generation-model') ? 'Suggest structure ↗' : 'Generate draft ↗');
  $('cancel-generation').hidden = !active;
  document.querySelectorAll('[data-format],#source,#audience,#question,#intended-answer,#blank,#example,#import,#attach-material,#generation-model,[data-input-mode]' ).forEach(el => el.disabled = active);
  updateBriefState(); updateGenerationOptions();
  $('generation-status').textContent = active ? (brief().research ? 'Researching sources and building the structure. You can cancel while it works.' : 'The model is proposing a structure. You can cancel while it works.') : ($('generation-model') ? 'Your input goes to the selected model when you generate.' : 'Generating sends this material to the model. Review uses only material attached to the draft.');
}
$('attach-material').addEventListener('click', () => {
  try {
    const attached = attachBrief(draft(), brief());
    checkpoint(); drafts[format] = attached; updated(); notify('Material, audience, and question attached to this draft. Save JSON includes them.');
  } catch (error) { notify(error.message); }
});
$('generate').addEventListener('click', async () => {
  $('generation-error').hidden = true;
  const b = brief();
  if (!b.sourceText.trim() || (!$('generation-model') && !b.question.trim())) { $('generation-error').textContent = ($('generation-model') ? 'Enter a topic or paste material, then generate.' : 'Add source material and the audience’s question, then generate a draft.'); $('generation-error').hidden = false; return; }
  if (!config.ready) { $('connection').click(); return; }
  generation = new AbortController(); const controller = generation; const requestedFormat = format;
  const request = { ...b, format: requestedFormat, model: $('generation-model')?.value || $('model').value || config.model, ...($('generation-model') ? { inputMode:b.inputMode || (b.sourceText.trim() ? 'material' : 'topic'), research:!!b.research } : {}) };
  generationState(true);
  try {
    const response = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal, body: JSON.stringify(request) });
    const result = await response.json(); if (!response.ok) throw Error(result.error || 'Draft generation failed. Try again.');
    pendingDraft = validateArtifact(result.draft);
    if ($('generated-evidence-status')) { $('generated-evidence-status').hidden = !result.proposalOnly; $('generated-evidence-status').textContent = 'Topic proposal · No factual sources. Treat the main idea and supporting points as hypotheses to verify, even if the model phrases them as facts.'; }
    $('generated-model').textContent = `Generated with ${result.model}. Ready for your review.`;
    $('generated-title').textContent = pendingDraft.title; $('generated-answer').textContent = pendingDraft.answer;
    $('generated-reasons').innerHTML = pendingDraft.reasons.map(r => `<li>${escape(r.claim)}</li>`).join('');
    $('generated-count').textContent = requestedFormat === 'presentation' ? `${pendingDraft.cards.length} slides · ${pendingDraft.reasons.length} supporting reasons` : `${pendingDraft.prose.trim().split(/\s+/).length} words · ${pendingDraft.reasons.length} supporting reasons`;
    renderGeneratedContent();
    if ($('generated-angles')) $('generated-angles').innerHTML = !b.answer.trim() && result.recommendations?.length ? `<details><summary>Other angles to explore</summary><p class="field-hint">Choose an angle to generate a different structure.</p>${result.recommendations.map((angle, i) => `<button class="angle-choice" data-angle="${i}">${escape(angle)}</button>`).join('')}</details>` : '';
    if ($('generated-sources')) $('generated-sources').innerHTML = result.sources?.length ? `<details><summary>Internet sources · ${result.sources.length}</summary><ul>${result.sources.map(source => `<li><a href="${escape(source.url)}" target="_blank" rel="noopener">${escape(source.title)}</a></li>`).join('')}</ul><p class="field-hint">Retrieved excerpts and source URLs are included in this draft’s JSON. Check the original pages before relying on a claim.</p></details>` : '';
    $('generated-angles')?.querySelectorAll('[data-angle]').forEach(button => button.addEventListener('click', () => { brief().direction = result.recommendations[Number(button.dataset.angle)]; persist(); $('draft-dialog').close(); if ($('material-dialog') && !$('material-dialog').open) $('material-dialog').showModal(); $('generate').click(); }));
    $('draft-dialog').showModal();
  } catch (error) {
    if (error.name === 'AbortError') notify('Generation cancelled. Your current draft is unchanged.');
    else { $('generation-error').textContent = error instanceof TypeError ? 'The local server could not be reached. Restart npm run workspace, then try again.' : error.message; $('generation-error').hidden = false; }
  } finally { generation = null; generationState(false); }
});
function renderGeneratedContent() {
  const d = pendingDraft;
  $('generated-content').innerHTML = d.format === 'presentation' ? d.cards.map((c, i) => `<details class="proposed-card"><summary>Slide ${i + 1}: ${escape(c.headline)}</summary><p class="quiet">${escape(c.role === 'support' ? d.reasons.find(r => r.id === c.reasonId)?.claim : ({answer:'Main answer',context:'Necessary context',closing:'Closing'})[c.role])}</p>${c.bullets.map(b => `<div class="proposed-point"><p>${escape(b.text)}</p>${b.quote ? `<blockquote>${escape(b.quote)}</blockquote><p class="field-hint">Exact source excerpt. Review whether it supports the claim.</p>` : '<p class="field-hint">No source excerpt · proposed support needs review.</p>'}</div>`).join('') || '<p class="field-hint">No supporting points on this slide.</p>'}${c.notes ? `<p class="field-hint">Speaker notes: ${escape(c.notes)}</p>` : ''}</details>`).join('') : `<div class="generated-prose">${escape(d.prose)}</div>`;
}
$('cancel-generation').addEventListener('click', () => generation?.abort());
$('apply-draft').addEventListener('click', () => {
  if (!pendingDraft) return;
  checkpoint(); format = pendingDraft.format; drafts[format] = pendingDraft; delete briefs[format]; selectedId = pendingDraft.cards[0]?.id; pendingDraft = null; updated(); render(); $('draft-dialog').close(); notify('Draft applied. Review each headline and source excerpt.');
});

let theme = 'system';
try { theme = localStorage.getItem('pyramid-theme') || 'system'; } catch {}
function applyTheme() { if (theme === 'system') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = theme; $('theme').textContent = `${theme[0].toUpperCase()}${theme.slice(1)} theme`; }
applyTheme();
window.addEventListener('resize', fitArgument);
$('theme').addEventListener('click', () => { theme = ['system', 'light', 'dark'][(['system', 'light', 'dark'].indexOf(theme) + 1) % 3]; try { localStorage.setItem('pyramid-theme', theme); } catch {} applyTheme(); });
if (matchMedia('(max-width:760px)').matches) { document.querySelector('.source-panel').open = false; document.querySelector('.inspector').open = false; }
document.querySelectorAll('[data-story-view]').forEach(button => button.addEventListener('click', () => { storyView = button.dataset.storyView; persist(); render(); }));
try {
  const response = await fetch('/api/bootstrap');
  if (!response.ok) throw Error('The starting draft could not load.');
  const seed = await response.json();
  if (seed) {
    proposedPages=seed.draft.pages;
    const state = seededWorkspace(projectKey ? { ...seed, id: projectKey + ':' + seed.id } : seed, name => { try { return JSON.parse(localStorage.getItem(name)); } catch { throw Error('Your saved draft could not load. It has been kept; export or recover it before replacing it.'); } });
    key = state.key; drafts = state.drafts; briefs = state.briefs; example = state.example; format = state.format; storyView = state.view; selectedId = draft().cards[0]?.id;
    persist();
  }
} catch (error) {
  canPersist = false;
  // Never disguise a failed supplied-draft load as the generic example.
  drafts = { presentation: blankArtifact(), 'short-form': blankArtifact('short-form'), 'long-form': blankArtifact('long-form') }; example = {};
  const notice = document.createElement('p'); notice.className = 'workspace-load-error'; notice.setAttribute('role', 'alert'); notice.textContent = error.message + ' Reload to retry. Your stored drafts have not been replaced.'; document.querySelector('.canvas').prepend(notice);
}
const requestedView=new URL(location.href).searchParams.get('view');if(requestedView==='text')storyView='narrative';else if(requestedView==='pages')storyView='pages';
render(); connect();
mountArgument({
  projectInfo, draft, notify, isExample: () => example[format],
  request: input => mapRequest({ ...input, project: projectInfo.project }),
  apply(next) {
    if (generation || !canPersist) throw Error('Finish generation or reload the workspace before applying.');
    checkpoint();
    drafts[format] = next;
    delete briefs[format];
    selectedId = next.cards[0]?.id;
    storyView = format === 'presentation' ? 'storyline' : 'narrative';
    updated();
    render();
    notify('Outline applied. Undo restores the previous draft.');
  }
});
