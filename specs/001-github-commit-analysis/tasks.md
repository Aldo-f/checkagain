---
description: "Task list for CheckAgain feature implementation"
---

# Tasks: GitHub Commit Analysis

**Input**: Design documents from `specs/001-github-commit-analysis/`

**Prerequisites**: plan.md (required), spec.md (required)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel
- **[Story]**: Which user story this task belongs to

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create project directory structure per implementation plan
- [ ] T002 Initialize Node.js/TypeScript project with npm
- [ ] T003 Add dependencies: express, octokit, axios, better-sqlite3, dotenv, vitest
- [ ] T004 [P] Configure TypeScript (tsconfig.json)
- [ ] T005 [P] Set up ESLint and Prettier
- [ ] T006 [P] Create Dockerfile (multi-arch ARM64)
- [ ] T007 [P] Create docker-compose.yml with FreeLLMAPI env vars

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story

- [ ] T008 Create env.ts — load and validate FREELLAPI_URL, FREELLAPI_API_KEY, FREELLM_MODEL, GITHUB_TOKEN, WEBHOOK_SECRET
- [ ] T009 Create storage/store.ts — SQLite schema and helpers for tracking analyzed commits
- [ ] T010 Create webhook/verify.ts — HMAC SHA256 signature verification for GitHub webhooks
- [ ] T011 [P] Create github/types.ts — TypeScript types for GitHub events
- [ ] T012 [P] Create github/client.ts — Octokit wrapper: fetch diff, create comment, create PR review
- [ ] T013 Create classification/severity.ts — Priority parsing from LLM output (P0–P3)
- [ ] T014 Create analysis/prompt.ts — Prompt templates for FreeLLMAPI calls

**Checkpoint**: Foundation ready — user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Commit Analysis on Push (Priority: P1) 🎯 MVP

**Goal**: Analyze every new push/commit and post results as GitHub comments

### Tests for User Story 1 ⚠️

- [ ] T015 [P] [US1] Unit test for webhook HMAC verification in tests/unit/webhook.test.ts
- [ ] T016 [P] [US1] Unit test for storage (track analyzed commits) in tests/unit/analysis.test.ts
- [ ] T017 [US1] Integration test for push webhook → comment flow in tests/integration/webhook-push.test.ts

### Implementation for User Story 1

- [ ] T018 [P] [US1] Create analysis/analyzer.ts — send diff to FreeLLMAPI, parse response
- [ ] T019 [US1] Create webhook/handler.ts — route push events, call analyzer, post results
- [ ] T020 [US1] Create server.ts — Express app, webhook endpoint, start server
- [ ] T021 [US1] Wire up push webhook flow: receive → verify → fetch diff → analyze → store → post comment

**Checkpoint**: At this point, pushes are analyzed and comments are posted independently

---

## Phase 4: User Story 2 - Issue Classification by Priority (Priority: P1)

**Goal**: Classify findings as P0 (critical) through P3 (low)

### Tests for User Story 2 ⚠️

- [ ] T022 [P] [US2] Unit test for priority classification parsing in tests/unit/classification.test.ts
- [ ] T023 [US2] Integration test verifying P0 security issues get flagged correctly

### Implementation for User Story 2

- [ ] T024 [US2] Enhance analysis/analyzer.ts to parse structured priority from LLM response
- [ ] T025 [US2] Enhance prompt.ts with severity guidelines for the LLM
- [ ] T026 [US2] Format comments with priority badges/labels in the output

**Checkpoint**: Issues are correctly classified by severity

---

## Phase 5: User Story 3 - PR Review with Suggestions (Priority: P2)

**Goal**: Post inline PR review comments with code suggestions

### Tests for User Story 3 ⚠️

- [ ] T027 [P] [US3] Unit test for PR review comment format in tests/unit/github.test.ts
- [ ] T028 [US3] Integration test for PR webhook → review flow

### Implementation for User Story 3

- [ ] T029 [US3] Extend webhook/handler.ts to handle pull_request events
- [ ] T030 [US3] Implement PR review diff fetching (base vs head comparison)
- [ ] T031 [US3] Post PR review with inline suggestions using Octokit
- [ ] T032 [US3] Handle PR update (new commits on existing PR) — re-analyze

**Checkpoint**: PR reviews work with inline suggestions

---

## Phase 6: User Story 4 - Documentation Sync Suggestions (Priority: P3)

**Goal**: Flag when code changes make documentation outdated

### Tests for User Story 4 ⚠️

- [ ] T033 [P] [US4] Unit test for doc-change detection logic in tests/unit/analysis.test.ts

### Implementation for User Story 4

- [ ] T034 [US4] Add documentation change detection prompt to analysis/prompt.ts
- [ ] T035 [US4] Flag doc-related findings as P3 suggestions
- [ ] T036 [US4] Reference specific doc files in suggestions (README.md, JSDoc, etc.)

**Checkpoint**: Documentation drift is flagged

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T037 [P] Add rate limiting and error handling middleware to server.ts
- [ ] T038 [P] Add logging (structured, configurable level)
- [ ] T039 Implement retry logic with exponential backoff for FreeLLMAPI calls
- [ ] T040 [P] Add health check endpoint (/health)
- [ ] T041 [P] Add Prometheus metrics (webhooks received, analyzed, failed)
- [ ] T042 Update AGENTS.md with project conventions
- [ ] T043 Run full test suite and fix any issues

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup — BLOCKS all user stories
- **US1 + US2 (Phase 3+4)**: Depend on Foundational — can run in parallel
- **US3 (Phase 5)**: Depends on Foundational + US1 (shares analyzer logic)
- **US4 (Phase 6)**: Depends on Foundational + US1
- **Polish (Phase 7)**: Depends on all desired user stories being complete

### MVP First (US1 + US2)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete US1 and US2 in parallel → MVP with prioritized commit analysis
4. Deploy/demo MVP
5. Add US3 (PR reviews) incrementally
6. Add US4 (docs sync) incrementally
