# Save the argument during writing

The lead writing skill owns one sync per underlying argument. Use the host's shell in the **owning project's checkout**. Resolve `CLI` to the absolute path of `../../workspace/map-cli.mjs` relative to this skill's directory. The CLI requires Node 22+, Git and local write access. Never run from the plugin directory unless the plugin itself is the writing project.

1. Run `node "$CLI" list`. Reuse the selected map, the one already associated with the task, or a unique clear match by subject and question. Read candidates with `node "$CLI" read NAME`. Do not pick a map just because it is the only file. For a new subject use a stable lowercase topic slug such as `wiki-research`, independent of title, date and format. If ownership or identity is ambiguous, resolve it with the author before writing to disk.
2. Draft from the full argument. Separate changes in meaning from changes in presentation. Use the same IDs for the same claims across formats. Preserve qualifications and keep the source text private by default. Only store excerpts appropriate for this repository. Respect explicit no-save, read-only and confidential requests. Never commit or push as part of sync.
3. Before returning the writing, send a JSON patch through stdin with a quoted heredoc or an equivalent safe input channel. Use `new` only on creation. For an existing map use the exact revision returned by read. Only include changed fields and new or revised nodes. An empty object verifies an unchanged map. Do not drop details because a brief omits them, or replace the governing answer with a slide title. If a claim changes, explicitly recheck its quote or clear it. Read and reconcile on conflicts. Never force a stale write.
4. Check the returned path, status and revision. For each item in `review`, decide whether its conclusion still follows. Sync any necessary corrections with the new revision and recheck until consistent. Finish the requested deliverable in its requested format. Keep storage details out of audience-facing copy. If sync cannot run, report the specific limitation separately. Never imply that an unsaved map was saved.

## Example

The [wiki example](../arguments/wiki-research.json) uses the author's supplied wiki proposal, sections 1–7 and governing principle. Its quotes trace the proposal, without independently verifying its claims. A first draft could start with this subset.

```sh
node "$CLI" sync wiki-research new <<'JSON'
{"title":"Research wiki","question":"How can the wiki stay accurate?","answer":"Track evidence at the claim level and revisit affected summaries.","nodes":[{"id":"maintain","claim":"Track evidence for each claim."},{"id":"provenance","parent":"maintain","claim":"Record sources and verification dates."}]}
JSON
```

When a report adds detail, run `node "$CLI" read wiki-research` and use its revision as `REVISION`.

```sh
node "$CLI" sync wiki-research "$REVISION" <<'JSON'
{"nodes":[{"id":"independence","parent":"provenance","claim":"Count independent sources separately from repeated reports."}]}
JSON
```

A slide deck might show only the maintenance claim. Send `{}` with the latest revision if the reasoning stayed the same. A request to audit the deck without editing it is read-only.
