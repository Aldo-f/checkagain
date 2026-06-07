# Implementation Plan: GitHub Commit Analysis

**Branch**: `001-github-commit-analysis` | **Date**: 2026-06-06 | **Spec**: `specs/001-github-commit-analysis/spec.md`

**Input**: Feature specification from `specs/001-github-commit-analysis/spec.md`

## Summary

Build CheckAgain — a webhook-based service that analyzes GitHub commits using FreeLLMAPI, classifies issues by priority (P0–P3), and posts suggestions as GitHub comments. No direct code modification.

## Technical Context

**Language/Version**: TypeScript 5.x, Node.js 20+

**Primary Dependencies**: Express.js (webhooks), Octokit (GitHub API), axios (FreeLLMAPI calls)

**Storage**: SQLite via better-sqlite3 (track analyzed commits)

**Testing**: Vitest, Supertest for integration tests

**Target Platform**: Linux (Docker, ARM64-compatible for Raspberry Pi)

**Project Type**: Web service

**Performance Goals**: Analysis within 60s per commit, handle 100 concurrent webhook deliveries

**Constraints**: <200ms p95 webhook acknowledgement, max 10MB diff size

**Scale/Scope**: Single-team repos, <100 webhooks/hour expected

## Constitution Check

*GATE: Must pass before Phase 0 research. All principles confirmed.*

- ✓ GitHub-First: core integration
- ✓ BYOK via FreeLLMAPI: configurable endpoint + key
- ✓ Suggestion-Only: no direct code modification
- ✓ Prioritized Issue Classification: P0–P3
- ✓ Documentation Sync: US4 covers this

## Project Structure

### Documentation (this feature)

```text
specs/001-github-commit-analysis/
├── spec.md              # This feature (source)
├── plan.md              # This file
├── tasks.md             # Generated tasks
```

### Source Code (repository root)

```text
src/
├── server.ts            # Express entry point, webhook routing
├── webhook/
│   ├── handler.ts       # GitHub webhook handler (push, PR)
│   └── verify.ts        # HMAC signature verification
├── analysis/
│   ├── analyzer.ts      # FreeLLMAPI integration
│   └── prompt.ts        # Prompt templates for issue analysis
├── github/
│   ├── client.ts        # Octokit wrapper (fetch diff, post comments)
│   └── types.ts         # GitHub data types
├── storage/
│   └── store.ts         # SQLite for tracking analyzed commits
├── classification/
│   └── severity.ts      # Priority classification logic
└── config/
    └── env.ts           # Environment variable loading

tests/
├── unit/
│   ├── webhook.test.ts
│   ├── analysis.test.ts
│   ├── github.test.ts
│   └── classification.test.ts
└── integration/
    ├── webhook-push.test.ts
    └── full-analysis.test.ts

docker-compose.yml       # Docker deployment
Dockerfile               # Multi-arch ARM64 build
```

**Structure Decision**: Single project at repo root — simple web service with clear module separation.

## Complexity Tracking

> No constitution violations detected.
