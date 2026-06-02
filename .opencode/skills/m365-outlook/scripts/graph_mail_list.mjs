#!/usr/bin/env node
import { fetchJson, getAccessToken, parseArgs } from './_lib.mjs';

const args = parseArgs(process.argv);
const top = Number(args.top || 20);
const from = args.from; // ISO
const to = args.to; // ISO
const sender = args.sender;
const subject = args.subject;

const token = await getAccessToken();

const filters = [];
if (from) filters.push(`receivedDateTime ge ${from}`);
if (to) filters.push(`receivedDateTime le ${to}`);
if (sender) filters.push(`from/emailAddress/address eq '${sender.replace(/'/g, "''")}'`);
if (subject) filters.push(`contains(subject,'${subject.replace(/'/g, "''")}')`);

const qs = new URLSearchParams({
  '$top': String(Math.min(Math.max(top, 1), 200)),
  '$orderby': 'receivedDateTime desc',
  '$select': 'id,receivedDateTime,from,subject,webLink,bodyPreview'
});
if (filters.length) qs.set('$filter', filters.join(' and '));

const url = `https://graph.microsoft.com/v1.0/me/messages?${qs.toString()}`;
const data = await fetchJson(url, {
  headers: {
    authorization: `Bearer ${token}`
  }
});

console.log(JSON.stringify({ url, count: data.value?.length || 0, value: data.value || [] }, null, 2));
