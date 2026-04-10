const config = require('../config');

function generate(result) {
  const lines = [];

  lines.push('==========================================================');
  lines.push('SMTP Check - Email Authentication Report');
  lines.push('==========================================================');
  lines.push('This message is an automated response to the test email');
  lines.push(`you sent to check-auth-...@${config.SMTP_DOMAIN}.`);
  lines.push('==========================================================');
  lines.push('');
  lines.push(`Tested on:   ${result.date}`);
  lines.push(`Source IP:    ${result.remoteIP}`);
  lines.push(`HELO:        ${result.heloHostname}`);
  lines.push(`MAIL FROM:   ${result.mailFrom}`);
  lines.push(`Message-ID:  ${result.messageId}`);
  lines.push(`Subject:     ${result.subject}`);
  lines.push('');
  lines.push('==========================================================');
  lines.push('Summary of Results');
  lines.push('==========================================================');
  lines.push(`SPF check:          ${result.auth.spf.result}`);
  lines.push(`DKIM check:         ${formatDkimSummary(result.auth.dkim)}`);
  lines.push(`DMARC check:        ${result.auth.dmarc.result}`);
  lines.push(`ARC check:          ${result.auth.arc.result}`);
  lines.push(`SpamAssassin check: ${formatSpamSummary(result.spam)}`);
  lines.push('');
  lines.push('==========================================================');
  lines.push('Details');
  lines.push('==========================================================');

  // SPF
  lines.push('');
  lines.push('----------------------------------------------------------');
  lines.push('SPF Results');
  lines.push('----------------------------------------------------------');
  lines.push(`Result:       ${result.auth.spf.result}`);
  lines.push(`Domain:       ${result.auth.spf.domain}`);
  lines.push(`Details:      ${result.auth.spf.comment}`);
  lines.push(`DNS Record:   ${result.auth.spf.record}`);

  // DKIM
  lines.push('');
  lines.push('----------------------------------------------------------');
  lines.push('DKIM Results');
  lines.push('----------------------------------------------------------');
  if (result.auth.dkim.length === 0) {
    lines.push('No DKIM signatures found.');
  } else {
    result.auth.dkim.forEach((d, i) => {
      if (i > 0) lines.push('');
      lines.push(`Signature ${i + 1}:`);
      lines.push(`  Result:       ${d.result}`);
      lines.push(`  Domain:       ${d.domain}`);
      lines.push(`  Selector:     ${d.selector}`);
      lines.push(`  Details:      ${d.comment}`);
    });
  }

  // DMARC
  lines.push('');
  lines.push('----------------------------------------------------------');
  lines.push('DMARC Results');
  lines.push('----------------------------------------------------------');
  lines.push(`Result:       ${result.auth.dmarc.result}`);
  lines.push(`Domain:       ${result.auth.dmarc.domain}`);
  lines.push(`Policy:       ${result.auth.dmarc.policy}`);
  lines.push(`Details:      ${result.auth.dmarc.comment}`);
  lines.push(`DNS Record:   ${result.auth.dmarc.record}`);

  // ARC
  lines.push('');
  lines.push('----------------------------------------------------------');
  lines.push('ARC Results');
  lines.push('----------------------------------------------------------');
  lines.push(`Result:       ${result.auth.arc.result}`);
  lines.push(`Details:      ${result.auth.arc.comment}`);

  // SpamAssassin
  lines.push('');
  lines.push('----------------------------------------------------------');
  lines.push('SpamAssassin Results');
  lines.push('----------------------------------------------------------');
  if (result.spam.score === null) {
    lines.push(`Status:       ${result.spam.report}`);
  } else {
    lines.push(`Spam Score:   ${result.spam.score} / ${result.spam.threshold}`);
    lines.push(`Result:       ${result.spam.isSpam ? 'SPAM' : 'HAM (not spam)'}`);
    lines.push('');
    if (result.spam.rules.length > 0) {
      lines.push('Rules Hit:');
      lines.push(`  ${'Score'.padEnd(8)}${'Rule Name'.padEnd(26)}Description`);
      lines.push(`  ${'-----'.padEnd(8)}${'----------------------'.padEnd(26)}${'----------------------------------'}`);
      for (const rule of result.spam.rules) {
        const scoreStr = String(rule.score).padEnd(8);
        const nameStr = rule.name.padEnd(26);
        lines.push(`  ${scoreStr}${nameStr}${rule.description}`);
      }
    }
  }

  // Original headers
  lines.push('');
  lines.push('----------------------------------------------------------');
  lines.push('Original Message Headers');
  lines.push('----------------------------------------------------------');
  lines.push(result.rawHeaders);

  lines.push('');
  lines.push('==========================================================');
  lines.push('End of Report');
  lines.push('==========================================================');
  lines.push(`Web report: http://localhost:${config.WEB_PORT}/check/${result.id}`);

  return lines.join('\n');
}

function formatDkimSummary(dkimResults) {
  if (dkimResults.length === 0) return 'none (no signatures)';
  return dkimResults.map((d) => d.result).join(', ');
}

function formatSpamSummary(spam) {
  if (spam.score === null) return spam.report;
  return `${spam.isSpam ? 'spam' : 'ham'} (score: ${spam.score})`;
}

module.exports = { generate };
