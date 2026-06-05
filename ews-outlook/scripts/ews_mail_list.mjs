import { ewsRequest, extractAll, extractOne, extractAttr, parseArgs, escapeXml } from './_lib.mjs';

const args = parseArgs(process.argv);
const top = args.top || '10';

// Build restriction filter
let restriction = '';
const conditions = [];
if (args.from) conditions.push(`<t:IsGreaterThanOrEqualTo><t:FieldURI FieldURI="item:DateTimeReceived"/><t:FieldURIOrConstant><t:Constant Value="${escapeXml(args.from)}"/></t:FieldURIOrConstant></t:IsGreaterThanOrEqualTo>`);
if (args.to) conditions.push(`<t:IsLessThan><t:FieldURI FieldURI="item:DateTimeReceived"/><t:FieldURIOrConstant><t:Constant Value="${escapeXml(args.to)}"/></t:FieldURIOrConstant></t:IsLessThan>`);
if (args.subject) conditions.push(`<t:Contains ContainmentMode="Substring" ContainmentComparison="IgnoreCase"><t:FieldURI FieldURI="item:Subject"/><t:Constant Value="${escapeXml(args.subject)}"/></t:Contains>`);
if (args.sender) conditions.push(`<t:Contains ContainmentMode="Substring" ContainmentComparison="IgnoreCase"><t:FieldURI FieldURI="message:From"/><t:Constant Value="${escapeXml(args.sender)}"/></t:Contains>`);

if (conditions.length === 1) restriction = `<m:Restriction>${conditions[0]}</m:Restriction>`;
else if (conditions.length > 1) restriction = `<m:Restriction><t:And>${conditions.join('')}</t:And></m:Restriction>`;

const soap = `
    <m:FindItem Traversal="Shallow">
      <m:ItemShape>
        <t:BaseShape>Default</t:BaseShape>
        <t:AdditionalProperties>
          <t:FieldURI FieldURI="item:Subject"/>
          <t:FieldURI FieldURI="item:DateTimeReceived"/>
          <t:FieldURI FieldURI="message:From"/>
          <t:FieldURI FieldURI="item:Preview"/>
        </t:AdditionalProperties>
      </m:ItemShape>
      <m:IndexedPageItemView MaxEntriesReturned="${escapeXml(top)}" Offset="0" BasePoint="Beginning"/>
      ${restriction}
      <m:SortOrder>
        <t:FieldOrder Order="Descending"><t:FieldURI FieldURI="item:DateTimeReceived"/></t:FieldOrder>
      </m:SortOrder>
      <m:ParentFolderIds><t:DistinguishedFolderId Id="inbox"/></m:ParentFolderIds>
    </m:FindItem>`;

const xml = ewsRequest(soap);

// Check for error
const respClass = xml.match(/ResponseClass="([^"]*)"/);
if (respClass && respClass[1] === 'Error') {
  const msg = extractOne(xml, 'MessageText') || 'Unknown error';
  console.error(JSON.stringify({ error: msg }));
  process.exit(1);
}

// Parse messages
const messages = extractAll(xml, 'Message');
const result = messages.map(m => ({
  subject: extractOne(m, 'Subject') || '',
  from: extractOne(m, 'Name') || extractOne(m, 'EmailAddress') || '',
  received: extractOne(m, 'DateTimeReceived') || '',
  preview: (extractOne(m, 'Preview') || '').slice(0, 120),
}));

console.log(JSON.stringify(result, null, 2));
