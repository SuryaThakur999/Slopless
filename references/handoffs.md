# Handoffs between roles

Every role passes one JSON object to the next so nothing depends on a chat transcript.

```json
{
  "target": "path or URL",
  "original": "path to the untouched copy, set by the Director",
  "reference": "user reference (screenshot, post, style) or null",
  "mode": "full | polish | none",
  "direction": { "product": "", "character": "", "world": "", "moments": [""], "signature": "" },
  "audit": [ { "rule": "UI01", "where": "file:line", "found": "", "fix": "" } ],
  "suggestions": [ "mode none or polish: refinements with exact values, not applied" ],
  "needs_user": [ "claims or facts that must be confirmed" ],
  "changes": [ { "pass": "spacing", "summary": "", "files": [""], "edited_by": "agent or session id" } ],
  "check": {
    "checked_by": "agent or session id, must differ from every edited_by",
    "round": 1,
    "scanner_score_before": 0,
    "scanner_score_after": 0,
    "rubric": { "squint": 0, "hierarchy": 0, "rhythm": 0, "contrast": 0, "restraint": 0, "signature": 0, "total": 0 },
    "frames": ["1280.png", "390.png"],
    "result": "pass | fail",
    "open": [ { "item": "", "where": "" } ]
  }
}
```

`rule` and `fix` copy the scanner's JSON fields of the same names. `where` is the file plus the line. For a finding from review with no scanner rule, use `UI-M` or `CP-M` as the rule and say what it is in `found`.

Rules:
- The Director writes `original`, `reference`, `mode`, `direction` and, in mode none, `suggestions`.
- The auditors add to `audit` and `needs_user`.
- In detect-only requests the run ends after the audit. There is no Fixer or Checker.
- The Fixer writes `changes` and never edits `original`.
- Only the Checker writes `check`. It refuses to run if `checked_by` would equal any `edited_by`, and it never edits `target`.
- Each round is a fresh Checker context. Stop after two rounds.
- The scanner result and the rubric total are reported separately. A zero scan does not imply a good page.
