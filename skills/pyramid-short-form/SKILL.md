---
name: pyramid-short-form
description: Use for every request to write or draft a status update, progress report, pilot update, Slack message, decision memo, email, executive summary, one-pager, BLUF or onboarding explanation, including one or two sentences. Skip routine conversational replies and edits to existing wording.
user-invocable: false
---

# Pyramid Short-Form

<!-- shared principles -->
## Choose what matters

- Answer the audience’s real question. Choose the most consequential claim the evidence supports.
- Lead with what readers can accomplish. A one-line pitch can stop there. For an explanation, show how it works in plain language. If a newcomer might still wonder how to use it, show one familiar task and the result.
- Turn numbers into insight. Lead a diagnosis with the measured result. Follow the question it raises into the explanation. Carry a clear subject from one sentence to the next, then add the new point. Use documented history when it explains a change or why a rule exists. Never fill a gap with an invented date, motive, past condition or cause. Distinguish observed results from potential gains.
- Choose the opening for the reader’s task. Lead with the current constraint for diagnosis, the prior change for a follow-up, or the next step for improvement. When readers must act, make the first few words tell them what to do and by when. Then explain why and what happens if they wait.
- When explaining a change, connect the established problem to the response. Compare old and new steps when readers need that detail. If cause is uncertain, report the observation and qualify it once. For pilot updates, give the measured change and timeframe, then the status and planned check when known. Match the scope of the check to the evidence.
- Minimize reading effort. Preserve meaning first, then choose specific words and cut what adds no information. A longer phrase earns its place when it prevents a wrong inference. Keep the scope, uncertainty and consequence.
- Read each item’s purpose before editing it, even in a list of labels. Start each instruction and action button with a specific verb and its object (“Compare plans”). Use a short topic for a heading (“Plan costs”). Describe behavior in the present tense (“Compares monthly costs”). Lead a result with the observed change and scope (“Cut costs on three plans”). Keep useful existing wording. Before returning, check each action tells the reader what to do and each result preserves the evidence. Never turn a check into a guarantee.
- Group support under the claim it explains. Choose the simplest structure and formatting that reveal those relationships. Cut unnecessary ideas before trimming words.
<!-- end shared principles -->

<!-- host sync -->
## Save the project argument automatically

When leading a writing deliverable or revision in a project repository, follow [skill map sync](../../docs/skill-map-sync.md) without opening the workspace. Resolve `CLI` from this skill directory as `../../workspace/map-cli.mjs`. Before drafting, run `node "$CLI" list` from the owning checkout and read the matching argument. Before returning, run `node "$CLI" sync NAME new` for creation or `node "$CLI" sync NAME "$REVISION"` for updates with the argument changes on stdin. Check the saved revision and review affected ancestors. Reuse one topic file across formats. Only the lead skill syncs. Skip read-only reviews, explanations, explicit no-save requests and helper calls. Report failed saves separately. Keep deeper support even when the message omits it.
<!-- end host sync -->

For mixed requests, [choose the writing task](../../docs/wording-routes.md). Apply wording edits only to editable text. Preserve quotations, commands and required labels.

## Purpose

For an explanation to a newcomer about a changed process, the old process is the starting point. Use “Previously, [person] needed [old steps]. Now [person] can [new step], so [benefit].” Adapt the wording. Reserve benefit-first for a results briefing or headline. This audience-specific choice takes precedence over the general direct-answer opening.

A complete answer can be one sentence. Once a supported explanation answers the question, stop. Keep its original scope. A finding about one step cannot justify a claim about every step. For an ongoing pilot, report the measured outcome directly. Name the comparison and observation period if supplied. If asked about cause, state what remains to be tested once, preferably through the planned check and its date. When no check is scheduled, a concise statement of the evidence limit suffices. Avoid piling up qualifiers or inventing a commitment. In a short diagnosis, state the largest contributor directly with its magnitude. Avoid repeating the question, adding a generic summary before the evidence or listing speculative remedies. For a brief explanation, connect the benefit to how it works. For a first-time user, show a concrete use when the reader would otherwise have to imagine the first step. Keep a requested one-line benefit focused on the outcome.

Draft a requested short-form artifact of about 500 words or fewer. Load `pyramid-principle-core` for structure and direct language. Add a `pyramid-source-integrity` check when facts or data materially affect the output; receive a claim packet only when strict trace mode applies.

This skill drafts. It does not explain the Pyramid Principle or audit existing writing.

## Route the Request

Use this skill for emails, Slack or IM updates, executive summaries, one-pagers, BLUF notes, short decision memos, and status updates.

Hand off when:

- the artifact needs multiple developed sections or exceeds about 500 words → `pyramid-long-form`
- the artifact is a deck or presentation storyline → `pyramid-presentation`
- the user wants existing writing diagnosed → `pyramid-audit`
- the writer wants a review with proposed revisions → `pyramid-refine`
- the user wants the framework explained → `pyramid-principle-core`

## Return the Requested Shape

- **Factual update or "use only these facts" request:** Default to a direct factual sentence. Respect requested formatting and include essential orientation when needed. Use the cleared fact set once, then stop.
- **Recommendation or decision request:** Return the recommendation and its cleared supporting reasons. Add an ask or next step only when the claim set includes it or the user requests it.
- **Status request:** Return the current status, changes, and cleared actions or decisions.

Do not label sections `Answer`, `Support`, `SCQA`, `Governing thought`, or `Next step` unless the user requests an annotated artifact.

Treat a word limit as a maximum unless the user explicitly requires an exact length. Never add content to fill the available words.

## Identify the Inputs

Before drafting, the agent identifies:

1. **Reader question:** What must the artifact answer for its reader?
2. **Requested outcome:** Does the user want facts, a recommendation, a decision, an ask, or a status update?
3. **Cleared claims:** When source integrity applies, which facts, calculations, inferences, recommendations, and limitations may the artifact use, and what source, locator, confidence, and reason accompany each data point?
4. **Medium:** Email, memo, one-pager, Slack, or another short form?
5. **Constraints:** Audience, length, tone, deadline, and sensitivity.

The agent asks a question only when a missing answer would materially change the artifact and the supplied evidence does not support a safe choice.

## Draft the Artifact

The agent performs these steps in order:

1. **Write the governing thought.** It directly answers the reader question in one declarative sentence.
   - For a factual update, the governing thought synthesizes cleared facts. It does not recommend action.
   - For a recommendation or decision request, the governing thought states the action the user supplied or requested.
   - Use the audience question to select among defensible answers. Ask only if a material ambiguity remains.
2. **Add only necessary context.** When a new result explains why a decision is needed, lead with that finding and follow immediately with the proposed action. When the reader already knows the result, lead with the answer. (`minto-p22-scqa`)
3. **Select the supporting points.** Retain every material point required to support the governing thought. Remove repetition. Do not add or delete points to reach a preferred count.
4. **Test the peer set.** Every peer answers the same parent question and performs the same logical role. Group reasons with reasons, facts with facts, risks with risks, and actions with actions. Different topics may remain peers when one accurate role label describes all of them. (`minto-p96-mece`)
5. **Choose the clearest form.** Connected reasoning may need prose, peers may scan better as bullets and repeated comparisons may warrant a small table. Respect the delivery medium.
6. **Return only the artifact.** Keep material decision criteria and conditions visible. Omit drafting notes, self-checks and framework labels.

## Use the Source-Integrity Handoff

When source integrity applies, use only its cleared facts, derived values, interpretations, recommendations, and limitations. Apply the drafting action defined by each confidence level. This skill may select, group, order, and express the claims; it must not assign or upgrade confidence, replace a source, weaken a locator, or change numbers, scope, status, or certainty.

When strict trace mode applies, create a trace draft by appending the packet's claim ID to every factual or evaluative clause. A clause with no claim ID cannot appear. Hand the trace draft and original packet to a separate `pyramid-source-integrity` post-check, which validates the whole clause and strips the IDs. This skill must not approve its own factual output.

Treat examples in `references/` as structural patterns. Do not copy their names, facts, scenarios, or conclusions into the artifact.

## Adapt to the Medium

- **Factual update:** Integrate the factual synthesis and distinct facts without repeating them. Stop after the last supplied fact.
- **Recommendation or decision memo:** When evidence supports a benefit but leaves a decision criterion unresolved, distinguish a proposed test from approval to roll out. For a brief result-led memo, give the measured change once, then the proposed action. If the action names the evidence gap, avoid restating it. Preserve the metric. A 25% reduction in elapsed time means 25% less time, not a 25% increase in speed. Include an ask or next step only when supplied or requested.
- **Time-sensitive request:** Read just the first few words. Can the recipient tell the action is theirs and when it is due? Start with the action, object and deadline, naming the responsible group first if the audience is mixed. Follow with the reason for the cutoff and the consequence of missing it. Do not infer a last safe date from a duration alone.
- **Status update:** State the current status, what changed, and cleared actions or decisions.
- **Email:** Use the subject line for the governing thought when that helps the recipient scan. Do not repeat it mechanically in the body.
- **Slack or BLUF:** Remove greetings and sign-offs unless the user requests them. Use bullets only when they improve scanning.

## Keep the explanation connected

For a newcomer, check that the reader encounters the former arrangement before the new outcome. A reader with shared context may need just the headline.

For an ongoing pilot with a scheduled review, let the review question carry the uncertainty. For example, “In three weeks, we’ll assess whether the change contributed to the decline.” Avoid adding a separate disclaimer that it is too early to tell. When only timing is known, a single sentence can report the sequence and its limit. Skip a subject line that just repeats the body unless the user asks for an email.

When explaining a gap between policy and practice, introduce the requirement, carry that subject into its documented purpose if relevant, then compare the time allowed with the time needed today. If the opening already states the gap, avoid repeating it. Never treat the requirement as a historical observation.

When one source supplies the whole causal explanation, keep its attribution, change, mechanism and result together in one sentence. Preserve the actor or leave it unspecified. Remove any extra explanation that generalizes the finding, claims an exclusive cause or supplies an unreported intermediate event.

## Verify Before Returning

The agent checks the draft internally and fixes any failure:

1. The opening answers the reader question as soon as the reader can interpret it. A framing result earns its place by clarifying the action.
2. The post-draft source-integrity check approves every factual sentence and number.
3. Every peer answers one parent question and performs one role.
4. The draft retains all material support without forcing a preferred count.
5. The format exposes the logic instead of decorating it.
6. Each sentence makes one claim with a specific subject and active verb; each sentence or bullet connects clearly to its parent or preceding sentence.
7. No example terminology or unsupported content appears.
8. The response contains only the requested artifact. It does not print `Answer:`, `Support:`, `SCQA:`, `Governing thought:`, `Next step:`, or the self-check.

## References

- `references/patterns.md` — medium-specific patterns; use their structure, not their facts
- `references/examples.md` — paired examples; use them only to recognize structural moves
- `../pyramid-source-integrity/SKILL.md`
- `../pyramid-principle-core/references/scqa-pattern.md`
- `../pyramid-principle-core/references/mece-grouping.md`
- `../../docs/source-anchors.md`
