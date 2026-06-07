// src/github/types.js
/**
 * @typedef {object} Repository
 * @property {number} id
 * @property {string} name
 * @property {string} full_name
 * @property {boolean} private
 * @property {object} owner
 * @property {string} owner.login
 * @property {number} owner.id
 */

/**
 * @typedef {object} WebhookPayload
 * @property {Repository} repository
 * @property {any} [key: string] - Event-specific properties
 */

/**
 * @typedef {WebhookPayload & object} PushEvent
 * @property {string} ref - e.g., refs/heads/main
 * @property {string} before - SHA of the most recent commit on ref before the push
 * @property {string} after - SHA of the most recent commit on ref after the push
 * @property {Array<object>} commits
 * @property {string} commits[].id - commit SHA
 * @property {string} commits[].message
 * @property {string} commits[].timestamp
 * @property {object} commits[].author
 * @property {string} commits[].author.name
 * @property {string} commits[].author.email
 */

/**
 * @typedef {WebhookPayload & object} PullRequestEvent
 * @property {string} action - opened, closed, reopened, synchronize, etc.
 * @property {PullRequest} pull_request
 * @property {Repository} repository
 */

/**
 * @typedef {object} PullRequest
 * @property {number} number
 * @property {string} state - open, closed
 * @property {string} title
 * @property {object} user
 * @property {string} user.login
 * @property {object} head
 * @property {string} head.ref
 * @property {string} head.sha
 * @property {Repository | null} head.repo - For forked repos, this might be different
 * @property {object} base
 * @property {string} base.ref
 * @property {string} base.sha
 * @property {Repository} base.repo
 */