#!/usr/bin/env node
import { fetchJson, getAccessToken, parseArgs } from '/home/node/.openclaw/custom-skills/m365-outlook/scripts/_lib.mjs';

const args = parseArgs(process.argv);
const q = args.q || args.subject;
const top = Number(args.top || 50);
if (!q) {
  console.error('Usage: --q "subject phrase" [--top 50]');
  process.exit(2);
}

const token = await getAccessToken();
const qs = new URLSearchParams({
  '$top': String(Math.min(Math.max(top, 1), 100)),
  '$select': 'id,receivedDateTime,from,subject,webLink,bodyPreview',
  '$search': `\"subject:${q.replace(/\"/g, '')}\"`,
});
// NOTE: $search does not allow $orderby in some mailboxes; omit for reliability.

const url = `https://graph.microsoft.com/v1.0/me/messages?${qs.toString()}`;
const data = await fetchJson(url, {
  headers: {
    authorization: `Bearer ${token}`,
    'ConsistencyLevel': 'eventual'
  }
});

console.log(JSON.stringify({ url, count: data.value?.length || 0, value: data.value || [] }, null, 2));
