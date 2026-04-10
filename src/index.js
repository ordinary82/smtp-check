require('dotenv').config();

const config = require('./config');
const store = require('./db/store');
const { createServer } = require('./smtp/server');
const sender = require('./mail/sender');
const webApp = require('./web/app');

// Initialize database
store.init();

// Initialize outbound mail
sender.init();

// Start SMTP server
const smtpServer = createServer();
smtpServer.listen(config.SMTP_PORT, () => {
  console.log(`SMTP server listening on port ${config.SMTP_PORT}`);
  console.log(`Receiving mail for: ${config.SMTP_DOMAIN}`);
});

smtpServer.on('error', (err) => {
  console.error('SMTP server error:', err);
});

// Start web UI
webApp.listen(config.WEB_PORT, '0.0.0.0', () => {
  console.log(`Web UI at http://0.0.0.0:${config.WEB_PORT}`);
});

// Cleanup old checks daily
setInterval(() => {
  try {
    store.cleanup(30);
  } catch (err) {
    console.error('Cleanup error:', err);
  }
}, 24 * 60 * 60 * 1000);
