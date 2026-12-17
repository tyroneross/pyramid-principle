import { draftMarkdown, formattedCopy, pastedMarkdown } from './markdown.mjs';

export function mountCopy({ draft, view, notify }) {
  document.addEventListener('paste', event => {
    const target = event.target.closest('#prose, [data-layout-field="body"], [data-review-field="body"]');
    if (!target || !event.clipboardData) return;
    const html = event.clipboardData.getData('text/html');
    const plain = event.clipboardData.getData('text/plain');
    if (!html || /^#{1,6} |^```/m.test(plain)) return;
    const value = pastedMarkdown(html);
    if (!value || value === plain.trim()) return;
    if (target.tagName === 'TEXTAREA') target.setRangeText(value, target.selectionStart, target.selectionEnd, 'end');
    else {
      const selection = getSelection();
      if (!selection.rangeCount || !target.contains(selection.getRangeAt(0).commonAncestorContainer)) return;
      const range = selection.getRangeAt(0);
      range.deleteContents();
      const text = document.createTextNode(value);
      range.insertNode(text);
      selection.collapse(text, text.length);
    }
    event.preventDefault();
    target.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const open = document.createElement('button');
  open.textContent = 'Preview and copy';
  open.id = 'copy-draft';
  document.querySelector('.document-title-row').append(open);
  const dialog = document.createElement('dialog');
  dialog.id = 'copy-dialog';
  dialog.setAttribute('aria-labelledby', 'copy-heading');
  dialog.innerHTML = `
    <div class="dialog-header"><h2 id="copy-heading">Preview and copy</h2><button>Close</button></div>
    <div class="copy-tabs" role="group" aria-label="Copy format">
      <button data-output="formatted">Formatted</button><button data-output="markdown">Markdown</button><button data-output="plain">Plain text</button>
    </div>
    <article tabindex="0" aria-label="Draft preview"></article>
    <footer><span role="status"></span><button class="primary">Copy formatted</button></footer>`;
  document.body.append(dialog);
  const preview = dialog.querySelector('article');
  const status = dialog.querySelector('[role=status]');
  const copy = dialog.querySelector('footer button');
  const choices = dialog.querySelectorAll('[data-output]');
  let mode, markdown, rendered;
  function choose(value) {
    mode = value;
    choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.output === mode)));
    if (mode === 'formatted') {
      preview.innerHTML = rendered.html.replace(/ style="[^"]*"/g, '');
      preview.querySelectorAll('a').forEach(link => { link.target = '_blank'; link.rel = 'noopener noreferrer'; });
    }
    else preview.textContent = mode === 'markdown' ? markdown : rendered.plain;
    preview.classList.toggle('raw', mode !== 'formatted');
    preview.scrollTop = 0;
    copy.textContent = { formatted: 'Copy formatted', markdown: 'Copy Markdown', plain: 'Copy plain text' }[mode];
    status.textContent = mode === 'formatted' ? 'For Word, email and rich text editors' : '';
  }
  dialog.querySelector('.dialog-header button').onclick = () => dialog.close();
  choices.forEach(button => button.onclick = () => choose(button.dataset.output));
  open.onclick = () => {
    markdown = draftMarkdown(draft(), view());
    if (!markdown.trim()) { notify('Write a draft before opening the preview.'); return; }
    try { rendered = formattedCopy(markdown); }
    catch { notify('This draft could not be formatted. Your text is unchanged.'); return; }
    choose('formatted');
    dialog.showModal();
  };
  copy.onclick = async () => {
    try {
      if (mode === 'formatted') {
        await navigator.clipboard.write([new ClipboardItem({
          'text/html': new Blob([rendered.html], { type: 'text/html' }),
          'text/plain': new Blob([rendered.plain], { type: 'text/plain' })
        })]);
      } else await navigator.clipboard.writeText(mode === 'markdown' ? markdown : rendered.plain);
      status.textContent = 'Copied to clipboard';
    } catch {
      const selection = getSelection();
      selection.selectAllChildren(preview);
      status.textContent = 'Copy blocked. Use your device’s Copy command on the selected text.';
    }
  };
}
