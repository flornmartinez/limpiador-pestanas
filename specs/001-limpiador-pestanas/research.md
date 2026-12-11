# Research

## Browser platform

- **Decision**: Use Manifest V3 and shared Chromium extension APIs with initial minimums of Chrome 121+ and Microsoft Edge 121+.
- **Rationale**: `tabs.Tab.lastAccessed` is documented from Chrome 121; Edge 121 is based on Chromium 121 and supports the required `tabs` and MV3 `action` APIs. The `action` API is available from Chrome 88, so `lastAccessed` sets the effective minimum. Verify both products at the 121 minimum and on current stable releases in compatibility smoke tests.
- **Alternatives considered**: Manifest V2 (deprecated for new extensions) and a web application (would not have tab management permissions).

## Tab inactivity and metadata

- **Decision**: Use `tabs.query({})` and `tabs.Tab.lastAccessed` as the timestamp of the last foreground activation. Do not track clicks or interactions within page content. Refresh live browser state when the review opens and when activation, removal, or configuration changes occur.
- **Rationale**: The browser-maintained timestamp directly represents tab activation and is available without content scripts. It avoids a locally persisted per-tab ledger whose tab IDs cannot be relied on across browser restarts.
- **Unknown activity**: If `lastAccessed` is missing, invalid, or cannot be verified after session restoration, do not classify that tab as inactive; show an understandable unavailable state.
- **Restoration validation**: Manually restart Chrome and Edge with session restore enabled, then verify classification for restored tabs whose timestamps are available and verify unknown timestamps are never treated as inactive. The API reference does not guarantee persistence of `lastAccessed` across restarts, so this behavior must be tested on supported versions.
- **Alternatives considered**: A `chrome.storage.local` activity ledger keyed by tab ID cannot reliably match restored tabs because tab IDs are unique only within a browser session; matching by URL/title is ambiguous. `chrome.sessions` concerns recently closed sessions and does not provide a reliable activity ledger for all live restored tabs. Content scripts are unnecessary and over-privileged.

## Permissions

- **Decision**: Declare `"tabs"` and `"storage"` only. Add no host, alarm, notification, scripting, or external fetch permissions.
- **Rationale**: The `tabs` permission enables title and URL access; `storage` enables local preference persistence. This is the minimum permission set for the scoped behavior.
- **Alternatives considered**: Host permissions (not needed) and `<all_urls>` access (unnecessary).

## Storage

- **Decision**: Persist `{ inactivityHours: number }` in `chrome.storage.local`, defaulting to 720 hours (30 days). This is the canonical internal unit.
- **Rationale**: Local storage survives sessions and does not transmit data.
- **Alternatives considered**: `sync` storage (device/account synchronization outside scope) and localStorage (less appropriate for service workers).

## Period input and conversion

- **Decision**: Let the user select hours or days and enter a whole-number value. Accept 1–8760 hours or 1–365 days; convert days to hours by multiplying by 24 before validating and persisting `inactivityHours`.
- **Rationale**: The UI supports both requested units while keeping a single canonical integer representation and the existing 1-hour to 365-day range.
- **Validation**: Reject empty, non-numeric, fractional, or out-of-range values without replacing the last valid stored preference. A day-unit value of `d` is stored as `d × 24` hours.

## UI and closing behavior

- **Decision**: Use an extension review page and options page. Clicking the extension action opens the review page in a new tab through the MV3 service worker. Close actions call `tabs.remove(tabIds)` only after confirmation showing the selected count.
- **Rationale**: This separates review actions from automatic behavior and makes confirmation auditable.
- **Alternatives considered**: Popup-only UI (space constrained for 500 tabs) and immediate close (violates control requirements). The manifest action must not define a popup if its click is handled by `action.onClicked`.

## Validation and testing

- **Decision**: Use JavaScript modules for pure inactivity, unit conversion, validation, and selection logic, plus Vitest mocks for Chrome APIs. Add browser smoke tests on Chrome 121 and Edge 121, plus current stable releases, including toolbar-icon navigation and restart/session-restore activity behavior. Define and run participant protocols for SC-002 and SC-005.
- **Rationale**: Small modules make requirement behavior independently testable without a runtime framework.
- **Alternatives considered**: No automated tests (violates the constitution) and browser automation as the only test layer (heavier).
