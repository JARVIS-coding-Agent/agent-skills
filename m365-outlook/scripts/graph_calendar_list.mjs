import { getAccessToken, fetchJson, parseArgs } from './_lib.mjs';

const args = parseArgs(process.argv);
const token = await getAccessToken();

const { from, to } = args;
let url = 'https://graph.microsoft.com/v1.0/me/events';
const params = new URLSearchParams();

if (from) params.append('startDateTime', from);
if (to) params.append('endDateTime', to);

const finalUrl = `${url}?${params.toString()}`;

try {
  const data = await fetchJson(finalUrl, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  console.log(JSON.stringify(data.value, null, 2));
} catch (err) {
  console.error(err);
  process.exit(1);
}
