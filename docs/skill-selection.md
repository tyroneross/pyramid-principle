# How the plugin selects and shares writing guidance

The host chooses a skill from its description. Each writing and review skill can use the [six shared principles](../skills/pyramid-big-idea/SKILL.md#choose-what-matters) even if it never opens another file.

| Option | Decision | Scope |
|---|---|---|
| A. Intent-based descriptions | Adopted | Describe the requests people actually make and the output each skill produces. |
| B. Explicit composition | TBD | A future skill could suggest related skills based on the task. No new forced calls or automatic chains. |
| C. Embedded principles | Adopted | Include the principles in each writing and review skill. Apply them selectively. Source Integrity retains its independent verification role. |
| D. Orchestrator | Plan only | No new entry point or runtime routing. |

## Keeping the wording consistent

Edit the marked passage in `skills/pyramid-big-idea/SKILL.md`. Run `npm run sync:principles` to update the six copies and `npm test` to check agreement. The workspace continues to supply the full core, Big Idea and selected format or refinement skill. It keeps one instance of the passage.

## Optional orchestrator plan

1. Identify the requested outcome, audience, supplied evidence and required format. Respect a directly requested skill.
2. Select a primary task such as synthesis, drafting, diagnosis, revision or verification. Let simple questions end with a direct answer.
3. If a material uncertainty remains, identify which specialist could resolve it and why. Any automated calls depend on a separate decision on B. Preserve existing source-integrity requirements.
4. Compare this approach against A plus C on identical prompts in fresh sessions. Check accuracy, reader comprehension, adherence to the requested format, unnecessary calls, time and tokens separately. Inspect cases where a correct answer required no extra skill.
5. Review anonymized output pairs with the author before deciding whether to implement routing.

## Preference checks

Use the [worked examples](../skills/pyramid-big-idea/references/examples.md) to test a concise product benefit, a quantified opportunity, a result-led memo and a decision-led slide. For example 4, distinguish diagnosis, follow-up and next improvement. For example 5, test whether a short preview conveys the required action and deadline. For example 6, lead a diagnosis with the measured delay, then carry the constraint into the next sentence. Include its original purpose or history only when supported and useful to interpreting the current evidence. Let the calculation show the opportunity without an intervening headline. For example 7, use value and mechanism (C) for most explanations. For the Pyramid Principle plugin introduction, add a concrete example (D) so a newcomer can see how to use it. Avoid unexplained terminology and generic promises.

## Follow-up review of actual outputs

Retain repetition when it restores context or connects a conclusion to its evidence. Preserve the direction of comparisons. Lead with outcomes for results questions and interventions when comparing changes. For equipment approvals, prefer the before-and-after account for unfamiliar readers, the result followed by context for a results briefing and a short outcome for a headline. For pilot uncertainty, use a concrete observation and known review plan. See the [paired examples](../skills/pyramid-big-idea/references/examples.md#why-are-employees-getting-equipment-sooner).
