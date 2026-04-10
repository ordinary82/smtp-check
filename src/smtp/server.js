const { SMTPServer } = require('smtp-server');
const { parseReturnAddress } = require('./address-parser');
const runner = require('../checks/runner');
const store = require('../db/store');
const sender = require('../mail/sender');
const generator = require('../report/generator');
const config = require('../config');

function createServer() {
  const server = new SMTPServer({
    name: config.SMTP_DOMAIN,
    banner: `SMTP Check - Email Authentication Verifier`,
    disabledCommands: ['AUTH'],
    authOptional: true,
    size: 15 * 1024 * 1024, // 15 MB max

    onRcptTo(address, session, callback) {
      const returnAddress = parseReturnAddress(address.address);
      if (!returnAddress) {
        return callback(new Error('Invalid recipient. Use: check-auth-USER=DOMAIN@' + config.SMTP_DOMAIN));
      }
      session.returnAddress = returnAddress;
      callback();
    },

    onData(stream, session, callback) {
      const chunks = [];
      stream.on('data', (chunk) => chunks.push(chunk));
      stream.on('end', () => {
        const rawMessage = Buffer.concat(chunks);
        callback(); // Accept the message immediately

        processMessage(rawMessage, session).catch((err) => {
          console.error('Processing failed:', err);
        });
      });
    },
  });

  return server;
}

async function processMessage(rawMessage, session) {
  const result = await runner.runAllChecks(rawMessage, session);
  const reportText = generator.generate(result);

  store.insert(result, reportText);

  try {
    await sender.sendReport(result, reportText);
    console.log(`Report sent to ${result.returnAddress} (check ${result.id})`);
  } catch (err) {
    console.error(`Failed to send report to ${result.returnAddress}:`, err.message);
  }
}

module.exports = { createServer };
