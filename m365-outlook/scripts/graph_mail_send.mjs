#!/usr/bin/env node
import { fetchJson, getAccessToken, parseArgs } from './_lib.mjs';

const args = parseArgs(process.argv);
const to = args.to;
const subject = args.subject || '';
const text = args.text || '';

if (!to) {
  console.error('Missing --to');
  process.exit(2);
}

const token = await getAccessToken();

const url = 'https://graph.microsoft.com/v1.0/me/sendMail';
const payload = {
  message: {
    subject,
    body: { contentType: 'Text', content: text },
    toRecipients: [{ emailAddress: { address: to } }]
  },
  saveToSentItems: true
};

await fetchJson(url, {
  method: 'POST',
  headers: {
    authorization: `Bearer ${token}`,
    'content-type': 'application/json'
  },
  body: JSON.stringify(payload)
});

console.log(JSON.stringify({ ok: true }, null, 2));
