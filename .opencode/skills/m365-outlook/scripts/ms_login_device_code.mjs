#!/usr/bin/env node
import { fetchJson, requireEnv, saveToken, nowSec } from './_lib.mjs';

const tenant = requireEnv('MS_TENANT_ID');
const clientId = requireEnv('MS_CLIENT_ID');

// Scopes: keep minimal per Allen's policy
const scope = [
  'offline_access',
  'Mail.Read',
  'Mail.Send',
  'Calendars.ReadWrite'
].join(' ');

const deviceUrl = `https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0/devicecode`;
const tokenUrl = `https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0/token`;

const dc = await fetchJson(deviceUrl, {
  method: 'POST',
  headers: { 'content-type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    client_id: clientId,
    scope
  })
});

// Print instructions for user
console.log(dc.message);

const intervalMs = (dc.interval || 5) * 1000;
const deadline = Date.now() + (dc.expires_in || 900) * 1000;

while (Date.now() < deadline) {
  await new Promise(r => setTimeout(r, intervalMs));
  try {
    const tokenParams = new URLSearchParams({
      client_id: clientId,
      grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
      device_code: dc.device_code
    });
    const hasSecret = !!process.env.MS_CLIENT_SECRET && process.env.MS_CLIENT_SECRET.length > 0;
    if (hasSecret) tokenParams.set('client_secret', process.env.MS_CLIENT_SECRET);
    // Debug (safe): print whether secret is included, without printing the value
    if (process.env.MS_DEBUG === '1') {
      console.error(`[debug] token endpoint: ${tokenUrl}`);
      console.error(`[debug] client_id suffix: ${String(clientId).slice(-6)}`);
      console.error(`[debug] token request includes client_secret: ${hasSecret} (len=${process.env.MS_CLIENT_SECRET ? process.env.MS_CLIENT_SECRET.length : 0})`);
      console.error('[debug] token request keys:', Array.from(tokenParams.keys()).join(','));
    }

    const bodyStr = tokenParams.toString();
    if (process.env.MS_DEBUG === '1') {
      console.error(`[debug] token body has client_secret param: ${bodyStr.includes('client_secret=')}`);
      console.error(`[debug] token body length: ${bodyStr.length}`);
    }

    const tok = await fetchJson(tokenUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: bodyStr
    });

    const saved = {
      ...tok,
      scope,
      expires_at: nowSec() + (tok.expires_in || 3600),
    };
    const p = saveToken(saved);
    console.log(`\n✓ Login ok. Token saved: ${p}`);
    process.exit(0);
  } catch (e) {
    const err = e?.data?.error;
    if (err === 'authorization_pending' || err === 'slow_down') {
      continue;
    }
    console.error('Login failed:', e?.data || e);
    process.exit(1);
  }
}

console.error('Device code expired. Re-run the script.');
process.exit(1);
