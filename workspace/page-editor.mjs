import {renderBody,readBody} from './body-copy.mjs';
import { branchEnd, siblingsOf, reorderSection, setSectionDepth, narrativePages, pagesMarkdown } from './pages.mjs';
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function mountPages(root, { draft, beforeChange, changed, notify, focus, proposal }) {
    let selectedPage, removeId;
    const control = (action, label, extra = '') => `<button type="button" data-layout-action="${action}" ${extra}>${label}</button>`;
    const page = () => draft().pages?.find(p => p.id === selectedPage) || draft().pages?.[0];
    function render() {
        const pages = draft().pages || [], current = page();
        selectedPage = current?.id;
        function branch(start, end) {
            let html = '';
            for (let i = start; i < end;) {
                const s = current.sections[i], next = branchEnd(current.sections, i), siblings = siblingsOf(current.sections, i), position = siblings.indexOf(i);
                html += `<section class="document-section" data-layout-section="${escape(s.id)}" data-heading-level="${s.level}"><div class="document-section-heading"><span class="document-level">H${s.level}</span><label><span class="sr-only">Section heading</span><textarea rows="1" data-layout-field="heading" maxlength="500" placeholder="Section heading">${escape(s.heading)}</textarea></label><div>${control('up', '↑', `aria-label="Move ${escape(s.heading || 'section')} earlier" ${position === 0 ? 'disabled' : ''}`)}${control('down', '↓', `aria-label="Move ${escape(s.heading || 'section')} later" ${position === siblings.length - 1 ? 'disabled' : ''}`)}</div></div><div class="document-section-body"><span>Content under this heading</span><div contenteditable="plaintext-only" role="textbox" aria-multiline="true" aria-label="Content under ${escape(s.heading)}" data-layout-field="body" class="copy-body document-body-editor" data-placeholder="Add supporting content…">${renderBody(s.body)}</div></div><details class="document-section-tools"><summary>Section actions</summary><div>${control('child', 'Add subsection', s.level === 4 ? 'disabled' : '')}${control('nest', 'Nest', position === 0 || current.sections.slice(i, next).some(s => s.level === 4) ? 'disabled' : '')}${control('unnest', 'Unnest', s.level === 2 ? 'disabled' : '')}${control('delete', removeId === s.id ? 'Confirm remove section + children' : 'Remove section')}${removeId === s.id ? control('cancel', 'Cancel') : ''}</div></details>${next > i + 1 ? `<div class="document-subsections" aria-label="Subsections of ${escape(s.heading)}">${branch(i + 1, next)}</div>` : ''}</section>`;
                i = next;
            }
            return html;
        }
        root.innerHTML = `<div class="document-layout"><details class="document-index" ${matchMedia('(min-width:1100px)').matches ? 'open' : ''}><summary>Pages &amp; sections</summary><nav aria-label="Document pages">${pages.map((p, i) => `<button type="button" data-layout-page="${escape(p.id)}" aria-current="${p.id === selectedPage ? 'page' : 'false'}">${i + 1}. ${escape(p.title || 'Untitled page')}</button>`).join('')}</nav>${control('add-page', 'Add page')}${current ? `<nav class="document-section-index" aria-label="Sections on this page">${current.sections.map(s => `<button type="button" data-layout-jump="${escape(s.id)}" style="--level:${s.level - 2}"><span>H${s.level}</span> ${escape(s.heading || 'Untitled section')}</button>`).join('')}</nav>` : ''}</details><div class="document-page"><details class="document-commands"><summary>Page actions</summary><div>${control('from-prose', 'Use full narrative')}${control('download', 'Download page Markdown')}${current ? control('remove-page', removeId === current.id ? 'Confirm remove page' : 'Remove page') + (removeId === current.id ? control('cancel', 'Cancel') : '') : ''}</div></details>${current ? `<header class="document-page-heading"><label><span>Page ${pages.indexOf(current) + 1} of ${pages.length} · H1</span><textarea rows="1" data-layout-title maxlength="500" aria-label="Page title">${escape(current.title)}</textarea></label><div>${control('page-up', '↑', `aria-label="Move page earlier" ${pages.indexOf(current) === 0 ? 'disabled' : ''}`)}${control('page-down', '↓', `aria-label="Move page later" ${pages.indexOf(current) === pages.length - 1 ? 'disabled' : ''}`)}</div></header><div class="document-sections">${branch(0, current.sections.length)}</div>${control('add-section', 'Add section')}` : `<div class="document-empty"><h2>Give the content a place.</h2><p>Create a page with sections, or use the full narrative. Existing narrative text and argument cards stay available.</p>${control('add-page', 'Add the first page')}${proposal()?.length ? control('proposal', 'Use proposed sections') : ''}</div>`}</div></div>`;
        root.querySelectorAll('button').forEach((button, index) => { button.id = 'pyramid-page-control-' + index; button.addEventListener('click', handleClick); });
        fitHeadings();
    }
    function fitHeadings() { root.querySelectorAll('.document-section-heading textarea,.document-page-heading textarea').forEach(el => { el.style.height = 'auto'; el.style.height = Math.max(44, el.scrollHeight + 2) + 'px'; }); }
    root.addEventListener('input', event => {
        const current = page();
        if (!current)
            return;
        if (event.target.hasAttribute('data-layout-title')) {
            current.title = event.target.value;
            const button = [...root.querySelectorAll('[data-layout-page]')].find(el => el.dataset.layoutPage === current.id);
            button.textContent = (draft().pages.indexOf(current) + 1) + '. ' + (current.title || 'Untitled page');
        }
        else {
            const section = current.sections.find(s => s.id === event.target.closest('[data-layout-section]')?.dataset.layoutSection);
            if (!section)
                return;
            const field=event.target.dataset.layoutField;const value=field==='body'?readBody(event.target):event.target.value;if(value.length>(field==='body'?100000:500)){if(field==='body')event.target.innerHTML=renderBody(section.body);else event.target.value=section.heading;notify('This field exceeds the supported text length.');return;}section[field]=value;
            if (event.target.dataset.layoutField === 'heading') {
                const button = [...root.querySelectorAll('[data-layout-jump]')].find(el => el.dataset.layoutJump === section.id);
                button.textContent = 'H' + section.level + ' ' + section.heading;
            }
        }
        removeId = null;
        fitHeadings();
        changed();
    });
    function handleClick(event) {
        const pageButton = event.target.closest('[data-layout-page]');
        if (pageButton) {
            selectedPage = pageButton.dataset.layoutPage;
            render();
            return;
        }
        const jump = event.target.closest('[data-layout-jump]');
        if (jump) {
            [...root.querySelectorAll('[data-layout-section]')].find(el => el.dataset.layoutSection === jump.dataset.layoutJump)?.querySelector('textarea').focus();
            return;
        }
        const button = event.target.closest('[data-layout-action]');
        if (!button || button.disabled)
            return;
        const action = button.dataset.layoutAction, current = page(), index = current?.sections.findIndex(s => s.id === button.closest('[data-layout-section]')?.dataset.layoutSection);
        if (action === 'download') {
            const url = URL.createObjectURL(new Blob([pagesMarkdown(draft().pages || [])], { type: 'text/markdown' })), a = document.createElement('a');
            a.href = url;
            a.download = 'pages.md';
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            return;
        }
        if (action === 'from-prose') {
            if (!confirm('Replace the page layout with the full narrative? The original full narrative stays available.'))
                return;
            try {
                const pages = narrativePages(draft().prose, draft().title);
                beforeChange();
                draft().pages = pages;
                changed();
                render();
            }
            catch (error) {
                notify(error.message);
            }
            return;
        }
        if (action === 'proposal') {
            if (!confirm('Use the supplied page layout? Your full narrative and argument cards stay unchanged.'))
                return;
            beforeChange();
            draft().pages = structuredClone(proposal());
            changed();
            render();
            return;
        }
        if (action === 'remove-page') {
            if (removeId !== current.id) {
                removeId = current.id;
                render();
                root.querySelector('.document-commands').open = true;
                return;
            }
            beforeChange();
            draft().pages.splice(draft().pages.indexOf(current), 1);
            removeId = null;
            changed();
            render();
            return;
        }
        if (action === 'cancel') {
            removeId = null;
            render();
            return;
        }
        if (action === 'delete' && removeId !== current.sections[index].id) {
            removeId = current.sections[index].id;
            render();
            const node = [...root.querySelectorAll('[data-layout-section]')].find(el => el.dataset.layoutSection === removeId);
            node.querySelector('.document-section-tools').open = true;
            return;
        }
        beforeChange();
        draft().pages ||= [];
        let focusId;
        if (action === 'add-page') {
            if (draft().pages.length >= 20) {
                notify('Use up to 20 pages.');
                return;
            }
            const p = { id: crypto.randomUUID(), title: 'Untitled page', sections: [] };
            draft().pages.push(p);
            selectedPage = p.id;
        }
        else if (action === 'page-up' || action === 'page-down') {
            const i = draft().pages.indexOf(current), to = i + (action === 'page-up' ? -1 : 1);
            if (to >= 0 && to < draft().pages.length)
                draft().pages.splice(to, 0, draft().pages.splice(i, 1)[0]);
        }
        else if (action === 'add-section' || action === 'child') {
            if (current.sections.length >= 100) {
                notify('Use up to 100 sections per page.');
                return;
            }
            const section = { id: crypto.randomUUID(), level: action === 'child' ? current.sections[index].level + 1 : 2, heading: 'Untitled section', body: '' };
            current.sections.splice(action === 'child' ? branchEnd(current.sections, index) : current.sections.length, 0, section);
            focusId = section.id;
        }
        else if (action === 'up' || action === 'down') {
            focusId = current.sections[index].id;
            reorderSection(current.sections, index, action === 'up' ? -1 : 1);
        }
        else if (action === 'nest' || action === 'unnest') {
            focusId = current.sections[index].id;
            if (!setSectionDepth(current.sections, index, action === 'nest' ? 1 : -1))
                notify('That move needs a sibling parent and must stay within H4.');
        }
        else if (action === 'delete') {
            current.sections.splice(index, branchEnd(current.sections, index) - index);
            removeId = null;
        }
        else
            return;
        changed();
        render();
        if (focusId)
            focus([...root.querySelectorAll('[data-layout-section]')].find(el => el.dataset.layoutSection === focusId)?.querySelector('textarea'));
    }
    return { render };
}
