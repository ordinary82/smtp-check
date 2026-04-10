const net = require('net');
const config = require('../config');

function check(rawMessage) {
  return new Promise((resolve) => {
    const msgBytes = Buffer.isBuffer(rawMessage) ? rawMessage : Buffer.from(rawMessage);
    let response = '';

    const socket = net.createConnection(config.SPAMD_PORT, config.SPAMD_HOST);

    socket.on('connect', () => {
      socket.write(`REPORT SPAMC/1.5\r\nContent-length: ${msgBytes.length}\r\n\r\n`);
      socket.write(msgBytes);
      socket.end();
    });

    socket.on('data', (chunk) => {
      response += chunk.toString();
    });

    socket.on('end', () => {
      resolve(parseSpamResponse(response));
    });

    socket.on('error', (err) => {
      console.error('SpamAssassin connection error:', err.message);
      resolve({
        score: null,
        threshold: null,
        isSpam: false,
        rules: [],
        report: 'SpamAssassin unavailable',
      });
    });

    socket.setTimeout(30000, () => {
      socket.destroy();
      resolve({
        score: null,
        threshold: null,
        isSpam: false,
        rules: [],
        report: 'SpamAssassin timed out',
      });
    });
  });
}

function parseSpamResponse(response) {
  const lines = response.split(/\r?\n/);
  let score = null;
  let threshold = null;
  let isSpam = false;
  const rules = [];
  let inReport = false;
  let reportLines = [];

  for (const line of lines) {
    // Parse the Spam: header line
    const spamMatch = line.match(/^Spam:\s*(True|False|Yes|No)\s*;\s*([\d.-]+)\s*\/\s*([\d.-]+)/i);
    if (spamMatch) {
      isSpam = spamMatch[1].toLowerCase() === 'true' || spamMatch[1].toLowerCase() === 'yes';
      score = parseFloat(spamMatch[2]);
      threshold = parseFloat(spamMatch[3]);
      continue;
    }

    // Detect start of report body (after blank line following headers)
    if (!inReport && line.trim() === '' && score !== null) {
      inReport = true;
      continue;
    }

    if (inReport) {
      reportLines.push(line);

      // Parse rule lines: score  RULE_NAME  Description
      const ruleMatch = line.match(/^\s*(-?[\d.]+)\s+(\S+)\s+(.*)/);
      if (ruleMatch) {
        rules.push({
          score: parseFloat(ruleMatch[1]),
          name: ruleMatch[2],
          description: ruleMatch[3].trim(),
        });
      }
    }
  }

  return {
    score,
    threshold,
    isSpam,
    rules,
    report: reportLines.join('\n').trim() || response,
  };
}

module.exports = { check };
