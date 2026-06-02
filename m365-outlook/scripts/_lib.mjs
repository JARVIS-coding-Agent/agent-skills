import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

export function tokenPath() {
  return process.env.MS_TOKEN_PATH || path.join(os.homedir(), '.opencode', 'secrets', 'ms_graph_token.json');
}

export function ensureSecretsDir() {
  const p = tokenPath();
  fs.mkdirSync(path.dirname(p), { recursive: true, mode: 0o700 });
  return p;
}

export function loadToken() {
  const p = tokenPath();
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

export function saveToken(tok) {
  const p = ensureSecretsDir();
  fs.writeFileSync(p, JSON.stringify(tok, null, 2), { mode: 0o600 });
  return p;
}

export async function fetchJson(url, opts = {}) {
  const res = await fetch(url, opts);
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status} ${res.statusText}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export function requireEnv(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

export function nowSec() {
  return Math.floor(Date.now() / 1000);
}

export async function getAccessToken() {
  const tenant = requireEnv('MS_TENANT_ID');
  const clientId = requireEnv('MS_CLIENT_ID');

  const tok = loadToken();
  if (!tok) {
    throw new Error('No token found. Run ms_login_device_code.mjs first.');
  }

  if (tok.expires_at && tok.expires_at - nowSec() > 60 && tok.access_token) {
    return tok.access_token;
  }

  if (!tok.refresh_token) {
    throw new Error('Token expired and no refresh_token present. Re-login.');
  }

  const tokenUrl = `https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0/token`;
  const body = new URLSearchParams({
    client_id: clientId,
    grant_type: 'refresh_token',
    refresh_token: tok.refresh_token,
    scope: tok.scope || 'https://graph.microsoft.com/.default offline_access'
  });
  if (process.env.MS_CLIENT_SECRET) body.set('client_secret', process.env.MS_CLIENT_SECRET);

  const refreshed = await fetchJson(tokenUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: body.toString()
  });

  const newTok = {
    ...tok,
    ...refreshed,
    access_token: refreshed.access_token,
    refresh_token: refreshed.refresh_token || tok.refresh_token,
    expires_at: nowSec() + (refreshed.expires_in || 3600),
  };
  saveToken(newTok);
  return newTok.access_token;
}

export function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const k = a.slice(2);
    const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    args[k] = v;
  }
  return args;
}
