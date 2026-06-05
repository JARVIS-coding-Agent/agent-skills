import { ewsRequest, extractOne, parseArgs, escapeXml, getConfig } from './_lib.mjs';

const args = parseArgs(process.argv);
if (!args.to || !args.subject || !args.body) {
  console.error('Usage: --to <email> --subject "..." --body "..." [--cc <email>]');
  process.exit(1);
}

const { email } = getConfig();

const toRecipients = args.to.split(',').map(e =>
  `<t:Mailbox><t:EmailAddress>${escapeXml(e.trim())}</t:EmailAddress></t:Mailbox>`
).join('');

const ccBlock = args.cc
  ? `<t:CcRecipients>${args.cc.split(',').map(e => `<t:Mailbox><t:EmailAddress>${escapeXml(e.trim())}</t:EmailAddress></t:Mailbox>`).join('')}</t:CcRecipients>`
  : '';

const soap = `
    <m:CreateItem MessageDisposition="SendAndSaveCopy">
      <m:SavedItemFolderId><t:DistinguishedFolderId Id="sentitems"/></m:SavedItemFolderId>
      <m:Items>
        <t:Message>
          <t:Subject>${escapeXml(args.subject)}</t:Subject>
          <t:Body BodyType="Text">${escapeXml(args.body)}</t:Body>
          <t:ToRecipients>${toRecipients}</t:ToRecipients>
          ${ccBlock}
          <t:From><t:Mailbox><t:EmailAddress>${escapeXml(email)}</t:EmailAddress></t:Mailbox></t:From>
        </t:Message>
      </m:Items>
    </m:CreateItem>`;

const xml = ewsRequest(soap);

const respClass = xml.match(/ResponseClass="([^"]*)"/);
if (respClass && respClass[1] === 'Error') {
  const msg = extractOne(xml, 'MessageText') || 'Unknown error';
  console.error(JSON.stringify({ error: msg }));
  process.exit(1);
}

console.log(JSON.stringify({ success: true, to: args.to, subject: args.subject }));
