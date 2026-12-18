# pyramid-principle

The Pyramid Principle plugin helps you turn scattered notes into a clear answer for your reader. It identifies the question your reader needs answered, puts the main point where they can find it and groups the evidence that supports it.

For example, suppose your project took 20 days, including 18 days waiting for approval. Ask the plugin, “Explain to my manager why two days of work took 20 days.” It could open your update with **“The team spent 18 of the 20 days waiting for approval.”**

## Start here

[Configure automatic discovery](docs/wording-routes.md#automatic-discovery) and [test host routing](evals/host-routing.md).

[Choose a skill by task](docs/wording-routes.md). For example, ask for an audit to diagnose a confusing message or a refinement to rewrite it. Use your design tool to test how the revised text fits the screen.

You do not type a command. Describe the writing task in plain language. The host uses skill descriptions to select guidance for requests such as "draft this as an exec summary", "structure this report", "audit this memo for structure", "fact-check these claims first". The routing table below shows which phrasing reaches which skill.

To report a bug or request a feature: **`/pyramid-principle:submit-feedback`**.

## What it does

This plugin packages Barbara Minto's Pyramid Principle and an optional source-integrity layer as eight core skills. A ninth skill offers optional experiments. Each writing or review skill includes the essential Big Idea principles. The full Big Idea skill also works independently. Add source integrity when the work requires fact checking, material data, or strict source control.

## How the Big Idea guides a draft

Concision starts with choosing the right idea. For example, “The app simplifies scheduling” is short. “See when everyone is free without asking each person. The app compares calendars to find shared openings” gives readers a benefit and a reason to believe it.

The Big Idea governs the pyramid. It can appear in a heading, in the first sentence or after context the reader needs. The agent chooses the order and format that make the reasoning easiest to follow. [Compare openings for the same evidence and try the reusable prompt](skills/pyramid-big-idea/references/examples.md).

[Read the six embedded principles](skills/pyramid-big-idea/SKILL.md#choose-what-matters) or [see the design decisions and optional orchestration plan](docs/skill-selection.md).

## Optional experiments

The [Pyramid experiments skill](skills/pyramid-experiments/SKILL.md) starts off in every new conversation. Ask your AI agent in plain language.

| Goal | What to say |
|---|---|
| Find your writing voice | “Turn on voice discovery for team updates. Try this message …” |
| Check one draft | “Use the grouping experiment for this draft only.” |
| Check multiple uses | “Turn on Big Idea and preference experiments for this chat.” |
| Check status | “What Pyramid experiments are on?” |
| Stop one | “Turn off voice discovery.” |
| Stop everything | **“Turn off Pyramid experiments.”** |

Voice discovery compares two versions of your message. Pick A, B, both or neither. After two useful comparisons the agent offers a short voice card you can edit and reuse. Your choices stay in the conversation unless you choose to save them.

“Turn on Pyramid experiments” enables four [diagnostics](skills/pyramid-experiments/diagnostics.md) covering grouping, the Big Idea, preference questions and skill selection. Voice discovery requires its own opt-in. These instructions rely on your agent retaining chat context. They add no background service, workspace switch or automatic routing.

## The 9 Skills

| Skill | Role | Example triggers |
|---|---|---|
| `pyramid-experiments` | Optional diagnostics and voice discovery | Explicit requests to start, check or stop experiments |
| `pyramid-source-integrity` | Fact checking, source validation, calculations, data scope, and claim handoff | "fact-check this", "use only these facts", "validate the data" |
| `pyramid-big-idea` | Select, express and test the audience’s central insight | "find the takeaway", "what matters here?", "Big Idea" |
| `pyramid-principle-core` | Canonical rule library: SCQA, MECE, deduction vs induction, vertical/horizontal logic | "minto", "pyramid principle", "SCQA", "MECE" |
| `pyramid-short-form` | Emails, memos, exec summaries, one-pagers, BLUF notes | "write an email", "exec summary", "draft a memo" |
| `pyramid-long-form` | Reports, briefs, research writeups, multi-section documents | "structure this report", "outline a brief", "write a whitepaper" |
| `pyramid-presentation` | Deck storyline, slide headline hierarchy, data stories | "structure a deck", "slide flow", "ghost deck" |
| `pyramid-audit` | Diagnostic critique of existing content against pyramid rules | "audit this", "review for structural clarity", "is this well-structured?" |
| `pyramid-refine` | Review with proposed edits, original wording and reasons | "review and refine this memo", "show before and after" |

## Review and refine

In Claude Code, Codex or Antigravity, ask **Review and refine this draft** and supply the text. For a diagnosis alone, ask for a structural audit. All three hosts use the same skill directory. The selected model can change how the advice is worded.

In Classic or Studio, open **Review and refine**, check the model and select **Run review**. This starts a separate model request. The review considers the main answer, reasons, narrative, slide headlines and points, and working pages. For structured pages it reads **My edits** and leaves the original essay and saved versions alone. It uses the attached audience, question and source material. Attach updated material first if it should inform the review.

The model proposes up to 12 changes, ordered by accuracy, intent, relevance, clarity, precision and economy. Compare each passage, select useful changes and choose **Apply selected**. Dismissing keeps the current text. **Undo edit** restores the previous draft. In the text and page views, find Undo under **Tools**. The app rejects ambiguous, overlapping or stale replacements. Edits cannot change IDs, source excerpts, notes or saved alternatives. Check that revised claims still match the cited evidence.

## Space and copy ideas

Write Markdown in the draft body, or paste formatted text to convert common headings, emphasis, links, paragraphs and lists to editable Markdown. Use one blank line between ideas. Keep related evidence with its claim. **Preview and copy** shows the narrative, working pages, or slide headlines and points for the selected view.

- **Formatted** copies HTML with paragraph and heading spacing, plus plain text for apps that request it. In Word, keep source formatting to retain spacing. The destination controls final appearance.
- **Markdown** copies editable source including heading markers, links and emphasis.
- **Plain text** keeps paragraph breaks and list markers without rich formatting.

The preview uses a local copy of [Marked 17.0.5](workspace/vendor/marked-LICENSE.md) for tokenization and a limited renderer. Raw HTML displays as text. Images contribute their alternative text. Rich paste is intended for common document structures. It does not reproduce an entire Word layout, tracked changes or embedded media.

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

**Suggest structure**, **Generate draft** and **Run review** send material to the configured provider. The server loads the core and Big Idea with the selected format skill for drafting or the refinement skill for review, requests structured JSON, checks schema and source excerpts, then shows a review step. It never sends its API key to the browser. Model calls use your provider account and billing. Cancelling ends the local request; the provider may already have processed part of it.

Source excerpts provide traceability to supplied text. They do not establish external truth, entailment, causation, or source-integrity approval. The structural review prompts check missing pieces and slide order; the author still reviews facts and logic before sharing. The workspace builds editable slide storylines and a preview, not PowerPoint files.

The versioned AI handoff contract lives in [workspace/artifact.mjs](workspace/artifact.mjs) and [the workspace reference](skills/pyramid-presentation/references/workspace.md). Run `npm test` for artifact validation, card insertion, model-catalog filtering, topic proposals, research-source retention, and local API boundaries. Tests use fixtures and require no model credentials or paid calls. UI changes also require a rendered browser check. The provider integration uses the documented [Chat Completions structured-output format](https://developers.openai.com/api/docs/guides/structured-outputs) and [OpenRouter structured outputs](https://openrouter.ai/docs/guides/features/structured-outputs), [model catalog](https://openrouter.ai/docs/api/api-reference/models/list-all-models-and-their-properties), and [server-side web search](https://openrouter.ai/docs/guides/features/server-tools/web-search).

### Open with an existing draft

Start a workspace with `node workspace/server.mjs --draft /absolute/path/draft.json` (or set `PYRAMID_DRAFT_FILE`). The file uses the existing version-1 artifact schema and is validated before the server starts. It appears immediately; Import JSON is not required.

The supplied draft gets a separate browser workspace. Reload restores your edits instead of reapplying the starting file. A failed or malformed load shows an error and preserves stored drafts. Presentation artifacts can include the full narrative in `prose`: **Narrative** opens that text, while **Storyline** edits the ordered cards. These are separate editable representations; changing one does not automatically rewrite the other. Save JSON includes both.

## Compose the writing skills

The plugin keeps claim integrity separate from communication structure:

1. For ordinary writing, the selected format skill includes the shared principles. Consult the full Big Idea or core skill for deeper analysis.
2. When facts or data materially affect the output, `pyramid-source-integrity` first gives every data point a specific source and locator, confidence level, and confidence reason.
3. Big Idea selects the governing claim. The core and format skill structure the cleared content. A source-integrity recheck then removes or corrects unsupported additions.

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

Claude Code and Codex load `skills/` from their plugin manifests. Antigravity uses `.antigravity-plugin/plugin.json` and the same directory. Build a clean local install from the package with `npm pack`, extract the archive and run `agy plugin validate <extracted-package-directory> --strict` before `agy plugin install <extracted-package-directory>`. The workspace uses the selected provider's model ID and requires JSON Schema support. The host plugins use their host's model directly.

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

## Share an argument across formats

In a Git project, the lead writing skill [saves the argument automatically](docs/skill-map-sync.md) using Node and the host shell. The workspace is optional. Draft a report, adapt it for slides and shorten it for email using the same topic file. See the [wiki research example](arguments/wiki-research.json). Skill instructions depend on the host executing them. The CLI verifies writes and rejects stale revisions. It runs only when invoked.

Run `npm run workspace -- --project /absolute/path/to/project` and open **Argument map** to organize claims, save them in the project's `arguments/` directory and apply them to slides, long writing or short writing. [How to use project maps](docs/argument-maps.md)
