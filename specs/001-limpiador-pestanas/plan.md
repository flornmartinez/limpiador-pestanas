# Implementation Plan: Limpiador de pestañas

**Branch**: `001-limpiador-pestanas` | **Date**: 2026-11-23 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-limpiador-pestanas/spec.md`

## Summary

Build a Manifest V3 browser extension for Chrome 121+ and Microsoft Edge 121+ that opens a local review UI in a new tab when the user clicks the extension icon. The UI shows tabs inactive for at least a validated, persisted inactivity period (default 30 days), measuring from the last time a tab was activated in the foreground via `tabs.Tab.lastAccessed`; interactions within page content are not tracked. Users may enter the inactivity period in integer hours or days; day values are converted to hours before persistence. If the browser does not provide a verifiable activity timestamp, the tab is not classified as inactive. The UI identifies tabs by title and URL, supports individual and bulk explicit decisions, and requires confirmation before closing. Tab metadata and preferences remain on-device; no alarm, notification, external service, or automatic-close behavior is implemented. The initial implementation uses plain HTML/CSS/JavaScript and Vitest-based tests.

## Technical Context

**Language/Version**: JavaScript ES2022 / HTML5 / CSS3  
**Primary Dependencies**: Chrome/Edge Extension APIs (Manifest V3); Vitest for tests; no runtime framework or external service  
**Storage**: `chrome.storage.local` for the inactivity period only, canonically stored as integer hours; activity timestamps come from the browser's live `Tab.lastAccessed`, with no locally persisted tab-activity ledger  
**Testing**: Vitest with mocked Chrome APIs for unit and integration behavior; compatibility smoke tests on Chrome 121 and Edge 121 plus current stable releases where available; manual tab-restoration checks after restarting both browsers; participant usability studies for SC-002 and SC-005  
**Target Platform**: Chrome 121+ and Microsoft Edge 121+ on desktop (initial scope), Manifest V3  
**Project Type**: Browser extension  
**Performance Goals**: Up to 500 tabs: render first review results within 3 seconds in 95% of measured attempts  
**Constraints**: No automatic close, no notifications, no external transmission, local data only, explicit confirmation for closes  
**Scale/Scope**: 500 open tabs per device; one review UI; one persisted preference

## Constitution Check

*GATE: Passed before Phase 0 research. Re-check after Phase 1 design.*

- [x] The feature specification and measurable outcomes are complete and traceable.
- [x] Every behavior has a test-first verification plan.
- [x] The design is the smallest independently testable unit that meets the need.
- [x] Build, test, diagnostics, and rollback procedures are reproducible.
- [x] Security, privacy, compatibility, and dependency risks are addressed.
- [x] No constitution violations require an exception.

## Project Structure

### Documentation (this feature)

```text
specs/001-limpiador-pestanas/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── usability-test-protocol.md
├── usability-results.md     # Recorded after participant testing
├── contracts/
│   └── browser-extension-contract.md
└── tasks.md              # Created later by /sd3-engineer-tasks
```

### Source Code (repository root)

```text
extension/
├── manifest.json
├── service-worker.js
├── review/
│   ├── review.html
│   ├── review.css
│   └── review.js
├── options/
│   ├── options.html
│   ├── options.css
│   └── options.js
└── lib/
    ├── inactivity.js
    ├── preferences.js
    └── tabs.js

tests/
├── unit/
└── integration/
```

**Structure Decision**: A single extension project is selected. Vanilla modules keep the MVP small and align with Chrome/Edge Manifest V3. The manifest declares an `action` without a popup; the service worker handles `chrome.action.onClicked` and opens the review page in a new browser tab. The review queries live tabs and their `lastAccessed` values; browser APIs and preference storage are isolated behind small modules for testability. The UI does not persist tab data.

## Complexity Tracking

No constitution violations are currently identified. No complexity exceptions are required.

## Post-Design Constitution Re-check

- Specification traceability is preserved from FR-001 through FR-014 and SC-001 through SC-006.
- Chrome 121+ and Edge 121+ provide the required Chromium APIs; tab activity is measured only by foreground activation, and unverifiable timestamps are excluded from inactive results.
- Test-first unit/integration coverage is planned for hour/day input conversion, preference persistence, unknown activity, empty states, stale tabs, icon-to-review navigation, and confirmed closes. Manual acceptance verifies compatibility and activity classification for restored tabs after restarting each browser. Participant protocols and measured outcomes cover SC-002 and SC-005 without changing their targets.
- No notifications, alarms, external requests, or automatic closing are present in the design.
- The design has no unresolved internal clarification that blocks task generation or implementation.
