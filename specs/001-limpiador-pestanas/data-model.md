# Data Model

## OpenTab

In-memory representation of a live browser tab.

- `id`: browser tab identifier; required
- `title`: optional display title
- `url`: optional full URL
- `lastAccessedMs`: optional epoch milliseconds from `tabs.Tab.lastAccessed`, representing the last time the tab became active in its window
- `isActive`: optional active-state flag

Validation and behavior:

- Inactivity is measured from the last foreground activation; interactions within page content are not tracked.
- A tab is inactive only when `lastAccessedMs` is verifiable and `now - lastAccessedMs >= inactivityPeriodMs`.
- Missing, invalid, or otherwise unverifiable `lastAccessedMs` means activity is unknown; such a tab is not marked inactive and the UI explains that it could not be verified.
- On opening the review, query live browser tabs and use the browser-provided timestamp, including after session restoration. Do not infer activity from a persisted tab ID, URL, title, or index.
- Tab activity timestamps are not persisted by the extension; only the inactivity preference is stored locally. If the browser does not restore a verifiable timestamp, preserve the unknown state rather than guessing.
- Before closing, re-query the exact tab ID and remove it only if still present.
- Never invent title or URL values.

## InactivityPreference

- `inactivityHours`: canonical stored duration as a whole number of hours from 1 to 8760
- Default: 720 hours

Storage shape:

```json
{
  "inactivityHours": 720
}
```

Validation:

- The options UI accepts a whole-number value plus a selected unit: hours (1–8760) or days (1–365).
- Convert a day value to hours by multiplying by 24 before passing it to the preference model or storage.
- Persist only `inactivityHours`; do not persist a separate input-unit field.
- Reject empty, non-numeric, fractional, below-1, or above-range input values.
- After conversion, the stored `inactivityHours` must remain a whole number from 1 to 8760.
- Retain the last valid stored value on validation or storage failure.
- Apply 720 only when no preference has been saved.

## ReviewDecision

Transient UI state, not persisted.

- `tabId`: exact live tab identifier
- `kind`: `keep` or `close`
- `confirmed`: required true for `close`

Behavior:

- `keep` removes the tab from the current decision queue without closing.
- `close` is allowed only for selected live tabs after confirmation.
- Activity changes or external closure invalidate stale selections.
