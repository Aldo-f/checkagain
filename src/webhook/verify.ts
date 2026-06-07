// src/webhook/verify.ts
import { createHmac, timingSafeEqual } from 'crypto';
import { Request } from 'express';

/**
 * Verifies the GitHub webhook signature (HMAC SHA256).
 * 
 * @param req - Express request object
 * @param secret - The webhook secret from GitHub
 * @returns boolean - True if signature is valid
 */
export function verifyGitHubSignature(req: Request, secret: string): boolean {
  const signature = req.headers['x-hub-signature-256'] as string | undefined;
  if (!signature) {
    return false;
  }

  // Extract the signature (should be in the form 'sha256=...')
  const [algo, hash] = signature.split('=');
  if (algo !== 'sha256' || !hash) {
    return false;
  }

  // Create HMAC using the secret and the raw body
  const hmac = createHmac('sha256', secret);
  // Note: We assume the raw body is available at req.rawBody
  // This requires a middleware to populate req.rawBody
  const digest = hmac.update(req.rawBody as Buffer).digest('hex');

  // Use timing-safe comparison to avoid timing attacks
  return timingSafeEqual(Buffer.from(digest), Buffer.from(hash));
}