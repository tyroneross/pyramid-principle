import { applyReview, reviewInput, modalChange } from './refine.mjs';

export function mountRefine({ draft, connection, commit, notify }) {
  const dialog = document.createElement('dialog');
  dialog.id = 'refine-dialog';
  dialog.setAttribute('aria-labelledby', 'refine-title');
  dialog.innerHTML = `
    <div class="dialog-header"><h2 id="refine-title">Review and refine</h2><button id="dismiss-review">Close</button></div>
    <div id="review-setup">
      <p id="review-scope"></p>
      <label for="review-model">Review model</label>
      <input id="review-model" list="available-models" autocomplete="off" placeholder="Enter a model ID">
      <p class="field-hint" id="review-provider"></p>
    </div>
    <p id="refine-status" role="status"></p>
    <p id="refine-error" class="error" role="alert" hidden></p>
    <div id="suggestions"></div>
    <footer><span id="review-count-label"></span><button class="primary" id="start-review">Run review</button>
    <button class="primary" id="apply-review" hidden disabled>Apply selected</button></footer>`;
  document.body.append(dialog);
  const el = id => dialog.querySelector('#' + id);
  const start = el('start-review'), apply = el('apply-review'), dismiss = el('dismiss-review');
  const status = el('refine-status'), error = el('refine-error'), model = el('review-model');
  const list = el('suggestions'), count = el('review-count-label');
  let controller, snapshot, edits;
  function fail(message) {
    error.textContent = message;
    error.hidden = false;
  }
  function selected() {
    return edits.filter((_, i) => list.children[i].querySelector('input').checked);
  }
  function updateCount() {
    const n = selected().length;
    apply.disabled = !n;
    count.textContent = n + ' of ' + edits.length + ' selected';
  }
  function showResult(result) {
    edits = result.edits;
    el('review-setup').hidden = start.hidden = true;
    status.textContent = result.summary;
    const attribution = document.createElement('small');
    attribution.textContent = 'Reviewed by ' + result.model;
    status.append(document.createElement('br'), attribution);
    for (const edit of edits) {
      const section = document.createElement('section');
      section.innerHTML = `<label><input type="checkbox"><span></span></label>
        <div class="comparison"><div><strong>Before</strong><p></p></div><div><strong>After</strong><p></p></div></div>
        <p class="reason-why"></p>`;
      section.querySelector('span').textContent = edit.priority + ' · ' + snapshot.fields[edit.field].label;
      const [before, after, why] = section.querySelectorAll('p');
      before.textContent = edit.before;
      after.textContent = edit.after;
      const wording = modalChange(edit.before, edit.after);
      if (wording) {
        const change = document.createElement('strong');
        change.textContent = wording + '. ';
        why.append(change);
      }
      why.append(edit.why);
      list.append(section);
    }
    if (edits.length) {
      apply.hidden = false;
      updateCount();
      dismiss.textContent = 'Dismiss';
    } else count.textContent = 'No changes suggested';
    dialog.scrollTop = 0;
    dismiss.focus({ preventScroll: true });
  }
  list.addEventListener('change', updateCount);
  dismiss.onclick = () => dialog.close();
  dialog.addEventListener('close', () => {
    controller?.abort();
    controller = null;
    list.replaceChildren();
    edits = snapshot = null;
  });
  start.onclick = async () => {
    const value = model.value.trim();
    const chosen = Array.from(model.list?.options || []).find(option => option.label === value)?.value || value;
    if (!chosen) { fail('Choose a review model.'); model.focus(); return; }
    const request = controller = new AbortController();
    start.disabled = model.disabled = true;
    error.hidden = true;
    dismiss.textContent = 'Cancel review';
    status.textContent = 'Reviewing the draft with ' + chosen + '…';
    try {
      const response = await fetch('/api/refine', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...snapshot, model: chosen }), signal: request.signal
      });
      const result = await response.json();
      if (controller !== request || !dialog.open) return;
      if (!response.ok) throw Error(result.error || 'Review unavailable. Try again.');
      showResult(result);
    } catch (err) {
      if (controller !== request || !dialog.open) return;
      status.textContent = 'Your draft is unchanged.';
      fail(err.message);
      dismiss.textContent = 'Close';
    } finally {
      if (controller === request) {
        controller = null;
        start.disabled = model.disabled = false;
      }
    }
  };
  apply.onclick = () => {
    try {
      const changes = selected();
      if (!changes.length) return;
      const next = applyReview(draft(), snapshot, changes);
      commit(next);
      dialog.close();
      notify(changes.length + (changes.length === 1 ? ' edit applied.' : ' edits applied.') + ' Undo edit restores the previous draft.');
    } catch (err) { fail(err.message); error.scrollIntoView({ block: 'nearest' }); }
  };
  return () => {
    snapshot = reviewInput(draft());
    if (!snapshot.fields.length) { notify('Add text to the draft before reviewing.'); return; }
    const { provider, modelId, ready } = connection();
    model.value = modelId;
    start.disabled = !ready;
    model.disabled = !ready;
    apply.hidden = apply.disabled = error.hidden = true;
    el('review-setup').hidden = start.hidden = false;
    dismiss.textContent = 'Close';
    count.textContent = status.textContent = '';
    el('review-scope').textContent = 'Review the main idea, supporting points and wording. Choose which edits to apply.' +
      (draft().pages?.length || draft().review ? ' Only My edits is reviewed for pages. Original versions and alternatives stay intact.' : '');
    el('review-provider').textContent = ready
      ? 'Run review sends your working text, audience, question and attached material to ' + provider + '. The review checks against this material only.'
      : 'Configure a provider in Model connection to run a review.';
    dialog.showModal();
  };
}
