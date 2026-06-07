// src/storage/store.ts
import { readFile, writeFile } from 'fs/promises';
import { resolve } from 'path';

const STORE_FILE = resolve(process.cwd(), 'data', 'analyzed-commits.json');

/**
 * Ensures the data directory exists.
 */
async function ensureDataDir(): Promise<void> {
  const { mkdir } = await import('fs/promises');
  const { dirname } = await import('path');
  await mkdir(dirname(STORE_FILE), { recursive: true }).catch(() => {
    // Ignore if directory already exists
  });
}

/**
 * Loads the set of analyzed commit SHAs from the JSON file.
 * 
 * @returns Promise<Set<string>> - Set of commit SHAs that have been analyzed
 */
export async function loadAnalyzedCommits(): Promise<Set<string>> {
  await ensureDataDir();
  try {
    const data = await readFile(STORE_FILE, 'utf8');
    const json = JSON.parse(data);
    return new Set(json.analyzedCommits || []);
  } catch (error) {
    // If file doesn't exist or is invalid, return an empty set
    if (error.code === 'ENOENT') {
      return new Set();
    }
    console.error('Error loading analyzed commits:', error);
    return new Set();
  }
}

/**
 * Saves the set of analyzed commit SHAs to the JSON file.
 * 
 * @param analyzedCommits - Set of commit SHAs to save
 */
export async function saveAnalyzedCommits(analyzedCommits: Set<string>): Promise<void> {
  await ensureDataDir();
  const data = JSON.stringify({
    analyzedCommits: Array.from(analyzedCommits),
    lastUpdated: new Date().toISOString()
  }, null, 2);
  await writeFile(STORE_FILE, data, 'utf8');
}

/**
 * Adds a commit SHA to the set of analyzed commits and saves it.
 * 
 * @param commitSha - The commit SHA to add
 */
export async function addAnalyzedCommit(commitSha: string): Promise<void> {
  const analyzedCommits = await loadAnalyzedCommits();
  analyzedCommits.add(commitSha);
  await saveAnalyzedCommits(analyzedCommits);
}

/**
 * Checks if a commit SHA has already been analyzed.
 * 
 * @param commitSha - The commit SHA to check
 * @returns Promise<boolean> - True if the commit has been analyzed
 */
export async function isCommitAnalyzed(commitSha: string): Promise<boolean> {
  const analyzedCommits = await loadAnalyzedCommits();
  return analyzedCommits.has(commitSha);
}