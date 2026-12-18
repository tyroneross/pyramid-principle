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
