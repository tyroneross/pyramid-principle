# Choose the right writing task

Choose by the requested outcome. A word like “review” or “button” alone is insufficient. Use one lead skill and add checks only where needed.

| Reader needs | Lead skill | Boundary |
|---|---|---|
| Find the point or decide which result comes first | `pyramid-big-idea` | Rank by the reader’s decision. Keep evidence strength separate from importance. |
| Understand the structure or logic | `pyramid-principle-core` | Explain the principle without rewriting a draft. |
| Diagnose a draft | `pyramid-audit` | Keep the original when no edit was requested. |
| Improve existing text, including controls and errors | `pyramid-refine` | Preserve meaning and the actual behavior. Use the app’s design guidance for layout, accessibility and interaction. |
| Write a new email, status update or short brief | `pyramid-short-form` | Lead with the result or required action when the reader has enough context. |
| Build a multi-section report | `pyramid-long-form` | Keep the explanation, evidence and uncertainty readers need. |
| Tell a story across slides | `pyramid-presentation` | Use a supported takeaway for each slide. |
| Verify a claim or number | `pyramid-source-integrity` | Verify before editing. Use research tools to discover missing sources. |
| Run an explicit voice or diagnostic experiment | `pyramid-experiments` | Keep experiments opt-in. |

For mixed work, separate the tasks. Verify an estimate before drafting a memo. Ask the design tool to check layout after editing a button. Route code changes to the engineering workflow. Preserve quotations, mandated labels, commands and exact identifiers. Keep a good original when a rewrite adds no clarity.

## Match the words to their purpose

| Original | Use | Suggested wording |
|---|---|---|
| Evidence hierarchy | Instruction | Lead with the most important result. |
| Primary message | Heading | Main point |
| Source independence | Button for tracing shared origins | Check for shared sources |
| Claim verification | Button for marking weak claims | Flag unsupported claims |
| Implementation status | Result with eight confirmed fixes | Fixed all eight identified failures. |
| Remaining limitations | Heading for failure scenarios | What can still fail |

These examples illustrate choices. Use “Known limitations” for a broader scope. Detecting copies alone cannot establish independence. If only tests passed, report the test result. Never infer a repair or a guarantee from the label.

## Maintain the routes

When a change affects when or how agents use a skill, update its discovery description and this guide with a trigger, an alternative and a boundary case. Record the change in the changelog. Keep shared guidance in the marked Big Idea block, sync it, and test each affected route plus a case where it should stay inactive.

## Automatic discovery

Install the plugin in the host before testing. Start a fresh session outside this repo. Ask for the work in plain language. A matching answer alone cannot prove which skill the host used.

- **Codex** reads the installed skill path. Check the completed command and returned frontmatter. For hosts that skip short messages, add the following scoped rule to the user's agent instructions.
- **Claude** exposes a Skill call. Check the actual tool result. A plugin in the startup list only establishes availability. If using standalone skills, link each folder from this checkout under `~/.claude/skills/`. Check for older synced copies when names collide.
- **Cursor** loads the local plugin from `~/.cursor/plugins/local/pyramid-principle`. Link the repository there and each `skills/pyramid-*` folder under `~/.cursor/skills/` without overwriting other installations. The session-start hook supplies static guidance. It does not read prompts or invoke a model. Verify the actual CLI using its version and sign-in status. A command alias may select a different provider.

Optional Codex rule:

> For requested writing deliverables, read the matching installed skill before answering, even for two sentences. Use pyramid-short-form for new messages and updates, pyramid-refine for edits, pyramid-audit for critique without rewriting, pyramid-long-form for reports and pyramid-presentation for decks. Skip ordinary replies, math and code. Use the listed skill path.

See the [live routing checks](../evals/host-routing.md) for prompts and acceptance criteria.

## Shared arguments

Use the requested format skill for a deliverable from a [project argument](argument-maps.md). For example, turn a saved map into slides with `pyramid-presentation`. For a critique of its reasoning without edits, use `pyramid-audit`. The lead writing skill [syncs the map](skill-map-sync.md) automatically for drafts and revisions in a project repo. A format change alone preserves the underlying hierarchy. An audit, fact check or framework explanation alone makes no writes.
