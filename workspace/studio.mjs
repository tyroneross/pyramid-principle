// The studio changes presentation and navigation; app.mjs owns all draft operations.
const materialDialog = document.getElementById('material-dialog');
const editorDialog = document.getElementById('slide-editor-dialog');
const canvas = document.getElementById('canvas');
let materialOpener;
document.querySelectorAll('[data-open-material]').forEach(button => button.addEventListener('click', () => {
  materialOpener = button;
  document.querySelector('.source-panel').open = true;
  materialDialog.showModal();
  document.getElementById('source').focus();
}));
materialDialog.addEventListener('close', () => {
  if (!document.querySelector('dialog[open]')) materialOpener?.focus();
});
editorDialog.addEventListener('close', () => {
  if (document.querySelector('dialog[open]')) return;
  (document.querySelector('.card-select[aria-pressed="true"]') || document.getElementById('add-card')).focus({ preventScroll: true });
});
document.getElementById('draft-dialog').addEventListener('toggle', event => {
  if (event.newState === 'open' && materialDialog.open) materialDialog.close();
});
for (const id of ['draft-dialog', 'json-dialog', 'connection-dialog']) document.getElementById(id).addEventListener('close', () => {
  if (!document.querySelector('dialog[open]')) canvas.focus({ preventScroll: true });
});
function updateNavigation() {
  const presentation = !document.getElementById('slides-area').hidden;
  const pageView = document.body.classList.contains('page-layout-mode');
  const textView = document.body.classList.contains('text-review-mode');
  const link=document.getElementById('storyline-link');link.hidden=!presentation&&!pageView;link.href=textView?'#text-review-area':pageView?'#pages-area':'#slides-area';link.innerHTML=textView?'<span aria-hidden="true">▤</span> Text review':pageView?'<span aria-hidden="true">▤</span> Pages & sections':'<span aria-hidden="true">▤</span> Slide storyline';
  // Empty placeholder fields in closed dialogs measure zero; fit them after reopening.
  if (materialDialog.open) document.querySelector('.source-panel').open = true;
}
new MutationObserver(updateNavigation).observe(document.getElementById('slides-area'), { attributes:true, attributeFilter:['hidden'] });
new MutationObserver(updateNavigation).observe(document.body,{attributes:true,attributeFilter:['class']});
updateNavigation();

// Palette choices belong to the URL so drafts and the classic view stay unchanged.
const paletteControl = document.getElementById('palette');
const palettes = new Set([...paletteControl.options].map(option => option.value));
function applyPalette(value) {
  const palette = palettes.has(value) ? value : 'ink';
  paletteControl.value = palette;
  if (palette === 'green') delete document.body.dataset.palette;
  else document.body.dataset.palette = palette;
}
applyPalette(new URL(location.href).searchParams.get('palette'));
paletteControl.addEventListener('change', () => {
  applyPalette(paletteControl.value);
  const url = new URL(location.href);
  if (paletteControl.value === 'ink') url.searchParams.delete('palette');
  else url.searchParams.set('palette', paletteControl.value);
  history.replaceState(null, '', url);
});
window.addEventListener('popstate', () => applyPalette(new URL(location.href).searchParams.get('palette')));

// Keep an active generation reachable after its panel is closed.
const generateControl = document.getElementById('generate');
function generationNavigation() {
  document.querySelectorAll('[data-open-material]').forEach(button => {
    button.textContent = generateControl.disabled ? 'View generation…' : 'Generate structure';
  });
}
new MutationObserver(generationNavigation).observe(generateControl, { attributes:true, attributeFilter:['disabled'] });
generationNavigation();

// A navigation link must reveal its destination when argument tools are closed.
document.querySelector('.studio-nav a[href="#argument-area"]')?.addEventListener('click', () => { document.querySelector('.argument-tools').open = true; });
