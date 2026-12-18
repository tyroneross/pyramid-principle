# Experimental diagnostics

## Choose the diagnostic

| Use | When it helps | What to do |
|---|---|---|
| Grouping | A peer set may overlap, omit items or mix classification criteria | Define the whole, unit and criterion. Check missing, duplicate and multi-label items directly. Compare count distributions for concentration or membership rows for ambiguous assignments. Inspect the most disputed items. |
| Big Idea | Plausible conclusions compete for attention | Compare each with the audience question, contrary evidence and stakes. If independent reviewers ranked one first, use their first-choice counts to describe disagreement. An evenly split vote cannot establish validity. |
| Preferences | Several wording choices remain plausible | Hold the scenario and evidence fixed. Vary one feature and ask which version fits, allowing neither. Where a justified model exists, prioritize a useful question with higher expected information gain. Otherwise describe what the comparison tests without scoring it. Keep choices distinct from inferred reasons. |
| Skill selection | The same request reaches different skills in repeated trials | Count observed primary choices on identical prompts under comparable conditions. Record no selection separately as a category. Compare to accepted choices for accuracy. Report disagreement and errors separately. Never reroute, launch extra trials or call another model just because this is on. |

Use the user's terminology for these options. Honor narrower scopes such as grouping only for presentation slides or qualitative checks only. A request for calculation alone enables only that calculation for the current task.

## Calculate only when the data supports it

Use the bundled Node script from this skill's directory. Pass JSON on standard input. No dependencies or stored settings. If execution is unavailable, explain the limit and keep the assessment qualitative. All examples below are illustrative.

~~~sh
echo '{"counts":[8,2]}' | node scripts/entropy.mjs
echo '{"memberships":[[0.95,0.05],[0.5,0.5]]}' | node scripts/entropy.mjs
echo '{"joint":[[4,1],[1,4]]}' | node scripts/entropy.mjs
~~~

- Counts represent one assignment per item. Shannon entropy in bits measures dispersion across categories. Compare normalized scores only when definitions and populations are comparable.
- Memberships represent one item per row, with the same ordered categories and a row sum of one. Use documented membership estimates or independent vote fractions. Normalized partition entropy averages item uncertainty relative to the maximum. Zero can still mean unanimous error. Never force independent multi-label judgments to sum to one.
- Joint weights represent possible answers in rows and competing hypotheses in columns. Each cell is the joint weight of that answer and hypothesis. Use representative data or an explicit predictive model for the same population and prior across questions. The result is prior entropy minus expected remaining entropy in bits. Historical association alone cannot guarantee future learning. A single person's three picks cannot establish these weights.

Identify the input source, denominator, missing items and decision affected. Never invent probabilities, use arbitrary cutoffs or treat high entropy as a flaw. Report the most useful finding and the check it suggests. If a distinction changes no decision, leave the structure alone.
