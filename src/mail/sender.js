const nodemailer = require('nodemailer');
const config = require('../config');

let transporter;

function init() {
  const opts = {
    host: config.OUTBOUND_SMTP_HOST,
    port: config.OUTBOUND_SMTP_PORT,
    secure: config.OUTBOUND_SMTP_PORT === 465,
  };

  if (config.OUTBOUND_SMTP_USER) {
    opts.auth = {
      user: config.OUTBOUND_SMTP_USER,
      pass: config.OUTBOUND_SMTP_PASS,
    };
  }

  transporter = nodemailer.createTransport(opts);
}

async function sendReport(result, reportText) {
  await transporter.sendMail({
    from: config.FROM_ADDRESS,
    to: result.returnAddress,
    subject: `SMTP Check Report for ${result.mailFrom}`,
    text: reportText,
  });
}

module.exports = { init, sendReport };
