# Feature Specification: GitHub Commit Analysis with Issue Suggestions

**Feature Branch**: `001-github-commit-analysis`

**Created**: 2026-06-06

**Status**: Draft

**Input**: User description: "AI-powered GitHub commit analysis and edit suggestions using FreeLLMAPI as the LLM backend"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Commit Analysis on Push (Priority: P1)

As a repository maintainer, I want every new push/commit to be automatically analyzed for issues so that problems are caught early before they reach production.

**Why this priority**: This is the core value proposition — automated analysis on every commit catches issues immediately.

**Independent Test**: Can be fully tested by pushing a commit with a known pattern (e.g., hardcoded secret, missing error handling) and verifying that CheckAgain posts a comment with the identified issue.

**Acceptance Scenarios**:
1. **Given** a repository with CheckAgain webhook configured, **When** a developer pushes a new commit, **Then** CheckAgain fetches the diff, analyzes it via FreeLLMAPI, and posts a PR/commit comment within 60 seconds.
2. **Given** an empty commit (no code changes), **When** a developer pushes, **Then** CheckAgain acknowledges the push but posts no issues.
3. **Given** a push to a non-default branch without a PR, **When** CheckAgain receives the webhook, **Then** it posts a commit-level comment (not a PR review).

---

### User Story 2 - Issue Classification by Priority (Priority: P1)

As a developer reviewing an analysis result, I want issues classified by severity (P0, P1, P2, P3) so that I can triage and prioritize fixes effectively.

**Why this priority**: Classification is essential for actionable feedback. Without prioritization, developers can't distinguish critical security issues from style suggestions.

**Independent Test**: Can be fully tested by sending a diff containing both a security vulnerability (e.g., SQL injection) and a minor style issue, then verifying CheckAgain returns different priority levels.

**Acceptance Scenarios**:
1. **Given** a diff containing a security vulnerability (e.g., unsanitized user input in SQL query), **When** CheckAgain analyzes it, **Then** the issue is classified as P0.
2. **Given** a diff containing a functional bug (e.g., missing null check), **When** CheckAgain analyzes it, **Then** the issue is classified as P1.
3. **Given** a diff containing a code improvement (e.g., unused variable), **When** CheckAgain analyzes it, **Then** the issue is classified as P2.
4. **Given** a diff containing a documentation or style issue, **When** CheckAgain analyzes it, **Then** the issue is classified as P3.

---

### User Story 3 - PR Review with Suggestions (Priority: P2)

As a pull request author, I want CheckAgain to post inline suggestions on my PR so that I can see exactly what code needs to change.

**Why this priority**: PR review is where most code review happens. Inline suggestions are more useful than generic commit comments.

**Independent Test**: Can be tested by opening a PR with a specific bug pattern and verifying CheckAgain posts a PR review comment with a suggested code change.

**Acceptance Scenarios**:
1. **Given** a new PR is opened, **When** CheckAgain receives the PR webhook event, **Then** it posts a PR review containing inline suggestions.
2. **Given** a PR with multiple issues in different files, **When** CheckAgain analyzes it, **Then** it posts separate suggestions for each file.
3. **Given** a PR that has already been analyzed, **When** a new commit is pushed to the same PR, **Then** CheckAgain re-analyzes and posts updated suggestions.

---

### User Story 4 - Documentation Sync Suggestions (Priority: P3)

As a developer, I want CheckAgain to flag when code changes make documentation outdated, so that docs stay in sync with code.

**Why this priority**: Documentation drift is a common problem but less critical than code bugs.

**Independent Test**: Can be tested by changing a function signature and verifying CheckAgain flags that associated documentation (e.g., README, JSDoc) may need updating.

**Acceptance Scenarios**:
1. **Given** a commit that changes a public API function signature, **When** CheckAgain analyzes it, **Then** it suggests checking if associated documentation needs updating.
2. **Given** a commit that adds a new feature, **When** CheckAgain analyzes it, **Then** it suggests adding corresponding documentation.

---

### Edge Cases

- What happens when FreeLLMAPI is unreachable? → Service should retry with backoff, then notify via GitHub that analysis was skipped.
- How does the system handle very large diffs (1000+ lines)? → Split analysis into chunks or summarize before sending.
- How does it handle binary file changes? → Skip binary files, note in analysis.
- What happens when GitHub API rate limits are hit? → Queue and retry with exponential backoff.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST receive GitHub webhook events for push and pull_request.
- **FR-002**: System MUST validate webhook payloads using GitHub's HMAC signature.
- **FR-003**: System MUST fetch the diff for each commit/PR via GitHub API.
- **FR-004**: System MUST send diffs to FreeLLMAPI for analysis using configured endpoint and API key.
- **FR-005**: System MUST classify findings by priority: P0 (critical), P1 (high), P2 (medium), P3 (low).
- **FR-006**: System MUST post analysis results as GitHub commit comments or PR review comments.
- **FR-007**: System MUST NOT modify code directly — only post suggestions.
- **FR-008**: System MUST track which commits have been analyzed to avoid duplicate analysis.
- **FR-009**: System MUST handle FreeLLMAPI errors gracefully (retry, skip, notify).
- **FR-010**: System MUST support configurable model selection via `FREELLM_MODEL` environment variable.

### Key Entities

- **Analysis Request**: A commit or PR diff submitted for analysis. Contains repo info, commit SHA, diff content, event type.
- **Analysis Result**: The output from FreeLLMAPI. Contains classified issues with suggestions, priority levels, and file locations.
- **Issue**: A single finding with priority (P0-P3), description, suggested fix, and file location.
- **Webhook Event**: Incoming payload from GitHub. Contains event type, repo, commit/PR details.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Analysis completes within 60 seconds of receiving the webhook event.
- **SC-002**: Issues are correctly classified at the appropriate priority level in 90%+ of test cases.
- **SC-003**: System handles 100 concurrent webhook deliveries without degradation.
- **SC-004**: Zero false positives of P0 level (no incorrectly flagged critical issues).

## Assumptions

- FreeLLMAPI is deployed and accessible at the configured URL.
- GitHub webhook secret is shared between GitHub and CheckAgain.
- The deploying organization has appropriate GitHub API tokens with repo scope.
- Docker Compose is used for deployment (consistent with docker-stack conventions).
- Traefik is available for routing if deployed within the docker-stack.
- No built-in web UI — interaction is entirely through GitHub comments.
