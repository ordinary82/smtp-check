const config = require('../config');

/**
 * Parse the return address from a recipient like:
 *   check-auth-user=example.com@smtpcheck.example.com
 * Returns "user@example.com" or null if invalid.
 */
function parseReturnAddress(recipient) {
  const lower = recipient.toLowerCase();
  const suffix = `@${config.SMTP_DOMAIN.toLowerCase()}`;

  if (!lower.endsWith(suffix)) return null;

  const local = recipient.slice(0, -suffix.length);
  if (!local.toLowerCase().startsWith('check-auth-')) return null;

  const encoded = local.slice('check-auth-'.length);
  const lastEq = encoded.lastIndexOf('=');
  if (lastEq < 1) return null;

  const address = encoded.slice(0, lastEq) + '@' + encoded.slice(lastEq + 1);

  // Basic validation
  const parts = address.split('@');
  if (parts.length !== 2 || !parts[0] || !parts[1] || !parts[1].includes('.')) {
    return null;
  }

  return address;
}

module.exports = { parseReturnAddress };
