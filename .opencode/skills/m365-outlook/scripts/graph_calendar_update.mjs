import { getAccessToken, fetchJson, parseArgs } from './_lib.mjs';

async function main() {
  const args = parseArgs(process.argv);
  const { id, subject, start, end, tz = 'Asia/Taipei' } = args;

  if (!id) {
    console.error('Usage: node graph_calendar_update.mjs --id <eventId> [--subject "Subject"] [--start "ISO_START"] [--end "ISO_END"] [--tz "TimeZone"]');
    process.exit(1);
  }

  const updateData = {};
  if (subject) updateData.subject = subject;
  if (start || end) {
    updateData.start = { dateTime: start || '', timeZone: tz };
    updateData.end = { dateTime: end || '', timeZone: tz };
  }

  if (Object.keys(updateData).length === 0) {
    console.error('No update fields provided. Please provide --subject, --start, or --end.');
    process.exit(1);
  }

  try {
    const token = await getAccessToken();
    const url = `https://graph.microsoft.com/v1.0/me/events/${id}`;

    const data = await fetchJson(url, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    console.log(JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error updating calendar event:', err.message);
    if (err.data) console.error('API Response:', JSON.stringify(err.data, null, 2));
    process.exit(1);
  }
}

main();
