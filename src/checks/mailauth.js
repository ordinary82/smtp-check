const { authenticate } = require('mailauth');
const config = require('../config');

async function check(rawMessage, ip, helo, mailFrom) {
  const result = await authenticate(rawMessage, {
    ip,
    helo,
    sender: mailFrom,
    mta: config.SMTP_DOMAIN,
  });

  return {
    spf: {
      result: result.spf?.status?.result || 'none',
      comment: result.spf?.status?.comment || '',
      domain: result.spf?.domain || '',
      record: result.spf?.txt || '',
    },
    dkim: (result.dkim?.results || []).map((d) => ({
      result: d.status?.result || 'none',
      comment: d.status?.comment || '',
      selector: d.selector || '',
      domain: d.signingDomain || '',
    })),
    dmarc: {
      result: result.dmarc?.status?.result || 'none',
      comment: result.dmarc?.status?.comment || '',
      domain: result.dmarc?.domain || '',
      record: result.dmarc?.txt || '',
      policy: result.dmarc?.policy || '',
    },
    arc: {
      result: result.arc?.status?.result || 'none',
      comment: result.arc?.status?.comment || '',
    },
    headers: result.headers || '',
  };
}

module.exports = { check };
