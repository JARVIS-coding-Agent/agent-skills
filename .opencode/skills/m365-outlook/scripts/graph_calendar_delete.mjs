import { getAccessToken, fetchJson, parseArgs } from './_lib.mjs';

async function main() {
  const args = parseArgs(process.argv);
  const { id } = args;

  if (!id) {
    console.error('Usage: node graph_calendar_delete.mjs --id <eventId>');
    process.exit(1);
  }

  try {
    const token = await getAccessToken();
    const url = `https://graph.microsoft.com/v1.0/me/events/${id}`;

    await fetchJson(url, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log(`Successfully deleted event ${id}`);
  } catch (err) {
    console.error('Error deleting calendar event:', err.message);
    if (err.data) console.error('API Response:', JSON.stringify(err.data, null, 2));
    process.exit(1);
  }
}

main();
