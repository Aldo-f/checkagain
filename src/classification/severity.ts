// src/classification/severity.ts
/**
 * Classifies the priority of an issue based on keywords in the description or suggestion.
 * This is a fallback if the LLM does not return a priority, or to validate/override the LLM's output.
 * 
 * @param text - The text to analyze (description + suggestion)
 * @returns The priority level (P0, P1, P2, P3) or null if cannot determine
 */
export function classifyPriority(text: string): 'P0' | 'P1' | 'P2' | 'P3' | null {
  const lowerText = text.toLowerCase();

  // P0: Critical - security, data loss, breaking changes
  const p0Keywords = [
    'security', 'vulnerability', 'exploit', 'injection', 'xss', 'csrf', 'rce', 'remote code execution',
    'sql injection', 'authentication bypass', 'privilege escalation', 'data leak', 'data loss',
    'remote file inclusion', 'file inclusion', 'path traversal', 'hardcoded secret', 'api key',
    'password', 'credential', 'token', 'secret key', 'private key', 'unsafe', 'dangerous',
    'breaking change', 'deprecated', 'removed', 'delete', 'drop table', 'truncate'
  ];

  // P1: High - bugs, broken functionality, runtime errors
  const p1Keywords = [
    'bug', 'error', 'exception', 'crash', 'fail', 'failure', 'broken', 'not working', 'does not work',
    'null pointer', 'undefined', 'nil', 'segmentation fault', 'stack overflow', 'infinite loop',
    'timeout', 'latency', 'performance', 'slow', 'memory leak', 'resource leak', 'incorrect',
    'wrong output', 'miscalculation', 'race condition', 'deadlock'
  ];

  // P2: Medium - improvements, code smells, refactoring
  const p2Keywords = [
    'improvement', 'enhancement', 'refactor', 'code smell', 'duplicate', 'redundant', 'unused',
    'dead code', 'todo', 'fixme', 'hack', 'workaround', 'deprecated', 'legacy', 'optimize',
    'efficiency', 'readability', 'maintainability', 'best practice', 'design pattern', 'scalable'
  ];

  // P3: Low - style, documentation, minor issues
  const p3Keywords = [
    'style', 'formatting', 'lint', 'whitespace', 'indentation', 'semicolon', 'brace', 'naming',
    'variable name', 'function name', 'comment', 'documentation', 'docstring', 'readme', 'typo',
    'spelling', 'grammar', 'capitalization', 'consistency', 'convention', 'standard', 'guideline'
  ];

  // Check for P0 keywords (highest priority)
  for (const keyword of p0Keywords) {
    if (lowerText.includes(keyword)) {
      return 'P0';
    }
  }

  // Check for P1 keywords
  for (const keyword of p1Keywords) {
    if (lowerText.includes(keyword)) {
      return 'P1';
    }
  }

  // Check for P2 keywords
  for (const keyword of p2Keywords) {
    if (lowerText.includes(keyword)) {
      return 'P2';
    }
  }

  // Check for P3 keywords
  for (const keyword of p3Keywords) {
    if (lowerText.includes(keyword)) {
      return 'P3';
    }
  }

  // Default to P2 if no keywords found (assume it's an improvement if unclear)
  // Alternatively, we could return null and let the caller decide.
  // For now, we return P2 as a safe middle ground.
  return 'P2';
}

/**
 * Validates and potentially corrects the priority from the LLM analysis.
 * If the LLM did not return a priority, or if the priority is invalid, we attempt to classify it.
 * 
 * @param priority - The priority string from the LLM (expected to be 'P0', 'P1', 'P2', or 'P3')
 * @param text - The text (description + suggestion) to use for classification if needed
 * @returns A valid priority level
 */
export function validatePriority(priority: string | undefined, text: string): 'P0' | 'P1' | 'P2' | 'P3' {
  const validPriorities = ['P0', 'P1', 'P2', 'P3'];
  if (priority && validPriorities.includes(priority)) {
    return priority as 'P0' | 'P1' | 'P2' | 'P3';
  }
  // If invalid or missing, try to classify from text
  const classified = classifyPriority(text);
  if (classified) {
    return classified;
  }
  // Fallback to P2
  return 'P2';
}