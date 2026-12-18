# Use one argument for slides, reports and short writing

From the Pyramid Principle checkout, run `npm run workspace -- --project /absolute/path/to/project`. The selected Git checkout owns the maps. Without the flag, the workspace uses the launch directory's Git root. The workspace prints its local URL.

1. Open **Argument map**. Check the destination. Choose **From current draft** to copy the answer, reasons, supporting card headlines and bullet excerpts. It skips prose, notes, context, closing and answer slides. For a blank map, enter a file name, title and main answer.
2. Add reasons, then select a point and choose **Add child**. Use **Supports** to move a branch and **Up** or **Down** to change sibling order. A quote records an excerpt. Check its source before relying on it.
3. Choose **Save to project**. Review the resulting `arguments/<name>.json` before committing. It includes the audience, question, claims and quoted material. Keep confidential text out of public projects. The workspace never commits or pushes. A changed filename saves a new copy. If another session saves first, reopen or save a copy.
4. Choose **Apply** for the active format. For a presentation, each reason and nested branch gets a slide with its immediate children as points. Long writing includes the full outline. Short writing uses the answer and top-level reasons. These are editable starting drafts. No model call is required. Undo restores the previous draft (under **Tools** in text view).
5. Switch formats and apply again. The map stays openable across formats. After reload, choose the saved file and **Open**. Save before leaving. Format edits and slide order remain browser drafts. Use **Save JSON** for individual draft exports. Reapplying replaces that format's draft, including attached sources, with the map projection.

## File contract

See [the working example](../arguments/shared-writing.json) and [validator](../workspace/argument.mjs). Version 1 uses strings for title, audience, question and answer. Every node has a unique string ID, parent, claim and optional excerpt in the required quote string. Use an empty string for missing excerpts. A null parent supports the main answer. Otherwise the parent names another node. Array order sets sibling order. Preserve IDs when moving a branch. Cycles, dangling parents, blank claims and depths over 64 are rejected. The local API accepts requests up to 1 MiB.
