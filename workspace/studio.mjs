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
  document.getElementById('storyline-link').hidden = !presentation;
  // Empty placeholder fields in closed dialogs measure zero; fit them after reopening.
  if (materialDialog.open) document.querySelector('.source-panel').open = true;
}
new MutationObserver(updateNavigation).observe(document.getElementById('slides-area'), { attributes:true, attributeFilter:['hidden'] });
updateNavigation();
