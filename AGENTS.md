# AGENTS.md — pyramid-principle

## What this plugin is

Barbara Minto's Pyramid Principle plus a separate source-integrity layer, packaged as eight core skills, an opt-in experimental skill and an optional local HTML writing workspace. Each skill is independently addressable by its skill ID. The workspace uses a local Node server; it adds no agents or MCP server.

## How Codex accesses this plugin

`.codex-plugin/plugin.json` maps the `./skills` directory. Skills are auto-loaded on install. Invoke by skill ID (e.g., `pyramid-audit`).

## Skills

| Skill ID | Purpose | Load when |
|---|---|---|
| `pyramid-experiments` | Optional diagnostics and voice discovery | Explicit requests to start, check or stop experiments |
| `pyramid-source-integrity` | Fact checking, source validation, calculations, data scope, and claim handoff | Load before and after structuring source-bound or data-bearing work |
| `pyramid-big-idea` | Select and test the central insight, placement and formatting for this audience | Load for drafting, structuring, audit and refinement |
| `pyramid-principle-core` | Canonical rule library: SCQA, MECE, deduction/induction, vertical/horizontal logic | Load for every structure or storyline task |
| `pyramid-short-form` | Draft emails, memos, exec summaries, one-pagers, BLUF notes | Short writing under ~500 words |
| `pyramid-long-form` | Structure reports, briefs, research writeups, multi-section documents | Multi-section or long-form writing |
| `pyramid-presentation` | Deck storyline, slide headline hierarchy, data stories | Presentation / slide structure |
| `pyramid-audit` | Diagnose existing writing against pyramid rules; rule-by-rule findings + fixes | Auditing or critiquing existing content |
| `pyramid-refine` | Suggest exact edits with before, after and why | Reviewing and refining existing content |

## Routing changes

Follow [the routing guide](docs/wording-routes.md) for mixed tasks. For each behavior change, record when it applies, when another skill should lead and a boundary example. Update discovery descriptions when triggers change. Add a changelog entry and test the affected routes.

## Composition

`pyramid-principle-core` owns the parent writing rules: answer-first structure, valid grouping, specific nouns, active verbs, evidence-led wording, key-term continuity, and logical sentence flow. Each writing and review skill carries the essentials. Edit the marked block in `skills/pyramid-big-idea/SKILL.md`, then run `npm run sync:principles` and `npm test`. Keep source checks independent. Add `pyramid-source-integrity` when the task requires fact checking, material data, strict source control, or consequential factual output. Its light check gives every data point a specific source and locator, confidence level, and reason; confidence directly determines how the writer treats the point. Use optional strict trace mode for closed source sets, audit-ready or high-risk work, conflicting sources, or separate verification around a smaller model. Strict mode adds claim IDs and a source register, not a redundant permitted-use field. Use deterministic tools for material calculations. `docs/source-anchors.md` grounds the Minto framework; it does not verify user-supplied facts.

## Version

The npm version is authoritative in `package.json`.

## Local writing workspace

Run `npm run workspace` with Node 22 or later and open the printed 127.0.0.1 URL. `workspace/artifact.mjs` owns the versioned JSON contract and validation shared by the browser and server. `workspace/server.mjs` loads the core, Big Idea and either the selected format skill or the refinement skill for each writing request; provider credentials belong only in the server environment. Keep stable card IDs and parent reason IDs when editing JSON. `npm test` covers the artifact and API boundaries. UI changes also require a rendered browser check.
