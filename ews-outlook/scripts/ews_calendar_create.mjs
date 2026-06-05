import { ewsRequest, extractOne, parseArgs, escapeXml } from './_lib.mjs';

const args = parseArgs(process.argv);
if (!args.subject || !args.start || !args.end) {
  console.error('Usage: --subject "..." --start "2026-06-05T10:00:00" --end "2026-06-05T11:00:00" [--tz Asia/Taipei] [--location "..."] [--attendees "a@b.com,c@d.com"]');
  process.exit(1);
}

const tz = args.tz || 'Asia/Taipei';
const location = args.location || '';
const attendees = args.attendees
  ? args.attendees.split(',').map(e => `<t:Attendee><t:Mailbox><t:EmailAddress>${escapeXml(e.trim())}</t:EmailAddress></t:Mailbox></t:Attendee>`).join('')
  : '';

const soap = `
    <m:CreateItem SendMeetingInvitations="SendToAllAndSaveCopy">
      <m:SavedItemFolderId><t:DistinguishedFolderId Id="calendar"/></m:SavedItemFolderId>
      <m:Items>
        <t:CalendarItem>
          <t:Subject>${escapeXml(args.subject)}</t:Subject>
          <t:Start>${escapeXml(args.start)}</t:Start>
          <t:End>${escapeXml(args.end)}</t:End>
          <t:StartTimeZone Id="${escapeXml(tz)}"/>
          <t:EndTimeZone Id="${escapeXml(tz)}"/>
          ${location ? `<t:Location>${escapeXml(location)}</t:Location>` : ''}
          ${attendees ? `<t:RequiredAttendees>${attendees}</t:RequiredAttendees>` : ''}
        </t:CalendarItem>
      </m:Items>
    </m:CreateItem>`;

const xml = ewsRequest(soap);

const respClass = xml.match(/ResponseClass="([^"]*)"/);
if (respClass && respClass[1] === 'Error') {
  const msg = extractOne(xml, 'MessageText') || 'Unknown error';
  console.error(JSON.stringify({ error: msg }));
  process.exit(1);
}

console.log(JSON.stringify({ success: true, subject: args.subject, start: args.start, end: args.end, tz }));
