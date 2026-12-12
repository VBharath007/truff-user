import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import type { PublicUser } from './auth';

interface ServiceAccount {
  project_id: string;
  private_key: string;
  client_email: string;
  token_uri: string;
}

let cachedToken: { accessToken: string; expiresAt: number } | null = null;

async function readServiceAccount(): Promise<ServiceAccount | null> {
  const candidates = [
    process.env.GOOGLE_APPLICATION_CREDENTIALS || '',
    path.resolve(process.cwd(), '..', '..', 'firebase-service-account.json'),
    path.resolve(process.cwd(), 'firebase-service-account.json'),
  ].filter(Boolean);

  for (const p of candidates) {
    try {
      const raw = await fs.readFile(/*turbopackIgnore: true*/ p, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed?.project_id && parsed?.private_key && parsed?.client_email) {
        return parsed as ServiceAccount;
      }
    } catch {}
  }
  return null;
}

function base64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getGoogleAccessToken(sa: ServiceAccount): Promise<string | null> {
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.accessToken;
  }

  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64Url(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase',
      aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );

  const signInput = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signInput);
  const signature = base64Url(signer.sign(sa.private_key));
  const jwt = `${signInput}.${signature}`;

  const res = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  if (!data?.access_token) return null;

  cachedToken = {
    accessToken: data.access_token,
    expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000,
  };
  return cachedToken.accessToken;
}

/**
 * Syncs public user profile (never passwordHash/otpHash) to Firestore in project truff-madurai.
 */
export async function syncUserToFirestore(user: PublicUser): Promise<void> {
  try {
    const sa = await readServiceAccount();
    if (!sa) return;
    const token = await getGoogleAccessToken(sa);
    if (!token) return;

    const url = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/users/${encodeURIComponent(user.id)}`;
    await fetch(url, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fields: {
          id: { stringValue: user.id },
          name: { stringValue: user.name },
          email: { stringValue: user.email },
          phone: { stringValue: user.phone },
          phoneVerified: { booleanValue: user.phoneVerified },
          city: { stringValue: user.city },
          defaultSport: { stringValue: user.defaultSport },
          createdAt: { stringValue: user.createdAt },
        },
      }),
    });
  } catch {
    // Graceful fallback: local encrypted DB remains authoritative if offline
  }
}
