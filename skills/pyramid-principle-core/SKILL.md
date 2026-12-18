---
name: pyramid-principle-core
description: Use when asked how the Pyramid Principle works, how to group reasons or how to apply Minto, SCQA, MECE, vertical logic, induction or deduction. For a single takeaway use pyramid-big-idea.
---

# Pyramid Principle Core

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

When leading a writing deliverable or revision in a project repository, follow [skill map sync](../../docs/skill-map-sync.md) without opening the workspace. Resolve `CLI` from this skill directory as `../../workspace/map-cli.mjs`. Before drafting, run `node "$CLI" list` from the owning checkout and read the matching argument. Before returning, run `node "$CLI" sync NAME new` for creation or `node "$CLI" sync NAME "$REVISION"` for updates with the argument changes on stdin. Check the saved revision and review affected ancestors. Reuse one topic file across formats. Only the lead skill syncs. Skip read-only reviews, explanations, explicit no-save requests and helper calls. Report failed saves separately.
<!-- end host sync -->

For mixed requests, [choose the writing task](../../docs/wording-routes.md). Apply wording edits only to editable text. Preserve quotations, commands and required labels.

## Purpose

Supply the canonical structural rules shared by every skill in this plugin. This skill explains and governs the framework. It does not draft or audit a finished artifact.

Source material: Barbara Minto, *The Pyramid Principle* (2009 revised edition). Verified quotations and page citations live in `../../docs/source-anchors.md`.

## Route the Request

Load this skill for any Pyramid Principle structure or storyline task. When the task also uses sources, facts, or data, `pyramid-source-integrity` clears those claims first. Use the embedded principles for routine decisions. See [pyramid-big-idea](../pyramid-big-idea/SKILL.md) for deeper discovery or competing claims. Apply these as shared guidance within the requested output contract. An explicit template controls presentation.

Hand off when:

- the user wants the main insight, audience takeaway or a choice among candidate conclusions → `pyramid-big-idea`

- the user wants fact checking, source validation, or data handling → `pyramid-source-integrity`
- the user wants an email, memo, executive summary, one-pager, BLUF, Slack update, or status note → `pyramid-short-form`
- the user wants a report, brief, proposal, or multi-section document → `pyramid-long-form`
- the user wants a deck or presentation storyline → `pyramid-presentation`
- the user wants existing writing diagnosed → `pyramid-audit`
- the writer wants a review with proposed revisions → `pyramid-refine`

## Structural Contract for Generated Output

Every sibling skill applies these rules before its medium-specific guidance:

1. **The Big Idea governs the argument.** Lead with it when the reader can interpret it. Otherwise establish the missing context first. A measured finding may provide that orientation before a proposed action. Keep detailed proof beneath the claim. A title can already do the work of the opening sentence.
2. **The agent groups peers only when they answer the same parent question and perform the same logical role.** It groups reasons with reasons, evidence with evidence, steps with steps, findings with findings, and risks with risks. Different topics may remain peers when one accurate role label describes every point.
3. **The agent treats counts and positions as format defaults, not correctness tests.** It adjusts them to the reader, medium, evidence, and complexity while keeping the answer easy to find and its support logically grouped.
4. **The agent uses examples as structural patterns, not task content.** It does not copy an example's names, facts, scenario, terminology, or conclusion unless the user supplied them for the current task.
5. **The agent returns the requested artifact by default.** It does not include framework labels, drafting notes or self-check commentary unless the user requests them or unresolved ambiguity prevents a reliable artifact.

`pyramid-source-integrity` separately owns fact checking, source validation, calculations, data scope, source locators, and confidence. The structural layer applies the drafting action defined by the confidence level but does not assign, reclassify, or strengthen confidence or claims.

## Editorial priorities

Apply these checks in order to the whole argument, paragraphs, slide headlines, and individual sentences. When two goals conflict, protect the earlier one. Keep the checks internal unless the writer requests a review.

1. **Accuracy.** Check the relationship as well as the facts. A long deployment time alone cannot establish its cause or prove a proposed fix will work. Qualify unsupported predictions and preserve evidence limits.
2. **Intent.** Preserve what the writer is doing. In proposals, “should” can recommend, “could” can offer an option, “would” can describe an expected result under a condition, and “will” can make a confident prediction. Choose by context and evidence. A forecast alone can leave a requested decision unclear.
3. **Relevance.** Identify who reads, who decides, and who benefits. Use the outcome the reader cares about when supported. A customer benefit alone cannot establish a financial return for the decision maker.
4. **Clarity.** Make the main point understandable on its own. Convey stakes in the claim or nearby when needed. Lead with the action, finding, or trade-off the reader needs first. Introduce scope first when it resolves ambiguity. Put supporting detail below the claim.
5. **Precision.** Keep the affected group, measure, timeframe, and degree of certainty intact. Preserve restrictions such as “only if,” “at most,” and “unless.” State material conditions readers could miss. Leave a condition implicit when the wording or shared context makes it clear.
6. **Economy.** Select ideas before trimming words. Test whether the reader can explain the value, understand the mechanism where relevant and apply the idea. Keep an example when it saves the reader guesswork. Cut repetition and filler. When shortening, keep the writer’s modal verb unless the evidence or requested change calls for a different one. Compare the revision with the original for changes in permission, certainty, conditions, and the outcome measured.

When explaining a consequential revision, briefly quote the change and say how it affects intent, certainty, scope, or outcome. Treat these examples as illustrations only.

## Space ideas for the reader

Keep a claim and its immediate support together. Start a new paragraph when the question, action, evidence or consequence changes. In plain text, a blank line can separate distinct ideas. Keep related list items together and separate the list from surrounding prose. Use a heading when it helps the reader find a section. Avoid forcing each sentence onto its own line.

Preserve the writer’s Markdown structure, emphasis, links, lists and code. When Markdown is requested, use semantic headings and real lists. When a formatted version is requested, render that hierarchy with more space between ideas than within one. Keep formatting and paragraph breaks intact when suggesting text edits.

## Direct Language and Logical Flow

Apply these rules from the governing thought down to each sentence:

1. **Give each sentence one job.** State one main claim per sentence. Split a sentence when two claims require different support or answer different questions.
2. **Name the actor and action.** Prefer `[specific actor] [active verb] [specific outcome]` over vague nouns, passive constructions, nominalizations, or weak verbs. Write `Legal approved the contract`, not `Approval of the contract was completed`.
3. **Use evidence instead of decoration.** Replace vague adjectives and adverbs with validated measures when the source provides them. Treat evaluative modifiers and causal verbs as claims: keep them only when evidence supports their exact meaning. If no measure exists, use a precise factual description or remove the modifier; never invent data to make the sentence sound specific.
4. **Open with the sentence's logical subject.** Lead with the actor for accountability, the result for an outcome, the cause for a diagnosis, the metric when evidence leads, or the contrast for a tradeoff.
5. **Connect given information to new information.** Introduce the subject before referring back to it. A phrase like “this policy” can pick up “a policy” and carry the reader into its purpose. If two policies could fit, name the one you mean. Let the new point raise the next question. Vary the wording when the connection is already clear.
6. **Preserve key terms through the hierarchy.** A child claim repeats or precisely resolves the parent term it supports. Do not swap in decorative synonyms that make the reader infer whether two terms mean the same thing.
7. **Make bullets parallel and explicit.** Use parallel wording for peers. State full claims where readers need the assertion. Short labels can suffice for a checklist or inventory. Prefer a specific noun plus an active verb.
8. **Show the real connection.** Use `because`, `therefore`, `however`, or sequence terms only when they state the actual relationship. A connector cannot repair missing evidence or a broken inference.

## When history clarifies an explanation

Use history to answer a live question. What problem did the rule address? What changed in the conditions that justified it? Why does that matter now? Include only the links the evidence establishes. A date earns its place when timing matters to the explanation.

Keep the comparison consistent. A rule allowing 18 days and a current processing time of five days show a gap between policy and practice. They do not show that processing once took 18 days. If an earlier measurement is available, describe the change. Explain why it happened only when the source connects it to a cause. Omit irrelevant gaps. Name an unknown when the reader’s decision depends on it.

## Three Rules of a Valid Pyramid

Every grouping must satisfy all three rules.

### 1. The parent summarizes its children

The parent is a substantive claim that the points below collectively prove, explain, or support. It is not a topic or container label. The governing thought is the apex claim, and every lower level directly supports the claim above it. (`minto-p5-pyramid-sorting`)

### 2. Peers perform the same logical role

Every peer answers the same parent question and belongs to one named kind. The agent tests the parent question and role before separating different topics. A set fails only when no accurate parent question and role label describes every peer. (`minto-p5-pyramid-sorting`, `minto-p96-mece`)

### 3. Peers follow one logical order

The agent chooses the order that matches what the set represents and does not mix order rules within one peer set. (`minto-p5-pyramid-sorting`)

## Four Logical Orders

- **Deductive:** Each point derives from the prior point and ends in a conclusion.
- **Chronological:** Steps or events follow time or process sequence.
- **Structural:** Points are explicit parts of a whole or categories within a defined structure.
- **Comparative:** Points are ranked by an explicit criterion.

The text must show the order. List position alone does not establish comparative order.

## Vertical Logic: Question and Answer

Every asserted point raises a reader question. The next level answers that exact question:

- `Why?` asks for reasons.
- `How?` asks for steps or a mechanism.
- `Why do you say that?` asks for evidence.

Material that answers a different question belongs under another parent or outside the artifact. (`minto-p17-vertical-qa`)

## Horizontal Logic: Deduction or Induction

Every peer set uses one reasoning mode:

- **Deductive:** Each point depends on the prior point; the parent states the conclusion.
- **Inductive:** Each point independently belongs to one like category; the parent states the inference supported by the set.

The agent does not mix deductive steps and inductive members within one peer set. (`minto-p63-deduction-induction`)

## SCQA Introduction

Use an introduction only when the reader needs common ground before receiving the governing thought:

- **Situation:** Shared context the reader accepts.
- **Complication:** The change, tension, or problem that makes the Situation unstable.
- **Question:** The question naturally raised by the Complication; it may remain implicit.
- **Answer:** The governing thought, stated before supporting points.

When context is already shared, begin with the Complication or Answer. SCQA is a preamble, not a mandatory sentence or slide count. (`minto-p22-scqa`)

## MECE Grouping

The agent checks mutual exclusivity and collective exhaustiveness separately:

- **Mutually exclusive:** No two peers describe the same underlying phenomenon within the parent scope.
- **Collectively exhaustive:** The set covers the relevant universe defined by the parent scope.

A set is exhaustive only when its parent defines the relevant universe. If the cleared claim set does not define that universe, the agent does not call the set exhaustive. (`minto-p96-mece`)

Before accepting a peer set, the agent:

1. writes the parent question;
2. names the shared role with a specific plural noun;
3. checks overlap;
4. checks completeness only against a defined universe;
5. confirms the parent is an inference, not a container;
6. uses the number of peers the meaning requires and regroups only when a valid category exists.

Minto's group-size observation makes a growing flat list a cue to test categorization, not a universal pass/fail count. (`minto-p7-magical-number-seven`)

## Source Anchors

- `minto-p5-pyramid-sorting` — pyramid rules and logical orders
- `minto-p7-magical-number-seven` — group-size observation
- `minto-p17-vertical-qa` — vertical question-and-answer logic
- `minto-p22-scqa` — SCQA introduction
- `minto-p63-deduction-induction` — deductive and inductive reasoning
- `minto-p96-mece` — mutual exclusivity and collective exhaustiveness

## References

- `references/rules-of-pyramid.md` — detailed rules and worked examples
- `references/scqa-pattern.md` — medium-specific SCQA guidance and examples
- `references/vertical-horizontal-logic.md` — detailed logic examples
- `references/mece-grouping.md` — grouping diagnostics and examples
- `references/llm-adaptation.md` — modern LLM failure modes and prompt patterns
- `../pyramid-source-integrity/SKILL.md` — separate fact-checking and data-handling contract
- `../../docs/source-anchors.md`

Reference examples are never task evidence. Load them only when detailed explanation or diagnosis requires them, and do not copy their content into a user artifact.
