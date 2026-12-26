/**
 * Reads the Google Sheet with the service account in GSC_SA_JSON, so the Sheet
 * does not have to be open to everyone. Without that secret it reads the Sheet
 * unsigned, which only works while the Sheet is shared by link.
 */
import { createServiceJwt, parseServiceAccount } from '../search-telemetry.mjs';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPES = 'https://www.googleapis.com/auth/spreadsheets.readonly https://www.googleapis.com/auth/drive.readonly';
let pending;

async function accessToken(env, fetchImpl) {
  const { jwt } = createServiceJwt(parseServiceAccount(env.GSC_SA_JSON), undefined, SCOPES);
  const res = await fetchImpl(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
  });
  if (!res.ok) throw new Error(`Google sign-in failed: HTTP ${res.status}`);
  const token = (await res.json()).access_token;
  if (!token) throw new Error('Google sign-in returned no token');
  return token;
}

/** Fetches a Sheet CSV address. Throws when Google refuses, or sends a sign-in page instead of the data. */
export async function fetchSheet(url, { env = process.env, fetchImpl = fetch } = {}) {
  const headers = {};
  // The token only ever goes to the Sheet itself, never to another feed address.
  if (env.GSC_SA_JSON && new URL(url).origin === 'https://docs.google.com') {
    pending ??= accessToken(env, fetchImpl);
    headers.Authorization = `Bearer ${await pending}`;
  }
  const res = await fetchImpl(url, { headers });
  const html = (res.headers.get('content-type') ?? '').includes('text/html');
  if (!res.ok || html) {
    const why = html ? 'a web page came back instead of the data' : `HTTP ${res.status}`;
    console.error(`::error::Could not read the Google Sheet: ${why}. Is it shared with the service account?`);
    throw new Error(`Google Sheet not readable: ${why}`);
  }
  return res;
}

/** Test hook: forget the cached sign-in. */
export const resetSheetLogin = () => { pending = undefined; };
