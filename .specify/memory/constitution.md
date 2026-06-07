# CheckAgain Constitution

## Core Principles

### I. GitHub-First
Every feature starts with GitHub integration as the primary interface. The service analyzes commits and pull requests, and communicates results back via GitHub comments and reviews. No direct code modification — only suggestions.

### II. BYOK via FreeLLMAPI
The service uses FreeLLMAPI as its LLM backend. Users bring their own API key and endpoint URL. No hardcoded provider credentials. Configuration via environment variables: `FREELLAPI_URL` and `FREELLAPI_API_KEY`.

### III. Suggestion-Only (NON-NEGOTIABLE)
CheckAgain must **never** modify code directly. It analyzes, classifies issues (P0, P1, P2, etc.), and posts suggestions as GitHub PR/commit comments. All changes require human review and approval.

### IV. Prioritized Issue Classification
Every finding must be classified by severity: P0 (critical/security), P1 (high/bug), P2 (medium/improvement), P3 (low/style/docs). This enables teams to triage effectively.

### V. Documentation Sync
The service should help keep documentation in sync with code by flagging outdated docs and suggesting updates — without modifying files directly.

## Technical Constraints

1. **Language & Runtime**: TypeScript/Node.js preferred (consistent with docker-stack ecosystem). Docker Compose deployment.
2. **LLM Backend**: FreeLLMAPI via OpenAI-compatible API (configured URL + API key). Model selection configurable via `FREELLM_MODEL`.
3. **GitHub Integration**: GitHub webhooks for push/PR events. GitHub API for posting comments/suggestions.
4. **Storage**: Lightweight — SQLite or file-based for tracking analyzed commits and results. No heavy database dependency.
5. **Testing**: TDD required. Tests before implementation.

## Development Workflow

1. Feature specifications are created as markdown in `specs/` (SDD approach)
2. Constitution amendments require documentation and approval
3. All PRs must verify constitution compliance
4. Complexity must be justified — start simple, YAGNI

## Governance

This constitution supersedes all other practices. Amendments require documentation, approval, and migration plan. All PRs/reviews must verify compliance. Use `AGENTS.md` for runtime development guidance.

**Version**: 1.0.0 | **Ratified**: 2026-06-06 | **Last Amended**: 2026-06-06
