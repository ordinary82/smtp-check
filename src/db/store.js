const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const config = require('../config');

let db;

function init() {
  db = new Database(config.DB_PATH);
  db.pragma('journal_mode = WAL');
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  db.exec(schema);
}

function insert(result, reportText) {
  const stmt = db.prepare(`
    INSERT INTO checks (
      id, return_address, remote_ip, helo, mail_from, subject, message_id,
      spf_result, spf_domain, spf_record,
      dkim_result, dmarc_result, dmarc_domain, dmarc_policy, dmarc_record,
      arc_result, spam_score, spam_threshold, spam_is_spam, spam_rules,
      report_text, raw_headers
    ) VALUES (
      @id, @return_address, @remote_ip, @helo, @mail_from, @subject, @message_id,
      @spf_result, @spf_domain, @spf_record,
      @dkim_result, @dmarc_result, @dmarc_domain, @dmarc_policy, @dmarc_record,
      @arc_result, @spam_score, @spam_threshold, @spam_is_spam, @spam_rules,
      @report_text, @raw_headers
    )
  `);

  stmt.run({
    id: result.id,
    return_address: result.returnAddress,
    remote_ip: result.remoteIP,
    helo: result.heloHostname,
    mail_from: result.mailFrom,
    subject: result.subject,
    message_id: result.messageId,
    spf_result: result.auth.spf.result,
    spf_domain: result.auth.spf.domain,
    spf_record: result.auth.spf.record,
    dkim_result: JSON.stringify(result.auth.dkim),
    dmarc_result: result.auth.dmarc.result,
    dmarc_domain: result.auth.dmarc.domain,
    dmarc_policy: result.auth.dmarc.policy,
    dmarc_record: result.auth.dmarc.record,
    arc_result: result.auth.arc.result,
    spam_score: result.spam.score,
    spam_threshold: result.spam.threshold,
    spam_is_spam: result.spam.isSpam ? 1 : 0,
    spam_rules: JSON.stringify(result.spam.rules),
    report_text: reportText,
    raw_headers: result.rawHeaders,
  });
}

function list(limit = 50) {
  return db
    .prepare(
      `SELECT id, mail_from, subject, checked_at, spf_result, dkim_result,
              dmarc_result, arc_result, spam_score, spam_is_spam
       FROM checks ORDER BY checked_at DESC LIMIT ?`
    )
    .all(limit);
}

function getById(id) {
  return db.prepare('SELECT * FROM checks WHERE id = ?').get(id);
}

function cleanup(days = 30) {
  db.prepare(`DELETE FROM checks WHERE checked_at < datetime('now', '-' || ? || ' days')`).run(days);
}

module.exports = { init, insert, list, getById, cleanup };
