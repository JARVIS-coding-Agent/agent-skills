import { getAccessToken, fetchJson, parseArgs } from './_lib.mjs';

async function main() {
  const args = parseArgs(process.argv);
  const { subject, start, end, tz = 'Asia/Taipei' } = args;

  if (!subject || !start || !end) {
    console.error('Usage: node graph_calendar_create.mjs --subject "Subject" --start "ISO_START" --end "ISO_END" [--tz "TimeZone"]');
    process.exit(1);
  }

  try {
    const token = await getAccessToken();
    const event = {
      subject: subject,
      body: {
        contentType: 'HTML',
        content: 'Created by opencode agent',
      },
      start: {
        dateTime: start,
        timeZone: tz,
      },
      end: {
        dateTime: end,
        timeZone: tz,
      },
    };

    const data = await fetchJson('https://graph.microsoft.com/v1.0/me/events', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(event),
    });

    console.log(JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error creating calendar event:', err.message);
    if (err.data) console.error('API Response:', JSON.stringify(err.data, null, 2));
    process.exit(1);
  }
}

main();
