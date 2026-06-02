#!/usr/bin/env node
import { fetchJson, saveToken, nowSec, readJson } from './_lib.mjs';
import fs from 'fs';
import path from 'path';
import os from 'os';

const tmpFile = path.join(os.tmpdir(), 'opencode', 'ms_device_code.json');

if (!fs.existsSync(tmpFile)) {
  console.error('No pending device code found. Run ms_request_code.mjs first.');
  process.exit(1);
}

const { device_code, clientId, scope } = readJson(tmpFile);
const tenant = process.env.MS_TENANT_ID; // Ensure env is present
const tokenUrl = `https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0/token`;

try {
  const tokenParams = new URLSearchParams({
    client_id: clientId,
    grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
    device_code: device_code
  });
  const hasSecret = !!process.env.MS_CLIENT_SECRET && process.env.MS_CLIENT_SECRET.length > 0;
  if (hasSecret) tokenParams.set('client_secret', process.env.MS_CLIENT_SECRET);

  const tok = await fetchJson(tokenUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: tokenParams.toString()
  });

  const saved = {
    ...tok,
    scope,
    expires_at: nowSec() + (tok.expires_in || 3600),
  };
  const p = saveToken(saved);
  console.log(`\n✓ Login ok. Token saved: ${p}`);
} catch (e) {
  console.error('Login failed: The code may have expired or you haven\'t authenticated yet.');
  console.error(e?.data || e);
  process.exit(1);
}
