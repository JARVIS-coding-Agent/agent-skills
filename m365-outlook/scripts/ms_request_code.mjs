#!/usr/bin/env node
import { fetchJson, requireEnv, writeJson } from './_lib.mjs';
import fs from 'fs';
import path from 'path';
import os from 'os';

const tenant = requireEnv('MS_TENANT_ID');
const clientId = requireEnv('MS_CLIENT_ID');
const scope = ['offline_access', 'Mail.Read', 'Mail.Send', 'Calendars.ReadWrite'].join(' ');

const deviceUrl = `https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0/devicecode`;
const tmpDir = path.join(os.tmpdir(), 'opencode');
const tmpFile = path.join(tmpDir, 'ms_device_code.json');

if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });

const dc = await fetchJson(deviceUrl, {
  method: 'POST',
  headers: { 'content-type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ client_id: clientId, scope })
});

// Save device_code for the next step
writeJson(tmpFile, { device_code: dc.device_code, clientId, scope });

console.log(dc.message);
console.log(`\n✓ Device code requested. Please complete authentication in your browser.`);
console.log(`Once done, run: node /home/node/.opencode/skills/m365-outlook/scripts/ms_complete_login.mjs`);
