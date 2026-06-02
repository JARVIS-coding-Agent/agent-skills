import { getAccessToken, fetchJson, parseArgs } from './_lib.mjs';

const args = parseArgs(process.argv);
const token = await getAccessToken();

const { id } = args;

if (!id) {
  console.error('Missing required arg: --id');
  process.exit(1);
}

try {
  await fetchJson(`https://graph.microsoft.com/v1.0/me/events/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  console.log(`Successfully deleted event ${id}`);
} catch (err) {
  console.error(err);
  process.exit(1);
}
