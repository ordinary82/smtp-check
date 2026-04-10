CREATE TABLE IF NOT EXISTS checks (
  id             TEXT PRIMARY KEY,
  return_address TEXT NOT NULL,
  remote_ip      TEXT NOT NULL,
  helo           TEXT,
  mail_from      TEXT NOT NULL,
  subject        TEXT,
  message_id     TEXT,
  checked_at     TEXT NOT NULL DEFAULT (datetime('now')),

  spf_result     TEXT,
  spf_domain     TEXT,
  spf_record     TEXT,

  dkim_result    TEXT,
  dmarc_result   TEXT,
  dmarc_domain   TEXT,
  dmarc_policy   TEXT,
  dmarc_record   TEXT,

  arc_result     TEXT,

  spam_score     REAL,
  spam_threshold REAL,
  spam_is_spam   INTEGER,
  spam_rules     TEXT,

  report_text    TEXT,
  raw_headers    TEXT
);

CREATE INDEX IF NOT EXISTS idx_checks_checked_at ON checks(checked_at DESC);
