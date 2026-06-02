import { getAccessToken, fetchJson, parseArgs } from './_lib.mjs';

const args = parseArgs(process.argv);
const token = await getAccessToken();

const { subject, start, end, tz = 'Asia/Taipei' } = args;

if (!subject || !start || !end) {
  console.error('Missing required args: --subject, --start, --end');
  process.exit(1);
}

const body = {
  subject,
  start: { dateTime: start, timeZone: tz },
  end: { dateTime: end, timeZone: tz },
};

try {
  const data = await fetchJson('https://graph.microsoft.com/v1.0/me/events', {
    method: 'POST',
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
