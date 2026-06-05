import { ewsRequest, extractAll, extractOne, parseArgs, escapeXml } from './_lib.mjs';

const args = parseArgs(process.argv);
const now = new Date();
const from = args.from || now.toISOString().slice(0, 10) + 'T00:00:00';
const to = args.to || new Date(now.getTime() + 7 * 86400000).toISOString().slice(0, 10) + 'T23:59:59';

const soap = `
    <m:FindItem Traversal="Shallow">
      <m:ItemShape>
        <t:BaseShape>Default</t:BaseShape>
        <t:AdditionalProperties>
          <t:FieldURI FieldURI="calendar:Start"/>
          <t:FieldURI FieldURI="calendar:End"/>
          <t:FieldURI FieldURI="calendar:Location"/>
          <t:FieldURI FieldURI="calendar:Organizer"/>
          <t:FieldURI FieldURI="item:Subject"/>
        </t:AdditionalProperties>
      </m:ItemShape>
      <m:CalendarView StartDate="${escapeXml(from)}" EndDate="${escapeXml(to)}"/>
      <m:ParentFolderIds><t:DistinguishedFolderId Id="calendar"/></m:ParentFolderIds>
    </m:FindItem>`;

const xml = ewsRequest(soap);

const respClass = xml.match(/ResponseClass="([^"]*)"/);
if (respClass && respClass[1] === 'Error') {
  const msg = extractOne(xml, 'MessageText') || 'Unknown error';
  console.error(JSON.stringify({ error: msg }));
  process.exit(1);
}

const items = extractAll(xml, 'CalendarItem');
const result = items.map(item => ({
  subject: extractOne(item, 'Subject') || '',
  start: extractOne(item, 'Start') || '',
  end: extractOne(item, 'End') || '',
  location: extractOne(item, 'Location') || '',
  organizer: extractOne(item, 'Name') || '',
}));

console.log(JSON.stringify(result, null, 2));
