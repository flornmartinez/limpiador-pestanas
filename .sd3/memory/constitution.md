<!--
Sync Impact Report:
- Version change: template (unversioned) -> 1.0.0
- Modified principles: none (initial concrete constitution)
- Added sections: Core Principles; Additional Constraints; Development Workflow
- Removed sections: none
- Templates requiring updates:
  ✅ .sd3/templates/plan-template.md
  ✅ .sd3/templates/spec-template.md
  ✅ .sd3/templates/tasks-template.md
  ✅ .github/copilot-instructions.md
- Follow-up TODOs: none
-->
# limpiador-pestanas Constitution

## Core Principles

### I. Specification-Driven Delivery (NON-NEGOTIABLE)
Every feature MUST begin from a written specification that states its user value, scope,
independent test scenarios, functional requirements, and measurable success criteria.
Implementation MUST follow the approved plan and trace work back to those requirements.
This prevents implementation effort from drifting away from an observable outcome.

### II. Test-First Verification (NON-NEGOTIABLE)
For every behavior change, tests MUST be written before the implementation and MUST fail
for the missing behavior. The implementation proceeds through a red-green-refactor cycle,
and the resulting test suite MUST pass before work is considered complete. Tests MAY remain
optional only when the feature specification explicitly marks them as not requested.

### III. Small, Independent, Maintainable Units
Features MUST be decomposed into independently understandable and testable units with clear
interfaces and minimal coupling. Shared abstractions MUST solve a demonstrated need; speculative
generalization, unnecessary dependencies, and complexity without a stated benefit are prohibited.
The simplest implementation that satisfies the specification is preferred.

### IV. Reproducible Quality and Observability
Every change MUST be reproducible through documented commands and MUST include appropriate
automated verification. Failures MUST expose actionable diagnostics, and operational behavior
MUST use structured, appropriately sensitive logging. Builds and test procedures MUST be
deterministic in the supported environment.

### V. Security and Data Minimization
The project MUST avoid storing or transmitting secrets, credentials, or unnecessary personal data.
Validated inputs, least-privilege access, and secure defaults are mandatory. Any external or
persisted data interface MUST define its expected format and failure behavior, and dependencies
MUST be reviewed for known security or maintenance risks before adoption.

## Additional Constraints

- Generated and source artifacts MUST use the repository's existing integration conventions.
- A change MUST NOT introduce an undocumented runtime dependency or platform requirement.
- Public interfaces and configuration MUST remain backward compatible unless the specification
  identifies and plans a breaking change.
- Breaking changes MUST include migration guidance and an explicit compatibility decision.
- Security-sensitive and privacy-sensitive behavior MUST be covered by a test or documented
  verification command.

## Development Workflow

- Work SHALL follow the sequence: specification, constitution check, implementation plan,
  dependency-ordered tasks, implementation, and verification.
- Each implementation plan MUST record any justified constitution exceptions in Complexity
  Tracking and identify the simpler alternative that was rejected.
- Pull requests and reviews MUST verify the specification, tests, code quality, security,
  compatibility, and documentation affected by the change.
- Validation MUST be run before completion, and unresolved failures MUST be reported rather than
  omitted.
- The project memory under `.sd3/memory/` MUST be kept synchronized with templates and runtime
  guidance when governance or principles change.

## Governance

This constitution supersedes conflicting local practices and templates. Amendments require an
updated Sync Impact Report, a clear rationale for the semantic version change, and synchronization
of dependent templates and guidance. Any amendment MUST preserve traceability of removed, renamed,
or added principles.

Constitution compliance SHALL be reviewed at specification approval, plan approval, task
generation, implementation, and final review. The Constitution Check is a blocking gate; findings
must be resolved or justified in Complexity Tracking before implementation proceeds.

Versioning uses Semantic Versioning:
- MAJOR: removal or incompatible redefinition of a principle or governance rule.
- MINOR: addition of a principle or section, or materially expanded guidance.
- PATCH: clarification, wording correction, or non-semantic refinement.

**Version**: 1.0.0 | **Ratified**: 2026-11-23 | **Last Amended**: 2026-11-23
