# One argument, two ways to tell it

**Recommendation.** Add an optional export from Pyramid’s presentation view to Spectra’s Storyline Workbench. Keep Groundwork responsible for reviewing alternative story directions when there is a real choice. Keep the writing workflow usable on its own.

## What the audience needs

A decision deck leads with the recommendation. A product video can show a problem, demonstrate a capability and end with the action the viewer can take. Preserve the underlying claims and let the order, pacing and proof change with the medium.

The RossLabs AI Easy Terminal campaign illustrates the difference. Its creative brief asked whether developers could see the product working. Beat 5 demonstrated one instruction sent to a team. The claim ledger supported manual grouping and sending. It excluded automatic delegation and claims of faster development.

| Use | Example |
|---|---|
| Slide takeaway | An operator can send one instruction to a selected team. |
| Video message | “Send one instruction to the team.” |
| What viewers see | The operator selects the team, writes one instruction and sends it from the shared composer. |
| Time in the original campaign | 00:11.5–00:20 |
| Review question | Does the footage show the operator acting, or could a viewer infer automatic delegation? |

The slide and review question are illustrative. The quoted message and timing come from the campaign.

## Proposed first version

1. In Pyramid, review the headline sequence and evidence. Select the cards that belong in the story. Keep the audience question and desired action visible.
2. Give each selected card a key message, narrative role, purpose and description of visible proof. Set timing only when known. Flag missing evidence or a gap between the headline and demonstration. A claim that requires two demonstrations can become two beats with distinct IDs and the same source card ID.
3. Offer a download of a new version-1 Spectra narrative. Never silently overwrite a campaign. Carry card IDs and source references, with a separate mapping for split beats. Keep private source text out of exports by default.
4. In Spectra, adjust the order, timing, narration and shot descriptions. Recheck timing whenever the order changes. The authoring file is `narrative.json`. Producing a video requires a separate production plan and executable story.
5. If the direction is open, use Groundwork to compare a problem-led opening with a demonstration-led opening against the same audience, promise and evidence. Record the choice and rationale. Skip this step when the direction is settled.

For a short video, start with one demonstrable benefit. Keep the evidence visible long enough to inspect. Introduce the next claim after the viewer sees what supported the previous one. For slides, keep related bullets together and give each new claim its own headline.

## Compatibility check and limits

The existing ten-beat campaign passed Spectra’s narrative validator. A temporary check projected IDs and messages into Pyramid cards and joined them back to the original beat metadata by ID. The original document matched exactly and reversing the cards preserved the associated beat metadata. Reordered timestamps would still need editorial review.

This is a design proposal. The check did not infer visual proof, generate footage, change a campaign or implement an export button. Spectra currently accepts up to 50 beats and requires unique IDs and nonempty messages. Keep roles and time separate from Pyramid’s reason links. A source claim and its visual demonstration have different jobs.

## Local references

- RossLabs site repository, `.spectra/campaigns/easy-terminal-proof-led/` — creative brief, narrative and claim ledger.
- Spectra at `7510f76`, `src/storyline/workbench.ts` and `docs/storyline-packaging-options.md` — narrative contract and ownership.
- Groundwork at `0f7dad9`, `references/design-library/dashboard-writing-capability-inventory.md` and `references/router.md` — writing responsibilities and decision review.
