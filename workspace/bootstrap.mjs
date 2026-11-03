import { blankArtifact, validateArtifact, FORMATS } from './artifact.mjs';
// A supplied draft owns a separate browser namespace. Never replace edits in it
// with a newer seed, or mix it with an unrelated workspace's browser draft.
export function seededWorkspace(seed, readSaved) {
    if (!seed || typeof seed.id !== 'string' || !seed.id.trim())
        throw Error('The starting draft has no workspace identity.');
    const draft = validateArtifact(seed.draft);
    const key = `pyramid-workspace-v1:${seed.id}`;
    const saved = readSaved(key);
    const drafts = { presentation: blankArtifact('presentation'), 'short-form': blankArtifact('short-form'), 'long-form': blankArtifact('long-form') };
    if (saved) {
        if (!saved.drafts || !saved.drafts[draft.format] || (saved.format && !FORMATS.includes(saved.format)))
            throw Error('Your saved draft could not load. It has not been replaced.');
        for (const format of Object.keys(drafts))
            if (saved.drafts?.[format])
                drafts[format] = validateArtifact(saved.drafts[format]);
        return { key, drafts, briefs: saved.briefs || {}, example: saved.example || {}, format: saved.format || draft.format, view: saved.view || 'storyline', restored: true };
    }
    drafts[draft.format] = draft;
    return { key, drafts, briefs: {}, example: {}, format: draft.format, view: draft.prose.trim() ? 'narrative' : 'storyline', restored: false };
}
