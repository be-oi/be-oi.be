# Published step results

Drop one JSON file here per step that has results, named after the step id
(e.g. `step-initial.json` for the Brain Teaser Round). Its existence is what
makes the "Results & stats" button appear; no code change needed.

- Only the anonymised aggregate file is committed. **Never commit the raw
  contest-platform export.**
- A participant is anyone who submitted at least one answer.
- `scoreCounts` maps a score (decimals allowed) to the number of participants
  with that score; participant counts are derived from it.
- `labSlug` (optional) is the beOI Lab path after `/{locale}/a/`.
- The build fails with a message naming the file if it is malformed (unknown
  category, task ids not matching, missing task-name translation, score above
  the maximum...).

```json
{
  "contest": "brain-teaser-2027",
  "publishedOn": "2026-12-15",
  "maxScore": 100,
  "languages": { "fr": 0, "nl": 0, "de": 0, "en": 0 },
  "tasks": [
    { "id": "t1", "maxScore": 10, "labSlug": "optional",
      "name": { "fr": "…", "nl": "…", "de": "…", "en": "…" } }
  ],
  "categories": {
    "primary": { "scoreCounts": { "87.5": 3, "72": 18 }, "taskAverages": { "t1": 7.4 } },
    "cadet":   { "scoreCounts": {}, "taskAverages": {} },
    "junior":  { "scoreCounts": {}, "taskAverages": {} },
    "senior":  { "scoreCounts": {}, "taskAverages": {} }
  }
}
```
