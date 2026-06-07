// src/webhook/handler.ts
import { Request, Response } from 'express';
import { config } from '../config/env';
import { Octokit } from 'octokit';
import { analyzeDiff } from '../analysis/analyzer';

// Initialize GitHub client
const octokit = new Octokit({ auth: config.githubToken });

/**
 * Handles incoming GitHub webhook events.
 * 
 * @param req - Express request
 * @param res - Express response
 */
export async function handleWebhook(req: Request, res: Response): Promise<void> {
  const eventType = req.headers['x-github-event'] as string;
  const payload = req.body;

  console.log(`Received ${eventType} event`);

  try {
    switch (eventType) {
      case 'push':
        await handlePushEvent(payload);
        break;
      case 'pull_request':
        await handlePullRequestEvent(payload);
        break;
      default:
        console.log(`Unhandled event type: ${eventType}`);
    }
  } catch (error) {
    console.error('Error handling webhook:', error);
    throw error;
  }
}

/**
 * Handles a push event.
 * 
 * @param payload - GitHub push webhook payload
 */
async function handlePushEvent(payload: any): Promise<void> {
  const { repository, ref, after: commitSha } = payload;

  // Extract branch name from ref (e.g., refs/heads/main -> main)
  const branch = ref.replace('refs/heads/', '');

  // Avoid analyzing if it's a branch deletion
  if (commitSha === '0000000000000000000000000000000000000000') {
    return;
  }

  // Fetch the commit diff
  const diff = await fetchCommitDiff(repository.full_name, commitSha);
  if (!diff) {
    console.log(`No diff found for commit ${commitSha}`);
    return;
  }

  // Analyze the diff
  const analysis = await analyzeDiff(diff, repository.full_name, commitSha);
  if (!analysis || analysis.issues.length === 0) {
    // No issues found, we can optionally post a comment saying so, but for now we do nothing.
    return;
  }

  // Post a comment on the commit
  await postCommitComment(repository.full_name, commitSha, analysis);
}

/**
 * Handles a pull request event.
 * 
 * @param payload - GitHub pull request webhook payload
 */
async function handlePullRequestEvent(payload: any): Promise<void> {
  const { action, pull_request, repository } = payload;

  // We only care about opened, reopened, and synchronized (new commits) PRs
  if (!['opened', 'reopened', 'synchronize'].includes(action)) {
    return;
  }

  const { number: prNumber, head: { sha: commitSha } } = pull_request;

  // Fetch the PR diff (comparing base and head)
  const diff = await fetchPullRequestDiff(repository.full_name, prNumber);
  if (!diff) {
    console.log(`No diff found for PR #${prNumber}`);
    return;
  }

  // Analyze the diff
  const analysis = await analyzeDiff(diff, repository.full_name, commitSha);
  if (!analysis || analysis.issues.length === 0) {
    return;
  }

  // Post a PR review with inline comments
  await postPullRequestReview(repository.full_name, prNumber, analysis);
}

/**
 * Fetches the diff for a specific commit.
 * 
 * @param repoFullName - Repository in the format 'owner/repo'
 * @param commitSha - Commit SHA
 * @returns The diff as a string, or null if not found
 */
async function fetchCommitDiff(repoFullName: string, commitSha: string): Promise<string | null> {
  try {
    const response = await octokit.request(`GET /repos/${repoFullName}/commits/${commitSha}`, {
      headers: {
        // GitHub API v3 media type for commit diff
        Accept: 'application/vnd.github.v3.diff'
      }
    });
    return response.data as string;
  } catch (error) {
    console.error(`Error fetching commit diff for ${commitSha}:`, error);
    return null;
  }
}

/**
 * Fetches the diff for a pull request (base vs head).
 * 
 * @param repoFullName - Repository in the format 'owner/repo'
 * @param prNumber - Pull request number
 * @returns The diff as a string, or null if not found
 */
async function fetchPullRequestDiff(repoFullName: string, prNumber: number): Promise<string | null> {
  try {
    const response = await octokit.request(`GET /repos/${repoFullName}/pulls/${prNumber}`, {
      headers: {
        // GitHub API v3 media type for pull request diff
        Accept: 'application/vnd.github.v3.diff'
      }
    });
    return response.data as string;
  } catch (error) {
    console.error(`Error fetching PR diff for #${prNumber}:`, error);
    return null;
  }
}

/**
 * Posts a comment on a specific commit.
 * 
 * @param repoFullName - Repository in the format 'owner/repo'
 * @param commitSha - Commit SHA
 * @param analysis - The analysis result containing issues
 */
async function postCommitComment(repoFullName: string, commitSha: string, analysis: any): Promise<void> {
  // Format the comment body
  const body = formatAnalysisComment(analysis);

  try {
    await octokit.rest.repos.createCommitComment({
      owner: repoFullName.split('/')[0],
      repo: repoFullName.split('/')[1],
      commit_sha: commitSha,
      body
    });
    console.log(`Posted commit comment for ${commitSha}`);
  } catch (error) {
    console.error(`Error posting commit comment for ${commitSha}:`, error);
  }
}

/**
 * Posts a pull request review with inline comments.
 * 
 * @param repoFullName - Repository in the format 'owner/repo'
 * @param prNumber - Pull request number
 * @param analysis - The analysis result containing issues
 */
async function postPullRequestReview(repoFullName: string, prNumber: number, analysis: any): Promise<void> {
  // We need to create a review with comments.
  // For simplicity, we'll create a single review with a general comment and then add inline comments for each issue.
  // However, the GitHub API allows creating a review with comments in one step.

  // First, we need to get the latest commit SHA for the PR to position our comments.
  const { data: pullRequest } = await octokit.rest.pulls.get({
    owner: repoFullName.split('/')[0],
    repo: repoFullName.split('/')[1],
    pull_number: prNumber
  });
  const commitSha = pullRequest.head.sha;

  // Prepare the review comments from the analysis
  const comments = analysis.issues.map((issue: any) => ({
    path: issue.file,
    position: issue.line_number || 1, // We don't have line numbers from our analysis yet, so we default to 1
    body: `[${issue.priority}] ${issue.description}\n\nSuggestion: ${issue.suggestion}`
  }));

  try {
    await octokit.rest.pulls.createReview({
      owner: repoFullName.split('/')[0],
      repo: repoFullName.split('/')[1],
      pull_number: prNumber,
      commit_id: commitSha,
      body: `## CheckAgain Analysis\n\nFound ${analysis.issues.length} issues:`,
      event: 'COMMENT',
      comments
    });
    console.log(`Posted PR review for #${prNumber}`);
  } catch (error) {
    console.error(`Error posting PR review for #${prNumber}:`, error);
  }
}

/**
 * Formats the analysis result into a markdown comment.
 * 
 * @param analysis - The analysis result
 * @returns Formatted markdown string
 */
function formatAnalysisComment(analysis: any): string {
  let body = `## CheckAgain Analysis\n\n`;
  body += `Found ${analysis.issues.length} issues:\n\n`;

  // Group by priority
  const priorities = ['P0', 'P1', 'P2', 'P3'];
  for (const priority of priorities) {
    const issues = analysis.issues.filter((issue: any) => issue.priority === priority);
    if (issues.length > 0) {
      body += `### ${priority} Priority\n\n`;
      for (const issue of issues) {
        body += `- **File**: \`${issue.file}\`\n`;
        body += `- **Description**: ${issue.description}\n`;
        body += `- **Suggestion**: ${issue.suggestion}\n\n`;
      }
    }
  }

  body += `---\n*Analysis powered by CheckAgain via FreeLLMAPI*`;
  return body;
}