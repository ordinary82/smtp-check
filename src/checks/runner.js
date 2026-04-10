const { v4: uuidv4 } = require('uuid');
const { simpleParser } = require('mailparser');
const mailauth = require('./mailauth');
const spamassassin = require('./spamassassin');

async function runAllChecks(rawMessage, session) {
  const id = uuidv4();
  const returnAddress = session.returnAddress;
  const remoteIP = session.remoteAddress;
  const heloHostname = session.hostNameAppearsAs || session.clientHostname || '';
  const mailFrom = session.envelope?.mailFrom?.address || '';

  const parsed = await simpleParser(rawMessage);

  const [authResult, spamResult] = await Promise.all([
    mailauth.check(rawMessage, remoteIP, heloHostname, mailFrom),
    spamassassin.check(rawMessage),
  ]);

  return {
    id,
    returnAddress,
    remoteIP,
    heloHostname,
    mailFrom,
    subject: parsed.subject || '(no subject)',
    messageId: parsed.messageId || '',
    date: new Date().toISOString(),
    rawHeaders: parsed.headerLines
      ? parsed.headerLines.map((h) => h.line).join('\r\n')
      : '',
    auth: authResult,
    spam: spamResult,
  };
}

module.exports = { runAllChecks };
