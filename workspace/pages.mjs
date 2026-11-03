// Optional authoring layout. Model-generated arguments keep the original schema.
export const pagesSchema = { type: 'array', items: { type: 'object', properties: {
            id: { type: 'string' }, title: { type: 'string' }, sections: { type: 'array', items: { type: 'object', properties: {
                        id: { type: 'string' }, level: { type: 'integer', enum: [2, 3, 4] }, heading: { type: 'string' }, body: { type: 'string' }
                    }, required: ['id', 'level', 'heading', 'body'], additionalProperties: false } }
        }, required: ['id', 'title', 'sections'], additionalProperties: false } };
export function validatePages(pages) {
    if (!Array.isArray(pages) || pages.length > 20)
        throw Error('Use up to 20 pages.');
    const ids = new Set();
    const id = value => { if (typeof value !== 'string' || !value.trim() || value.length > 100 || ids.has(value))
        throw Error('Every page and section needs a unique ID.'); ids.add(value); };
    const text = (value, max) => { if (typeof value !== 'string' || value.length > max)
        throw Error('Page text exceeds the supported size.'); };
    for (const page of pages) {
        id(page.id);
        text(page.title, 500);
        if (!Array.isArray(page.sections) || page.sections.length > 100)
            throw Error('Use up to 100 sections per page.');
        let previous = 1;
        for (const section of page.sections) {
            id(section.id);
            text(section.heading, 500);
            text(section.body, 100000);
            if (!Number.isInteger(section.level) || section.level < 2 || section.level > 4 || section.level > previous + 1)
                throw Error('Headings need a parent and must stay between H2 and H4.');
            previous = section.level;
        }
    }
    return pages;
}
export function branchEnd(sections, i) { let end = i + 1; while (end < sections.length && sections[end].level > sections[i].level)
    end++; return end; }
export function parentOf(sections, i) { for (let p = i - 1; p >= 0; p--)
    if (sections[p].level < sections[i].level)
        return p; return -1; }
export function siblingsOf(sections, i) { if (!sections[i])
    return []; return sections.map((_, j) => j).filter(j => sections[j].level === sections[i].level && parentOf(sections, j) === parentOf(sections, i)); }
export function reorderSection(sections, i, direction) {
    const siblings = siblingsOf(sections, i), to = siblings[siblings.indexOf(i) + direction];
    if (to === undefined)
        return false;
    const end = branchEnd(sections, i), targetEnd = branchEnd(sections, to), block = sections.splice(i, end - i);
    sections.splice(i < to ? targetEnd - block.length : to, 0, ...block);
    return true;
}
export function setSectionDepth(sections, i, direction) {
    const end = branchEnd(sections, i);
    if (direction === 1) {
        const siblings = siblingsOf(sections, i);
        if (siblings.indexOf(i) <= 0 || sections.slice(i, end).some(s => s.level >= 4))
            return false;
        sections.slice(i, end).forEach(s => s.level++);
    }
    else {
        const parent = parentOf(sections, i);
        if (parent < 0)
            return false;
        const endParent = branchEnd(sections, parent), block = sections.splice(i, end - i);
        block.forEach(s => s.level--);
        sections.splice(endParent - block.length, 0, ...block);
    }
    return true;
}
export function narrativePages(prose, title, uuid = () => crypto.randomUUID()) {
    const pages = [];
    let page, section;
    for (const line of prose.split('\n')) {
        const heading = /^(#{1,4})\s+(.+)$/.exec(line);
        if (heading?.[1].length === 1) {
            page = { id: uuid(), title: heading[2], sections: [] };
            pages.push(page);
            section = null;
            continue;
        }
        if (!page) {
            page = { id: uuid(), title, sections: [] };
            pages.push(page);
        }
        if (heading) {
            section = { id: uuid(), level: Math.min(heading[1].length, (page.sections.at(-1)?.level || 1) + 1), heading: heading[2], body: '' };
            page.sections.push(section);
        }
        else {
            if (!section && !line.trim())
                continue;
            if (!section) {
                section = { id: uuid(), level: 2, heading: 'Opening', body: '' };
                page.sections.push(section);
            }
            section.body += (section.body ? '\n' : '') + line;
        }
    }
    pages.forEach(p => p.sections.forEach(s => s.body = s.body.trim()));
    return validatePages(pages);
}
export function pagesMarkdown(pages) { return pages.map(p => ['# ' + p.title, ...p.sections.map(s => '#'.repeat(s.level) + ' ' + s.heading + '\n\n' + s.body)].join('\n\n')).join('\n\n') + '\n'; }
