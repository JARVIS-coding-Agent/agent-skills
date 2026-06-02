import { getAccessToken, fetchJson, parseArgs } from './_lib.mjs';

async function main() {
  const args = parseArgs(process.argv);
  const from = args.from;
  const to = args.to;

  if (!from || !to) {
    console.error('Usage: node graph_calendar_list.mjs --from <ISO_START> --to <ISO_END>');
    process.exit(1);
  }

  try {
    const token = await getAccessToken();
    const url = `https://graph.microsoft.com/v1.0/me/calendarView?startDateTime=${encodeURIComponent(from)}&endDateTime=${encodeURIComponent(to)}`;

    const data = await fetchJson(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log(JSON.stringify(data.value, null, 2));
  } catch (err) {
    console.error('Error fetching calendar events:', err.message);
    if (err.data) console.error('API Response:', JSON.stringify(err.data, null, 2));
    process.exit(1);
  }
}

main();
