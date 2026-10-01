# Edit a presentation in the local workspace

The optional browser workspace makes the deck's argument editable. Start it from the plugin root with `npm run workspace` using Node 22 or later, then open the printed URL. It also offers short-form and long-form writing through the existing format skills.

## Human editing

The author pastes material, names the audience's question, and optionally supplies an answer. Generate draft sends those inputs to the configured model through the local server. The author reviews the returned answer and reasons before applying the draft. Every slide exposes a headline, supporting points, source excerpts, and optional speaker notes. The author selects each big idea, links support slides to reasons, and changes slide order with a drag handle or move buttons.

The overall pyramid consists of the main answer, distinct supporting reasons, and cards that develop those reasons. An answer slide precedes support; necessary context may precede the answer. A different order is allowed while drafting and appears as a review prompt rather than an arbitrary editing restriction.

## JSON handoff

`workspace/artifact.mjs` is the authoritative version 1 schema. `GET /api/schema` returns it. Save JSON exports the artifact, including the exact source text. Import JSON validates the shape and references before replacing the current draft. Each format saves separately in the browser.

| Field | Meaning |
|---|---|
| `schemaVersion`, `format` | Version 1; presentation, short-form, or long-form |
| `title`, `audience`, `question`, `answer` | The artifact's purpose and governing thought |
| `order` | Structural, comparative, chronological, or deductive order |
| `sourceText` | Original submitted source, preserved verbatim |
| `prose` | Finished short/long writing; empty for slide-only work |
| `reasons[]` | Stable IDs and supporting claims |
| `cards[]` | Ordered slides or document-support units |
| Card `id`, `role`, `reasonId` | Stable ID; answer/support/context/closing; support refers to an existing reason |
| Card `headline`, `bullets`, `notes` | Big idea, supporting points, speaker notes |
| Bullet `text`, `quote` | Claim and exact source excerpt, or empty quote when support is unverified |

An AI editing an exported file must preserve stable IDs, exact excerpts, original text, and the user's selected answer unless asked to revise them. Return the complete valid artifact. Never invent source excerpts. An exact excerpt is a locator within the original source; it does not prove that the rewritten claim is entailed or externally true. Source-integrity checking remains separate. Empty excerpts and claims based on requirements require author review; a browser structural prompt is not a source-integrity approval.

Only support cards carry a reasonId; other roles use an empty string. Reordering moves whole cards and preserves their relationships and excerpts. Do not impose a fixed slide or reason count.

## Connected model

Configure server environment variables as documented in the root README. The browser can select a model ID; it never receives an API key. Generation uses the actual installed repository core and format skill text and a JSON Schema response. Provider errors leave the current draft unchanged. The author can cancel or decline a generated draft. Applying or deleting has an Undo action.
