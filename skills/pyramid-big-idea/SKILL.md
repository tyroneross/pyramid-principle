---
name: pyramid-big-idea
description: Use when asked what the Pyramid Principle plugin does or how to explain it to someone unfamiliar with it. Also use when asked “what is the big idea”, to find a takeaway, explain a product or complex concept to a newcomer, explain product value in one sentence, explain a delay in one sentence, identify a bottleneck or decide where to focus improvement efforts. For memos or slides use the relevant format skill.
---

# The Big Idea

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

The Big Idea is the most consequential defensible answer to the question the audience needs resolved. It serves as the governing thought in a pyramid. Its logical role stays the same wherever the reader encounters it.

When this skill is invoked directly for structure or storyline work, load [the core](../pyramid-principle-core/SKILL.md) once. For a quick answer, ask internally what question you are answering, who or what it concerns, what you can assert, why it matters and how you know. Go deeper only where judgment could change the answer. Return the requested communication. When asked for the Big Idea alone, give the sentence. When asked for alternatives, explain which audience need or evidence limit changes the choice.

## Select ideas before shortening sentences

Ask “What is the most valuable thing the audience needs to understand, and what is the simplest way to make that understanding clear, credible and tangible?”

For an explanation, identify what the reader can accomplish or understand. When that value is unfamiliar, lead with it. When the reader already accepts the benefit and asks how it works, go straight to the mechanism. Break complexity at the reader’s natural follow-up questions. Show a recognizable example when it resolves an ambiguity or makes application easier. Skip any of these moves that adds no understanding.

Concision starts with selection. Replace a misplaced central claim before polishing it. Remove detours, duplicate points and irrelevant capabilities before trimming words. Keep the shortest explanation that still lets the reader understand, trust and use the idea. A concrete example or necessary condition can make a longer answer easier to grasp.

For “What does the Pyramid Principle plugin do?”, use this plain-language answer as a starting point. For a familiar reader the first paragraph usually suffices. For a newcomer include the demonstration. Let it replace a separate walkthrough, skill list or closing recap.

> The plugin helps you turn scattered notes into a clear answer. It identifies what your reader needs to know and groups the evidence behind the main point.
>
> Suppose your notes show 18 days waiting for approval and two days doing the work. Ask “Why did two days of work take 20 days?” The plugin could open your update with “The team spent 18 of the 20 days waiting for approval.”

Use this illustration only to explain the plugin. When adapting any example, establish the inputs first. Every detail in the sample output must follow from those inputs. Do not invent dates, measurements, causes or commitments to make an example vivid.

Test an explanation by asking whether the reader can picture using the idea. A benefit and a clear account of how it works often suffice. For an unfamiliar tool or abstract concept, a short example can bridge the gap between recognizing the benefit and knowing what to do. Show what someone starts with, what they ask or do and what changes. Use ordinary words before technical names. Keep examples illustrative and respect length and source constraints.

For a one-line product benefit, try a direct action in the reader’s voice. Remove “the tool helps you” and any list of internal operations if the action already makes sense. Keep a brief “by” phrase when it names what the user sees or does. Avoid adding a “because” clause to a clear benefit. Never invent speed, ease or a capability, even in a pitch.

For a busy reader asking for one takeaway from part-and-whole data, prefer a meaningful percentage and its practical implication over repeating both counts. When the biggest delay is clear but its cause is unknown, point to where to investigate. Preserve exact counts when the denominator matters.

If the reader asks why something took so long, account for the elapsed time first. Let the next sentence explain the wait. In writing, name the rule or constraint directly. In speech, a phrase like “That wait came from…” can help a listener follow the connection. If the original purpose is known, connect it to the conditions that matter today. Ask what the reader would miss if you removed the history. Keep only what changes their understanding. If the cause is unknown, describe what the evidence shows and leave the cause open. Let the opportunity emerge from that reasoning. Lead with the opportunity when the question is how to improve.

For a reader who needs context, explain the old process and the new one in concrete terms. When the result matters first, state it and then explain the former constraint. A heading or a reader familiar with the process may need only the outcome. When comparing interventions, make the intervention the subject. Repeat a key fact if it helps readers connect the explanation to the conclusion.

## Discover the insight

Identify the reader, what they know and the uncertainty they need resolved. Use situation, complication and question to find that uncertainty even when none belongs in the opening. Distinguish a request for understanding from a request for action. Preserve an explicit author decision. If a missing premise would change the answer, qualify it or ask a focused question.

Look for relationships that could change the reader's judgment. What changed? Compared with what? Where is it concentrated? What might explain it? What constrains progress? What tradeoff matters? What follows? Which intervention could affect it? Use the relevant lenses selectively.

Move from topic and data to observation or comparison. Consider explanation, implication, judgment or recommendation only as far as the question requires and evidence allows. An observed difference alone establishes neither cause nor the value of a proposed action. Use `pyramid-source-integrity` for material facts and calculations. Preserve its limits through every restatement.

Choose by relevance, then validity, then significance. Discard candidates that answer a different question or fail against contrary evidence. Of the survivors, which would most change understanding or action? Keep other insights only where they support, qualify or challenge the answer. If none survives, state what remains unresolved and what would resolve it.

## Articulate the insight

Try one complete sentence with a subject and precise predicate. Include significance when the reader needs it and the evidence supports it. It can be inherent in the result or explained nearby. Never manufacture stakes to complete a pattern.

Choose the subject from the reader's question. Start from familiar information and put the new point where it carries weight. A finding can foreground an intervention or measured outcome. A recommendation can name the responsible actor and proposed action, with the intended benefit as its rationale. Keep the main assertion clear before adding explanation. Retain material scope, comparisons, conditions and uncertainty.

Choose a relationship the evidence supports. Describe change with “fell”, compare with “trailed”, attribute a share with “accounted for”, distinguish “was associated with” from “caused”, explain an implication with “means”, express a conditional risk or opportunity with “could”, or recommend with “should”. Use “will” only for a supported prediction or commitment.

## Support and present it

Build up from evidence and analysis. Use `pyramid-principle-core` to group distinct reasons that together justify the answer. Each reason raises its own question. Keep the relevant evidence beneath that reason and methods available where readers need to inspect them. Check whether the reasoning still holds if a key assumption changes.

**Separate logical hierarchy from reading order.** Give the answer as soon as readers can interpret it correctly. That may be the first sentence, a subject line, a headline or the end of a brief introduction. Try removing the lead-in. If the reader would misunderstand the scope, comparison or stakes, restore only the missing context. If a heading already delivers the answer, let the next line advance it. Honor a required sequence or template.

**Test the opening in isolation.** For a decision memo, a measured result can establish why a recommendation matters. A slide headline can frame the decision. For a time-sensitive instruction, assume the reader may see only a preview. Use a direct verb, the object and the deadline. If only some recipients must act, identify them immediately. A deadline establishes urgency, but readers still need to recognize their responsibility.

When reporting a constraint, distinguish a current observation from a change over time. Ask which fact is new to the audience. For a team identifying the current bottleneck, make the constrained step the subject of the opening clause. Omit the history if it adds no insight. Reserve a lead-in about the earlier intervention for readers following up on it. A follow-up can begin with the earlier intervention and name the current bottleneck. Say it moved only if both states are known. Sequence alone cannot establish causation. If asked where to focus, name the step to investigate and the observation that makes it worth investigating. Save specific remedies for a question about how to fix it, and label untested options as such.

**Make relationships visible.** Choose the simplest form that lets readers do their job in this medium.

- Keep connected reasoning together in prose. Separate changes of thought with space. One sentence may suffice.
- Give equal visual weight and parallel wording to peers. Bullets help readers scan independent points. Numbering implies order or priority.
- Align repeated comparisons in a table when lookup matters. A chart may reveal a pattern faster. State the takeaway in words and retain units, baselines and meaningful uncertainty. Prefer prose when a small comparison reads faster or the medium cannot display it well.
- Let headings expose the argument or help readers locate information. Keep decisive qualifications beside the claim, even when moving optional analysis into detail. Use emphasis sparingly. Check that reading in plain text preserves meaning.

Apply the same logic within sections, slides and paragraphs. A local insight supports the larger conclusion. Context, transitions, evidence and captions can simply do their own jobs. Respect the requested output format and avoid repeating the Big Idea at each level.

## Validate the result

Check centrality (the one thing worth remembering), relevance (the actual question), clarity (subject and assertion), specificity (precise terms and comparison), validity (strength of evidence), significance (what changes for whom) and concision (what can go without loss). Read the most prominent words alone. Would a skimming reader infer something stronger or different?

For a recommendation, could someone accept every finding and still reasonably disagree with the action? Identify the decision criterion, tradeoff or assumption connecting them. State it where it affects the decision. If it is unresolved, keep the recommendation conditional or name the missing evidence.

See [worked examples and a reusable prompt](references/examples.md) for practice. This plugin combines the author's supplied framework with influences from Nancy Duarte's Big Idea, Cole Nussbaumer Knaflic's Storytelling with Data, Barbara Minto's Pyramid Principle and given-to-new information flow. The combined tests are the plugin's synthesis.
