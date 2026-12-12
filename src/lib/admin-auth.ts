import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const AUTH_STORE_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

const SESSION_SIGNING_SECRET =
  process.env['SESSION_SECRET']?.trim() || crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

interface StoredAdminCredential {
  salt: string;
  hash: string;
  createdAt: string;
}

interface LoginRateRecord {
  count: number;
  windowStart: number;
}

const loginAttemptsByIp = new Map<string, LoginRateRecord>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS_PER_WINDOW = 10;

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const existing = loginAttemptsByIp.get(ip);

  if (!existing || now - existing.windowStart > RATE_WINDOW_MS) {
    loginAttemptsByIp.set(ip, { count: 1, windowStart: now });
    return { allowed: true };
  }

  if (existing.count >= MAX_ATTEMPTS_PER_WINDOW) {
    const retryAfterSec = Math.ceil((RATE_WINDOW_MS - (now - existing.windowStart)) / 1000);
    return { allowed: false, retryAfterSec };
  }

  existing.count += 1;
  return { allowed: true };
}

export function resetLoginRateLimit(ip: string): void {
  loginAttemptsByIp.delete(ip);
}

function getEnvPasscode(): string | null {
  const raw = process.env['ADMIN_PASSCODE']?.trim();
  return raw && raw.length > 0 ? raw : null;
}

async function readClaimedCredential(): Promise<StoredAdminCredential | null> {
  try {
    const raw = await fs.readFile(AUTH_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminCredential>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
      };
    }
    return null;
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== 'ENOENT') {
      console.error('Failed reading admin credential store:', err);
    }
    return null;
  }
}

export async function getAdminAuthStatus(): Promise<{
  requiresSetup: boolean;
  source: 'env' | 'claimed' | 'unconfigured';
}> {
  if (getEnvPasscode()) {
    return { requiresSetup: false, source: 'env' };
  }
  const claimed = await readClaimedCredential();
  if (claimed) {
    return { requiresSetup: false, source: 'claimed' };
  }
  return { requiresSetup: true, source: 'unconfigured' };
}

export async function claimInitialAdminPasscode(passcode: string): Promise<{ ok: boolean; error?: string }> {
  if (getEnvPasscode()) {
    return { ok: false, error: 'Admin passcode is already managed via server configuration.' };
  }

  const existing = await readClaimedCredential();
  if (existing) {
    return { ok: false, error: 'Admin passcode has already been set up.' };
  }

  const trimmed = passcode.trim();
  if (trimmed.length < 6 || trimmed.length > 128) {
    return { ok: false, error: 'Passcode must be between 6 and 128 characters.' };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(trimmed, salt, 64).toString('hex');

  const payload: StoredAdminCredential = {
    salt,
    hash: derived,
    createdAt: new Date().toISOString(),
  };

  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    // Exclusive create ('wx') ensures atomic one-time claim
    await fs.writeFile(AUTH_STORE_FILE, JSON.stringify(payload, null, 2), {
      encoding: 'utf8',
      flag: 'wx',
    });
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException)?.code === 'EEXIST') {
      return { ok: false, error: 'Admin passcode has already been set up.' };
    }
    throw err;
  }

  return { ok: true };
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function verifyAdminPasscode(candidate: string): Promise<boolean> {
  const trimmed = candidate.trim();
  if (!trimmed) {
    return false;
  }

  const envPasscode = getEnvPasscode();
  if (envPasscode) {
    return timingSafeCompareStrings(trimmed, envPasscode);
  }

  const claimed = await readClaimedCredential();
  if (!claimed) {
    return false;
  }

  const derived = crypto.scryptSync(trimmed, claimed.salt, 64);
  const stored = Buffer.from(claimed.hash, 'hex');
  if (derived.length !== stored.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, stored);
}

export function issueAdminSessionToken(): { token: string; expiresAt: string } {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({
      role: 'reception_admin',
      exp,
      nonce: crypto.randomBytes(12).toString('hex'),
    }),
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');

  return {
    token: `${payload}.${sig}`,
    expiresAt: new Date(exp).toISOString(),
  };
}

export function verifyAdminSessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }

  const [payload, providedSig] = parts;
  if (!payload || !providedSig) {
    return false;
  }

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');

  const bufProvided = Buffer.from(providedSig);
  const bufExpected = Buffer.from(expectedSig);
  if (bufProvided.length !== bufExpected.length) {
    return false;
  }
  if (!crypto.timingSafeEqual(bufProvided, bufExpected)) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return (
      decoded.role === 'reception_admin' &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}
