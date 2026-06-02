import { getAccessToken, fetchJson, parseArgs } from './_lib.mjs';

const args = parseArgs(process.argv);
const token = await getAccessToken();

const { id, subject, start, end } = args;

if (!id) {
  console.error('Missing required arg: --id');
  process.exit(1);
}

const body = {};
if (subject) body.subject = subject;
if (start) body.start = { dateTime: start, timeZone: 'Asia/Taipei' };
if (end) body.end = { dateTime: end, timeZone: 'Asia/Taipei' };

try {
  const data = await fetchJson(`https://graph.microsoft.com/v1.0/me/events/${id}`, {
    method: 'PATCH',
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body),
  });
  console.log(JSON.stringify(data, null, 2));
} catch (err) {
  console.error(err);
  process.exit(1);
}
