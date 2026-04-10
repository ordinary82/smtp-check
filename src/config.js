require('dotenv').config();

module.exports = {
  SMTP_PORT: parseInt(process.env.SMTP_PORT, 10) || 25,
  SMTP_DOMAIN: process.env.SMTP_DOMAIN || 'smtpcheck.example.com',
  WEB_PORT: parseInt(process.env.WEB_PORT, 10) || 3000,
  SPAMD_HOST: process.env.SPAMD_HOST || 'spamassassin',
  SPAMD_PORT: parseInt(process.env.SPAMD_PORT, 10) || 783,
  OUTBOUND_SMTP_HOST: process.env.OUTBOUND_SMTP_HOST || 'localhost',
  OUTBOUND_SMTP_PORT: parseInt(process.env.OUTBOUND_SMTP_PORT, 10) || 587,
  OUTBOUND_SMTP_USER: process.env.OUTBOUND_SMTP_USER || '',
  OUTBOUND_SMTP_PASS: process.env.OUTBOUND_SMTP_PASS || '',
  FROM_ADDRESS: process.env.FROM_ADDRESS || 'noreply@smtpcheck.example.com',
  DB_PATH: process.env.DB_PATH || './data/smtpcheck.db',
};
