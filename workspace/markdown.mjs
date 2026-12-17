import { marked } from './vendor/marked.mjs';
import { pagesMarkdown } from './pages.mjs';

export function draftMarkdown(draft, view) {
  if (draft.pages?.length && (view === 'pages' || view === 'narrative' || draft.format !== 'presentation')) {
    return pagesMarkdown(draft.pages);
  }
  const title = draft.title.trim();
  const slides = draft.format === 'presentation' && view === 'storyline';
  let body = slides ? '' : draft.prose;
  if (slides && draft.cards.length) {
    body = draft.cards.map(c => [
      c.headline.trim() && '## ' + c.headline,
      c.bullets.filter(b => b.text.trim()).map(b => '- ' + b.text.replace(/\n/g, '\n  ')).join('\n')
    ].filter(Boolean).join('\n\n')).filter(Boolean).join('\n\n');
  }
  if (!body.trim()) body = [draft.answer, draft.reasons.map(r => r.claim).filter(Boolean).map(s => '- ' + s).join('\n')].filter(Boolean).join('\n\n');
  return title && body.trimStart().split('\n')[0].trim() !== '# ' + title ? '# ' + title + '\n\n' + body : body;
}

const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const safeUrl = value => /^(https?:\/\/|mailto:)/i.test(value) && !/[\s\x00-\x1f]/.test(value);

// Render a fixed set of tags from Markdown tokens. Raw HTML stays literal and images never load.
export function formattedCopy(markdown) {
  const tokens = marked.lexer(markdown);
  function render(items, html) {
    const text = value => html ? escape(value) : value;
    const children = item => item.tokens ? render(item.tokens, html) : text(item.text || '');
    const wrap = (tag, body, style = '') => html ? '<' + tag + (style ? ' style="' + style + '"' : '') + '>' + body + '</' + tag + '>' : body;
    const block = (tag, body, style) => wrap(tag, body, style) + (html ? '' : '\n\n');
    return items.map(t => {
      switch (t.type) {
        case 'def': case 'space': return '';
        case 'heading': return block('h' + t.depth, children(t), 'font-size:' + [0,18,15,13,12,11,11][t.depth] + 'pt;margin:16pt 0 5pt;line-height:1.2;page-break-after:avoid');
        case 'paragraph': return block('p', children(t), 'margin:0 0 9pt;line-height:1.45');
        case 'strong': case 'em': case 'del': return wrap(t.type, children(t));
        case 'blockquote': return block('blockquote', children(t), 'margin:0 0 10pt 16pt;padding-left:10pt;border-left:2pt solid #888');
        case 'code': return block('pre', text(t.text), 'white-space:pre-wrap;margin:0 0 10pt');
        case 'codespan': return wrap('code', text(t.text));
        case 'hr': return html ? '<hr>' : '———\n\n';
        case 'br': return html ? '<br>' : '\n';
        case 'checkbox': return t.checked ? '☑ ' : '☐ ';
        case 'image': return text(t.text);
        case 'link':
          if (!safeUrl(t.href)) return children(t);
          if (!html) return children(t) + (t.href === t.text ? '' : ' (' + t.href + ')');
          return '<a href="' + escape(t.href) + '">' + children(t) + '</a>';
        case 'list': {
          const tag = t.ordered ? 'ol' : 'ul';
          const start = t.ordered && Number.isInteger(t.start) ? t.start : 1;
          const list = t.items.map((item, i) => html
            ? wrap('li', children(item), 'margin:0 0 4pt;line-height:1.35')
            : (t.ordered ? (start + i) + '. ' : '• ') + children(item).trim().replaceAll('\n','\n  ')).join('\n');
          return html ? '<' + tag + (start !== 1 ? ' start="' + start + '"' : '') + ' style="margin:0 0 9pt;padding-left:20pt">' + list + '</' + tag + '>' : '\n' + list + '\n\n';
        }
        case 'table': {
          const rows = [t.header, ...t.rows].map((cells, i) => wrap('tr', cells.map(c =>
            wrap(i ? 'td' : 'th', children(c), 'border:1px solid #aaa;padding:5pt;text-align:left;vertical-align:top')).join(html ? '' : '\t')));
          return block('table', rows.join('\n'), 'border-collapse:collapse;margin:0 0 10pt');
        }
        case 'html': return text(t.raw);
        default: return children(t);
      }
    }).join('');
  }
  return {
    html: '<div style="font-family:Arial,sans-serif;font-size:11pt;line-height:1.45">' + render(tokens, true) + '</div>',
    plain: render(tokens, false).trim().replace(/\n{3,}/g,'\n\n')
  };
}

// Read rich clipboard content in an inert template. Never mount the pasted DOM.
export function pastedMarkdown(html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  function children(el) { return Array.from(el.childNodes, read).join(''); }
  function read(el) {
    if (el.nodeType === 3) return el.data.replace(/\s+/g, ' ');
    if (el.nodeType !== 1 || el.matches('style,script,meta,link,object,iframe,svg,template,head,[hidden]')) return '';
    const tag = el.localName;
    if (tag === 'br') return '  \n';
    if (tag === 'pre') return '\n\n```\n' + el.textContent + '\n```\n\n';
    if (tag === 'ul' || tag === 'ol') {
      const start = Number(el.getAttribute('start') || 1);
      return '\n\n' + Array.from(el.children, (li, i) => (tag === 'ol' ? (start + i) + '. ' : '- ') +
        children(li).trim().replace(/\n+/g,'\n    ')).join('\n') + '\n\n';
    }
    if (tag === 'table') {
      const rows = Array.from(el.rows, row => '| ' + Array.from(row.cells, cell => children(cell).trim().replace(/\n+/g,' ').replaceAll('|','\\|')).join(' | ') + ' |');
      if (!rows.length) return '';
      rows.splice(1, 0, '|' + ' --- |'.repeat(el.rows[0].cells.length));
      return '\n\n' + rows.join('\n') + '\n\n';
    }
    let s = children(el);
    if (!s.trim()) return s;
    const heading = /^h([1-6])$/.exec(tag) || /MsoHeading([1-6])/.exec(el.className);
    if (heading) return '\n\n' + '#'.repeat(Number(heading[1])) + ' ' + s.trim() + '\n\n';
    if (tag === 'blockquote') return '\n\n> ' + s.trim().replaceAll('\n','\n> ') + '\n\n';
    if (tag === 'p' || tag === 'div') return '\n\n' + s.trim() + '\n\n';
    if (tag === 'code') return '`' + s + '`';
    if (tag === 'a' && safeUrl(el.getAttribute('href') || '')) return '[' + s + '](' + el.getAttribute('href') + ')';
    if (tag === 'b' || tag === 'strong' || /^(bold|[6-9]00)$/.test(el.style.fontWeight)) s = '**' + s + '**';
    if (tag === 'i' || tag === 'em' || el.style.fontStyle === 'italic') s = '*' + s + '*';
    return s;
  }
  return children(template.content).replace(/\n[ \t]*\n(?:[ \t]*\n)*/g, '\n\n').trim();
}
