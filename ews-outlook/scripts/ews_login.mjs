import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execSync } from 'node:child_process';

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (!a.startsWith('--')) continue;
  const k = a.slice(2);
  const v = process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[++i] : true;
  args[k] = v;
}

if (!args.username || !args.password) {
  console.error('Usage: --username "SPORTON\\user" --password "..." [--email "user@sporton.com.tw"] [--url "https://..."]');
  process.exit(1);
}

const creds = {
  url: args.url || 'https://hqe24-exsrv.sporton.com.tw/EWS/Exchange.asmx',
  username: args.username,
  password: args.password,
  email: args.email || args.username,
};

// Test connectivity
const soap = `<?xml version="1.0" encoding="utf-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:t="http://schemas.microsoft.com/exchange/services/2006/types" xmlns:m="http://schemas.microsoft.com/exchange/services/2006/messages"><soap:Header><t:RequestServerVersion Version="Exchange2016"/></soap:Header><soap:Body><m:GetFolder><m:FolderShape><t:BaseShape>IdOnly</t:BaseShape></m:FolderShape><m:FolderIds><t:DistinguishedFolderId Id="inbox"/></m:FolderIds></m:GetFolder></soap:Body></soap:Envelope>`;

try {
  const result = execSync(
    `curl -sk --ntlm -u '${creds.username.replace(/'/g, "'\\''")}:${creds.password.replace(/'/g, "'\\''")}' -H "Content-Type: text/xml" --data-binary @- "${creds.url}"`,
    { input: soap, encoding: 'utf8', timeout: 15000 }
  );

  if (result.includes('ResponseClass="Error"')) {
    const errMsg = result.match(/<[^:]*MessageText>([^<]*)</);
    console.error(JSON.stringify({ success: false, error: errMsg ? errMsg[1] : 'EWS returned error. Check username/password or mailbox.' }));
    process.exit(1);
  }

  if (result.includes('ResponseClass="Success"')) {
    // Save credentials
    const secretDir = path.join(os.homedir(), '.opencode', 'secrets');
    fs.mkdirSync(secretDir, { recursive: true, mode: 0o700 });
    const credPath = path.join(secretDir, 'ews_credentials.json');
    fs.writeFileSync(credPath, JSON.stringify(creds, null, 2), { mode: 0o600 });
    console.log(JSON.stringify({ success: true, saved: credPath, email: creds.email }));
  } else {
    console.error(JSON.stringify({ success: false, error: 'Unexpected response. Possibly 401 auth failure.' }));
    process.exit(1);
  }
} catch (e) {
  console.error(JSON.stringify({ success: false, error: e.message }));
  process.exit(1);
}
