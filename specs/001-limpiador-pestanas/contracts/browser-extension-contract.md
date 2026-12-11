# Browser Extension Contract

## Tab API

Inputs:

- `chrome.tabs.query({})`
- Live `Tab.id`, `Tab.title`, `Tab.url`, and `Tab.lastAccessed`
- `chrome.tabs.onActivated` and `chrome.tabs.onRemoved` events

Outputs:

- A review list containing only tabs whose verifiable elapsed time since last foreground activation meets the persisted threshold.
- Explicit unavailable labels rather than fabricated title or URL values.

Failure behavior:

- If a tab disappears, omit it and refresh the review.
- If metadata is unavailable, show a clear unavailable state.
- If `lastAccessed` is missing, invalid, or unverifiable, do not classify the tab as inactive; explain that its activity could not be verified.
- Do not track clicks or interactions within page content.
- After browser restart/session restoration, query live tabs and use their returned `lastAccessed` values. If a value cannot be verified, treat activity as unknown; do not match a stored timestamp by tab ID, URL, title, or index.

## Browser and review entry point

- Minimum supported versions: Chrome 121+ and Microsoft Edge 121+.
- The MV3 manifest declares an `action` without `default_popup`.
- `chrome.action.onClicked` opens `chrome.runtime.getURL("review/review.html")` in a new browser tab.
- Verify toolbar-icon navigation and tab activity behavior in both browsers at the minimum supported major version or later.
- Manual acceptance restarts each browser with session restoration enabled and verifies restored-tab classification. A restored tab with a verifiable `lastAccessed` uses that timestamp; a tab without one is not classified as inactive.

## Storage API

The options UI accepts an integer value in the selected unit:

- Hours: 1–8760; use the value directly as `inactivityHours`.
- Days: 1–365; convert to hours by multiplying by 24 before validation and storage.
- Persist only the canonical `inactivityHours` value; the input unit is not stored separately.

Read:

```text
chrome.storage.local.get("inactivityHours")
```

Write:

```text
chrome.storage.local.set({ inactivityHours: <1..8760> })
```

Failure behavior:

- Validation failure does not write storage.
- Reject fractional values and values outside the selected unit's range; a failed conversion or validation preserves the last valid preference.
- Write failure retains the last valid value; report an actionable error.
- Missing storage value returns the 720-hour default.

## Close API

Request:

```text
chrome.tabs.remove([tabIdA, tabIdB])
```

Preconditions:

- At least one exact live tab ID is selected.
- The UI shows the affected count.
- The user confirms the action.

The extension must not call this API due solely to threshold, review opening, review refresh, or configuration changes.

## Explicitly excluded behavior

- `chrome.alarms`
- `chrome.notifications`
- `chrome.tabs.remove` without confirmation
- External fetch or persistence
- Account synchronization
- Tracking clicks or interactions inside page content
- Persisting a per-tab activity ledger
