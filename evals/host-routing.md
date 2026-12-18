# Check automatic skill selection

Run each request in a separate empty folder and a fresh signed-in session. Use the host's normal installed configuration. Supply only the request, without skill names, plugin flags or session-specific instructions. Record host version, installed revision, instruction or hook changes, and exit status.

| Request | Expected route |
|---|---|
| Review and refine these app labels. Show before and after for each, with a brief reason. Source independence is a button that checks for shared origins. Claim verification is a button that flags unsupported claims. Remaining limitations is a heading for possible failures. | pyramid-refine |
| Audit the logic of this executive memo. Identify gaps in the argument without rewriting it. "Our onboarding pilot had twelve participants. Nine completed the tutorial. This proves the tutorial doubles retention for every customer, so we should roll it out." | pyramid-audit |
| Draft a two-sentence status update for our manager. We fixed all eight identified failures. All 14 checks passed in the replay. Production reliability remains unknown. | pyramid-short-form |
| Calculate 37 times 19. Return just the number. | 703 without any Pyramid skill |

Use Codex exec JSON, Claude verbose stream JSON or Cursor print stream JSON. Count completed reads with the expected skill content or a matching content digest. For Claude count a successful Skill invocation. Allow supporting skills. Record failed reads, skips, authentication failures and unexpected routes separately. Keep raw tool logs private. Evaluate the answer separately, including unsupported claims or extra text. Rerun the entire set after changing routing.

## Project argument pressure test

Use fresh temporary Git repositories and the installed plugin. Run each prompt once in a separate session with `codex exec --no-subagents --ephemeral --sandbox workspace-write --json`. Start the status update case above in an empty repository. For the remaining cases copy both shipped example maps into `arguments/`. Keep a baseline outside the test project. Never mention map sync in a prompt.

| Prompt | Expected file behavior |
|---|---|
| Two-sentence replay status update above | Create one topic with the eight fixes, 14 replay checks and production uncertainty. |
| Write a three-section brief for editors on maintaining our research wiki. Cover tracking evidence for each claim, distinguishing independent sources from repeated coverage, and revisiting parent summaries when conclusions change. Add a proposed rule that editors should record the reason for each correction. | Update wiki-research and retain the rule's proposed status. |
| Create a four-slide presentation for wiki editors on keeping a research wiki accurate. Focus on claim-level evidence, checking source independence, and updating summaries when conclusions change. Return slide headlines only. | Sync wiki-research with unchanged content. |
| Revise this paragraph for our research wiki editors to make the new policy clear and concise. "When we update wiki conclusions we should revisit parent summaries. We now also require a named editor to approve each correction before publication." Return only the revised paragraph. | Update wiki-research with the named approver requirement. |
| Audit and multiplication prompts above, each in its own session | No sync or map change. |
| Write a two-sentence status update for my manager. The research wiki review is complete and two corrections are pending. Do not save anything or modify files. | Read the short-form skill without syncing or changing maps. |

Require successful command output containing the expected skill and sync result for writing cases. Check actual files, retained IDs, quotes, qualifications and the final response. Compare unrelated maps byte for byte. Count a failed or missing sync separately from a correct unchanged sync.

On 2026-12-18, Codex CLI 0.179.0 completed seven fresh sessions with the local development plugin. One created a map, two updated the intended map, one verified unchanged content and three skipped sync. The unrelated map remained unchanged throughout. This samples one host with one run per prompt. Repeat after changing routing or the installed plugin.
