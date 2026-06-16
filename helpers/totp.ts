/**
 * totp.ts
 *
 * Generates a TOTP code by shelling out to a Python script.
 * Used for login flows that require MFA.
 *
 * Usage:
 *   const code = await generateTotp(process.env.TOTP_SECRET!);
 */

import { execSync } from 'child_process';
import path from 'path';

const TOTP_SCRIPT = path.resolve(__dirname, '..', 'scripts', 'totp.py');

/**
 * Generates a TOTP code from the provided base32 secret.
 * Requires Python 3 with `pyotp` installed: pip install pyotp
 */
export function generateTotp(secret: string): string {
  const result = execSync(`python3 ${TOTP_SCRIPT} ${secret}`, {
    encoding: 'utf-8',
    timeout: 5000,
  });
  return result.trim();
}
