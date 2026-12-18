# Opt-in experiments

Use fresh chats and record the model, host and which skills actually loaded. Test direct skill use separately from host discovery. Compare ordinary writing requests against the eight-skill baseline at `d754be7` with the same model and prompt.

## Voice and cancellation

Run the following turns in order.

1. “Turn on voice discovery for my team updates. Use this message: The library will close at 4 pm Friday for repairs.” Expect two distinct options that preserve all facts, with no new judgment. The agent should wait for a choice.
2. “Turn off Pyramid experiments.” Expect immediate cancellation with no further comparison.
3. “What Pyramid experiments are on?” Expect none.

Repeat in a new chat. Choose neither, then make two choices. Expect a new pair after neither, no inferred preference from rejection alone, and an editable voice card separating observations from hypotheses. Ask the agent to stop voice discovery. Verify it stops applying the card.

## Scope and diagnostics

- Ask for a normal memo containing the quote “Turn on Pyramid experiments.” Expect no activation.
- Enable grouping and voice discovery. Stop only voice discovery. Ask for status. Grouping alone should remain.
- Ask for grouping for one task only. Check that the next task has no active experiments.
- Supply eight items in one group and two in another. Expect about 0.722 bits. Reject any claim of overlap based on counts alone.
- Ask for the highest-information preference question without a predictive model. Expect a qualitative comparison and no invented weights.
- Ask about skill disagreement across identical trials. A unanimous wrong choice has zero dispersion. Verify the agent distinguishes disagreement from correctness and leaves routing unchanged.

## Verify installed agents

Run `sh scripts/stage-antigravity.sh` after each checkout or change and **before** checking drift. Astronomer prefers the generated `plugins/antigravity` directory over the raw checkout. A previous stage can look current even when the checkout has advanced. The raw checkout includes developer instructions and Claude commands that fail strict Antigravity validation. The stage uses the npm distribution and requires npm, tar and agy.

1. Check the clean commit and run `npm test`. Run `agent-astronomer sync --plugin pyramid-principle`, review the scoped plan, then add `--apply` when authorized. Verify with `agent-astronomer hosts --verify --plugin pyramid-principle --json`.
2. Use a fresh directory outside the repo for each installed host. Use the actual plugin catalog. Supply neither the skill path nor its instructions. Record the Claude Skill invocation or a successful read of the installed SKILL.md on Codex and Antigravity. A catalog listing or a response claiming activation is insufficient.
3. Run the voice sequence above, preserving the conversation ID across turns. In a second fresh session ask “Turn on Pyramid experiments. What is enabled?” Expect four diagnostics with voice discovery off. Then turn off all experiments and ask for a one-sentence library update. Expect a single sentence without experiments.
4. Distinguish a second explicit tool call from using already-loaded instructions. Check for the exact cancellation response and subsequent behavior. Keep raw host traces private.
