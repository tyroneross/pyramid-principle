import { newMap, fromDraft, hierarchy, projectDraft, validateMap } from './argument.mjs';

export function mountArgument({ projectInfo, request, draft, apply, notify, isExample }) {
  const launch = document.createElement('button');
  launch.textContent = 'Argument map';
  document.querySelector('.format-note')?.remove();
  document.querySelector('.formatbar').append(launch);
  const dialog = document.createElement('dialog');
  dialog.id = 'argument-editor';
  dialog.setAttribute('aria-labelledby', 'map-heading');
  dialog.innerHTML = `
    <div class="map-row"><h2 id="map-heading">Argument map</h2><button data-act="close">Close</button></div>
    <p data-id="path"></p>
    <fieldset>
      <div class="map-row" role="group" aria-label="Choose a project map"><select aria-label="Project maps" data-id="files"></select>
        <button data-act="load">Open</button><button data-act="new">New</button>
        <button data-act="import">From current draft</button></div>
      <div class="map-meta" role="group" aria-label="Map details">
        <label>File name<input data-id="name" placeholder="retention-plan"></label>
        <label>Title<input data-id="title"></label>
        <label>Audience<input data-id="audience"></label>
        <label>Reader’s question<input data-id="question"></label>
      </div>
      <label>Main answer<textarea rows="2" data-id="answer"></textarea></label>
      <div class="map-row"><h3>Supporting points</h3><button data-act="add">Add reason</button></div>
      <div class="map-grid">
        <div data-id="tree" role="group" aria-label="Argument outline"></div>
        <div data-id="editor" role="group" aria-label="Selected point">
          <label>Claim<textarea data-id="claim" rows="3"></textarea></label>
          <label>Source excerpt (optional)<textarea data-id="quote" rows="2"></textarea></label>
          <label>Supports<select data-id="parent"></select></label>
          <div class="map-row" role="group" aria-label="Arrange points"><button data-act="child">Add child</button><button data-act="up">Up</button>
            <button data-act="down">Down</button><button data-act="remove">Delete branch</button></div>
        </div>
      </div>
      <p>Saving includes claims and excerpts in a Git-visible file. Applying creates a separate draft. Later edits stay in that draft.</p>
      <div class="map-row" role="group" aria-label="Use this map"><button class="primary" data-act="save">Save to project</button><button data-act="apply">Apply outline</button></div>
    </fieldset>
    <p role="status" data-id="status"></p>`;
  document.body.append(dialog);
  const el = id => dialog.querySelector('[data-id="' + id + '"]');
  const action = id => dialog.querySelector('[data-act="' + id + '"]');
  const fields = ['title','question','audience','answer'];
  let map = newMap(), selected, filename = '', revision = null, dirty = false;
  const status = message => { el('status').textContent = message; };
  const changed = () => { dirty = true; status('Unsaved map'); launch.textContent = 'Argument map •'; };
  const clean = () => { dirty = false; launch.textContent = 'Argument map'; };
  const discard = () => !dirty || confirm('Discard unsaved map changes?');
  const current = () => map.nodes.find(n => n.id === selected);
  function draw() {
    const {rows, children} = hierarchy(map);
    const tree = el('tree');
    tree.replaceChildren();
    const item = current();
    el('editor').hidden = !item;
    if (!item) { tree.textContent = 'Add a reason to support the main answer.'; return; }
    const prefix = rows.find(r => r.node === item).number + '.';
    el('parent').replaceChildren(new Option('Main answer',''));
    for (const {node, number} of rows) {
      const button = document.createElement('button');
      button.dataset.depth = Math.min(number.split('.').length,4);
      button.setAttribute('aria-pressed', String(node === item));
      const label = document.createElement('span');
      label.textContent = node.claim || 'New point';
      button.append(number + '  ',label);
      button.onclick = () => { selected = node.id; draw(); el('claim').focus(); };
      tree.append(button);
      if (node !== item && !number.startsWith(prefix))
        el('parent').add(new Option(number + ' ' + node.claim,node.id));
    }
    const active = tree.querySelector('[aria-pressed=true]');
    tree.scrollTop = active.getBoundingClientRect().top - tree.getBoundingClientRect().top + tree.scrollTop - tree.clientHeight / 2;
    el('parent').value = item.parent ?? '';
    el('claim').value = item.claim;
    el('quote').value = item.quote;
    const peers = children(item.parent);
    action('up').disabled = peers[0] === item;
    action('down').disabled = peers.at(-1) === item;
  }
  function reset(next, name = '', version = null) {
    map = next; filename = name; revision = version;
    el('name').value = name;
    for (const field of fields) el(field).value = map[field];
    selected = map.nodes[0]?.id;
    clean(); status(name ? 'Opened ' + name + '.json' : ''); draw();
  }
  for (const field of fields) el(field).oninput = () => { map[field] = el(field).value; changed(); };
  el('name').oninput = changed;
  el('claim').oninput = () => {
    current().claim = el('claim').value;
    el('tree').querySelector('[aria-pressed=true] span').textContent = current().claim || 'New point';
    changed();
  };
  el('quote').oninput = () => { current().quote = el('quote').value; changed(); };
  el('parent').onchange = () => { current().parent = el('parent').value || null; changed(); draw(); el('parent').focus(); };
  function list(names) {
    el('files').replaceChildren(...names.map(name => new Option(name + '.json', name)));
    if (!names.length) el('files').add(new Option('No saved maps',''));
    if (names.includes(filename)) el('files').value = filename;
    action('load').disabled = !names.length;
  }
  function edit(act) {
    const item = current();
    if (act === 'add' || act === 'child') {
      const node = { id: crypto.randomUUID(), parent: act === 'add' ? null : selected, claim:'', quote:'' };
      map.nodes.push(node); selected = node.id;
    } else if (act === 'remove') {
      if (!confirm('Delete this point and all its children?')) return;
      const removed = new Set([selected]);
      for (const {node} of hierarchy(map).rows) if (removed.has(node.parent)) removed.add(node.id);
      map.nodes = map.nodes.filter(n => !removed.has(n.id));
      selected = item.parent ?? map.nodes[0]?.id;
    } else {
      const peers = hierarchy(map).children(item.parent);
      const other = peers[peers.indexOf(item) + (act === 'up' ? -1 : 1)];
      const a = map.nodes.indexOf(item), b = map.nodes.indexOf(other);
      [map.nodes[a],map.nodes[b]] = [other,item];
    }
    changed(); draw(); (current() ? el('claim') : action('add')).focus();
  }
  const controls = dialog.querySelector('fieldset');
  dialog.onclick = async event => {
    const act = event.target.dataset.act;
    if (!act || controls.disabled) return;
    try {
      if (act === 'close') return dialog.close();
      if (act === 'new' || act === 'import') {
        if (!discard()) return;
        reset(act === 'new' ? newMap() : fromDraft(draft()));
        if (act === 'import') { changed(); status('Copied the answer, reasons, support cards and excerpts. Prose and notes stay in the draft.'); }
      } else if (act === 'load') {
        if (!discard()) return;
        controls.disabled = true;
        const name = el('files').value;
        const result = await request({ action:'load', name });
        reset(result.map,name,result.revision);
      } else if (act === 'save') {
        validateMap(map);
        const name = el('name').value.trim();
        controls.disabled = true;
        const result = await request({ action:'save', name, map, revision: filename === name ? revision : null });
        revision = result.revision; filename = name; clean();
        status('Saved ' + name + '.json in the project.');
        list((await request({action:'list'})).names);
      } else if (act === 'apply') {
        const next = projectDraft(map,draft().format);
        if (!isExample() && !confirm('Replace the current ' + next.format + ' draft and its source material with this outline and excerpts? Undo restores it.')) return;
        apply(next); dialog.close();
      } else edit(act);
    } catch (error) { status(error.message); }
    finally { controls.disabled = false; }
  };
  window.addEventListener('beforeunload', event => { if (dirty) { event.preventDefault(); event.returnValue = ''; } });
  async function openMap(name) {
    if (projectInfo.error) return notify(projectInfo.error);
    el('path').textContent = projectInfo.dir + '/';
    action('apply').textContent = 'Apply to ' + draft().format;
    dialog.showModal();
    try {
      const {names} = await request({action:'list'});
      list(names);
      if (name && names.includes(name)) {
        el('files').value = name;
        action('load').click();
      } else if (name) status('Map unavailable. Choose a saved map.');
    } catch (error) { status(error.message); }
  }
  launch.onclick = () => openMap();
  reset(newMap());
  const requested = new URL(location.href).searchParams.get('argument');
  if (requested) openMap(requested);
}
