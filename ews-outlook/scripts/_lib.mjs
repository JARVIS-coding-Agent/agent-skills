import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export function env(name, fallback) {
  const v = process.env[name];
  if (!v && !fallback) throw new Error(`Missing env: ${name}`);
  return v || fallback;
}

export function getConfig() {
  // Priority: credentials file > env vars
  const credPath = path.join(os.homedir(), '.opencode', 'secrets', 'ews_credentials.json');
  if (fs.existsSync(credPath)) {
    const creds = JSON.parse(fs.readFileSync(credPath, 'utf8'));
    return {
      url: creds.url || 'https://hqe24-exsrv.sporton.com.tw/EWS/Exchange.asmx',
      username: creds.username,
      password: creds.password,
      email: creds.email || creds.username,
    };
  }
  return {
    url: env('EWS_URL', 'https://hqe24-exsrv.sporton.com.tw/EWS/Exchange.asmx'),
    username: env('EWS_USERNAME'),
    password: env('EWS_PASSWORD'),
    email: env('EWS_EMAIL', process.env.EWS_USERNAME),
  };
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

// Use curl with --ntlm for NTLM auth (no extra npm deps needed)
export function ewsRequest(soapBody) {
  const { url, username, password } = getConfig();
  const soap = `<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"
               xmlns:t="http://schemas.microsoft.com/exchange/services/2006/types"
               xmlns:m="http://schemas.microsoft.com/exchange/services/2006/messages">
  <soap:Header>
    <t:RequestServerVersion Version="Exchange2016"/>
  </soap:Header>
  <soap:Body>${soapBody}</soap:Body>
</soap:Envelope>`;

  const result = execSync(
    `curl -sk --ntlm -u '${username.replace(/'/g, "'\\''")}:${password.replace(/'/g, "'\\''")}' -H "Content-Type: text/xml" --data-binary @- "${url}"`,
    { input: soap, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }
  );
  return result;
}

// Simple XML tag extractor (no deps)
export function extractAll(xml, tag) {
  const re = new RegExp(`<[^:]*:?${tag}[^>]*>([\\s\\S]*?)<\\/[^:]*:?${tag}>`, 'g');
  const results = [];
  let m;
  while ((m = re.exec(xml)) !== null) results.push(m[1]);
  return results;
}

export function extractOne(xml, tag) {
  const re = new RegExp(`<[^:]*:?${tag}[^>]*>([\\s\\S]*?)<\\/[^:]*:?${tag}>`);
  const m = xml.match(re);
  return m ? m[1] : null;
}

export function extractAttr(xml, tag, attr) {
  const re = new RegExp(`<[^:]*:?${tag}[^>]*\\s${attr}="([^"]*)"`, 'g');
  const results = [];
  let m;
  while ((m = re.exec(xml)) !== null) results.push(m[1]);
  return results;
}

export function escapeXml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
