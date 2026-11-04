# pyramid-principle

Reports and memos bury the answer under background, so readers must reconstruct the argument and decisions stall. This plugin applies Barbara Minto's Pyramid Principle (answer first, MECE-grouped support) and keeps a separate source-integrity layer that requires a specific source, locator, and confidence for every fact. Your reader gets the decision in the first sentence and can trust every number under it.

## Start here

You do not type a command. Describe the writing task in plain language and the right skill loads itself: "draft this as an exec summary", "structure this report", "audit this memo for structure", "fact-check these claims first". The routing table below shows which phrasing reaches which skill.

To report a bug or request a feature: **`/pyramid-principle:submit-feedback`**.

## What it does

This plugin packages Barbara Minto's Pyramid Principle and an optional source-integrity layer as six discrete, composable skills. The default path is the core plus one writing skill. Add source integrity when the work requires fact checking, material data, or strict source control.

## The 6 Skills

| Skill | Role | Example triggers |
|---|---|---|
| `pyramid-source-integrity` | Fact checking, source validation, calculations, data scope, and claim handoff | "fact-check this", "use only these facts", "validate the data" |
| `pyramid-principle-core` | Canonical rule library: SCQA, MECE, deduction vs induction, vertical/horizontal logic | "minto", "pyramid principle", "SCQA", "MECE" |
| `pyramid-short-form` | Emails, memos, exec summaries, one-pagers, BLUF notes | "write an email", "exec summary", "draft a memo" |
| `pyramid-long-form` | Reports, briefs, research writeups, multi-section documents | "structure this report", "outline a brief", "write a whitepaper" |
| `pyramid-presentation` | Deck storyline, slide headline hierarchy, data stories | "structure a deck", "slide flow", "ghost deck" |
| `pyramid-audit` | Diagnostic critique of existing content against pyramid rules | "audit this", "review for structural clarity", "is this well-structured?" |

## Open the writing workspace

The plugin includes a local HTML editor with three modes: short-form writing, long-form writing, and presentation storylines. Presentations show the main answer, supporting reasons, and compact slide rectangles stacked in order. Expand a headline to read its supporting points and speaker notes. Choose **Edit slide** to change the big idea, points, source excerpts, or notes. Drag the handle at the top left to insert a slide between rectangles, or use the move buttons. Preview the deck, save the full argument as JSON, or import an AI-revised JSON file.

With Node 22 or later, run from the package root:

```sh
npm run workspace
```

Open the [storyboard studio](http://127.0.0.1:4318/studio). The printed server address opens the [classic editor](http://127.0.0.1:4318/); both share the same drafts. If the server prints a different port, use that port for `/studio`. No dependency installation is required. The initial presentation is labeled example content; Start blank creates your own artifact. Each mode saves separately in this browser. Save JSON writes a portable file into `.pyramid-workspace/exports/` and shows a download link; it includes your original source text. That local export directory is Git-ignored. **Start blank**, **Load example**, and **Attach material to current draft** are under **Generate structure → Work without AI** in the studio. Browser storage can be cleared by browser settings.

To generate drafts, configure a provider before starting the server. Existing `OPENROUTER_API_KEY` or `OPENAI_API_KEY` environment variables are recognized. OpenRouter is selected when its key is present and no OpenAI key or custom base is set. You can explicitly choose a provider with:

```sh
# Set PYRAMID_API_KEY in your shell; keep its value out of repository files.
export PYRAMID_API_BASE=https://openrouter.ai/api/v1
export PYRAMID_MODEL=openai/gpt-6-sol
npm run workspace
```

For OpenAI, use `https://api.openai.com/v1` and an available OpenAI model ID. For a local compatible model server, set its loopback `/v1` endpoint. The model must support JSON Schema output. `PYRAMID_PORT` changes the local port. The Model connection button lets you change the model ID for the next draft; endpoint and credentials remain server configuration.

In the studio, **Generate structure** opens a focused panel. Choose **Topic** for an idea such as “Secret Lives of Birds,” or **My material** for notes and research. Select a model from the provider’s catalog or enter its ID. Choose a model that supports JSON Schema output; the OpenRouter catalog is filtered for this capability. Audience, question, and an answer to preserve are optional. Topic mode proposes a structure and alternative angles; choosing an angle generates a new proposal. **Research on the internet** is optional and currently uses OpenRouter web search before drafting. Retrieved source URLs and excerpts travel in the artifact’s `sourceText`, so JSON remains portable. Without research, topic suggestions are labeled unverified in the review and in each slide’s exported notes. The current draft changes only after **Use this draft**; **Undo** restores the previous draft. This is a model API connection; it does not invoke Claude Code or the Codex CLI.

Only clicking **Suggest structure** in the studio or **Generate draft** in the classic view sends source material to the configured provider. The server loads the core and selected format skill, requests structured JSON, checks schema and source excerpts, then shows a review step. It never sends its API key to the browser. Model calls use your provider account and billing. Cancelling ends the local request; the provider may already have processed part of it.

Source excerpts provide traceability to supplied text. They do not establish external truth, entailment, causation, or source-integrity approval. The structural review prompts check missing pieces and slide order; the author still reviews facts and logic before sharing. The workspace builds editable slide storylines and a preview, not PowerPoint files.

The versioned AI handoff contract lives in [workspace/artifact.mjs](workspace/artifact.mjs) and [the workspace reference](skills/pyramid-presentation/references/workspace.md). Run `npm test` for artifact validation, card insertion, model-catalog filtering, topic proposals, research-source retention, and local API boundaries. Tests use fixtures and require no model credentials or paid calls. UI changes also require a rendered browser check. The provider integration uses the documented [Chat Completions structured-output format](https://developers.openai.com/api/docs/guides/structured-outputs) and [OpenRouter structured outputs](https://openrouter.ai/docs/guides/features/structured-outputs), [model catalog](https://openrouter.ai/docs/api/api-reference/models/list-all-models-and-their-properties), and [server-side web search](https://openrouter.ai/docs/guides/features/server-tools/web-search).

### Open with an existing draft

Start a workspace with `node workspace/server.mjs --draft /absolute/path/draft.json` (or set `PYRAMID_DRAFT_FILE`). The file uses the existing version-1 artifact schema and is validated before the server starts. It appears immediately; Import JSON is not required.

The supplied draft gets a separate browser workspace. Reload restores your edits instead of reapplying the starting file. A failed or malformed load shows an error and preserves stored drafts. Presentation artifacts can include the full narrative in `prose`: **Narrative** opens that text, while **Storyline** edits the ordered cards. These are separate editable representations; changing one does not automatically rewrite the other. Save JSON includes both.

## Compose the writing skills

The plugin keeps claim integrity separate from communication structure:

1. For ordinary structure-only writing, `pyramid-principle-core` and one format skill build the artifact directly.
2. When facts or data materially affect the output, `pyramid-source-integrity` first gives every data point a specific source and locator, confidence level, and confidence reason.
3. The core and format skill structure the cleared content. A source-integrity recheck then removes or corrects unsupported additions.

Strict trace mode is optional. Use it for `use only these facts`, audit-ready or high-risk work, conflicting sources, or separate verification around a smaller drafting model. It adds claim IDs, a source register, and trace tags. Deterministic tools should verify material calculations.

Canonical Pyramid Principle rules live in `pyramid-principle-core/references/`. Fact and data rules live in `pyramid-source-integrity/SKILL.md`. Each responsibility has one owner, and every skill remains independently addressable by its skill ID.

## Source and confidence contract

When source integrity is active, every factual claim and derived value must retain a specific source, exact locator, confidence level, and reason. A locator identifies the prompt fact, quotation, URL section, file page, sheet and cells, table row, query, or calculation inputs that support the point. Bare labels such as `user input`, `company data`, `derived`, a dash, or a domain name do not pass. Strict mode adds source IDs and a source register only when the trace needs them.

| Confidence | Required drafting action |
|---|---|
| High | State directly without strengthening the source. |
| Medium | State with source attribution or an explicit limitation. |
| Low | Keep out of central support; use only as a limitation or verification lead. |
| Unverified | Exclude from the artifact as fact. |

Every level requires a reason covering source quality, directness of support, corroboration or conflict, and data validation. Confidence is qualitative evidence judgment, not an invented probability. A derived value cannot exceed the confidence of its weakest required input.

Confidence itself controls the drafting action. The plugin does not repeat the same instruction in a separate `permitted use` field.

## Direct writing contract

Every writing skill applies the same parent rules:

- State the answer before support and give each sentence one main claim.
- Name a specific actor, use an active verb, and state a specific outcome.
- Replace vague adjectives and adverbs with validated measures when available; never invent data to sound precise.
- Carry key terms from each parent claim into its supporting statements so the relationship remains visible.
- Connect sentences from given information to new information and make peer bullets grammatically and logically parallel.

## Capability boundary

The plugin can check consistency with supplied material, require source and confidence traces, direct deterministic calculation and research tools, and preserve data scope. It cannot certify that a supplied source is true, access current information without a tool, recover missing data definitions, prove causation from correlation, turn confidence into a defensible probability without a model, or make a small model reliable through instructions alone.

## Source grounding

`docs/source-anchors.md` grounds the framework itself with verified quotations from Barbara Minto's *The Pyramid Principle* (2009 revised edition). These anchors support the structural rules; they do not verify facts in a user's artifact.

## Status

Composable Codex + Claude packaging. 6 source anchors ship today; additional anchors planned next. The plugin manifests omit `version` by design — Claude Code resolves the installed version to the git commit SHA, so every push ships and no hand-pinned number can go stale. `package.json` carries the npm version.

## License

Apache-2.0

## Codex

This package now ships an additive Codex plugin surface alongside the existing Claude Code package. The Claude package remains authoritative for Claude behavior; the Codex package adds a parallel `.codex-plugin/plugin.json` install surface without changing the Claude runtime.

Package root for Codex installs:
- the repository root (`.`)

Primary Codex surface:
- skills from `./skills` when present
- MCP config from `(none)` when present

Install the package from this package root using your current Codex plugin install flow. The Codex package is additive only: Claude-specific hooks, slash commands, and agent wiring remain unchanged for Claude Code.

### Before and after persona review

Open `http://127.0.0.1:4318/review` to compare the workspace before and after the October 1 design review. The **Open new version** button opens the current workspace in a separate browser tab. The frozen before version is served on port 4319 from `.pyramid-workspace/reviews/before-persona/files/workspace/`. This local snapshot is ignored by Git and is absent from a fresh clone or npm install; its source identity is commit `56437fb`. The current studio runs without it. The running comparison has independent browser storage on each origin.

To restart the preserved before version in this checkout, run:

```sh
PYRAMID_PORT=4319 node .pyramid-workspace/reviews/before-persona/files/workspace/server.mjs
```

The source panel prepares a generation brief. **Attach material to current draft** explicitly copies its source, audience, and question into the current artifact for manual authoring and JSON export. Attaching rejects a source change that would break existing exact excerpts; it does not silently remove evidence. The generation-review dialog exposes the proposed slides and their excerpts, or the proposed prose, before replacement.

The four-persona panel was a synthetic source review: hypothesis, not real-user validation. Raw encounters and source adjudication are retained locally under `.build-loop/` and the Persona Lab run records.

### Storyboard studio layout

Open `http://127.0.0.1:4318/studio` for the alternative storyboard design. Ink & paper is the default palette. Open **Appearance** in the footer to change the palette or theme. It uses an ink-colored navigation rail, a wider argument canvas, and material and slide editors that open on demand. The classic layout remains at `/`. Both layouts share the same editor logic, model connection, JSON format, and browser drafts; changing a draft in either layout changes that saved draft. The frozen before-persona version on port 4319 stays separate.

Open `http://127.0.0.1:4318/colors` to compare Ink & paper, Plum, Terracotta, and Indigo. The studio palette selector changes only interface colors; the URL preserves the selection. Each alternative has generated light/dark roles and measured text contrast in `.ibr/builds/color-directions/palettes.json`.


The workspace has a **Pages** view for grouping content by page and heading. Each page contains H2 sections and H3/H4 subsections, with separate heading and content fields. Moving a section carries its children; Nest and Unnest change its parent explicitly. Full text and storyline cards stay available as independent drafts. Page titles and headings wrap on narrow screens, and secondary actions sit under Tools or Page actions.

Portable JSON may include optional `pages: [{id,title,sections:[{id,level,heading,body}]}]`. IDs are unique and heading levels cannot skip a parent. Save JSON retains this layout; Download page Markdown exports it. Use full narrative replaces the page layout only after confirmation and keeps the original prose. The optional authoring layout does not change the strict model-generation schema. A supplied page layout opens directly; an existing edited browser narrative is never silently replaced with seeded page content.


**Text review** shows Current, Proposed and My edits with the same heading groups as Pages. Editing Current or Proposed creates a recoverable local copy; **Save as alternative** stores a named, independent option. Multiple alternatives can be selected, edited into further options, or explicitly used in Pages. Original source versions stay available. Browser recovery and Save JSON include copy drafts and every saved alternative. Company/date metadata uses compact spacing, paragraphs have smaller gaps than sections, and both editing views share that text rendering.
