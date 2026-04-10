# SMTP Check

An email authentication verification service inspired by [Port25's verifier](https://postmarkapp.com/blog/port25s-authentication-and-spam-assassin-tool). Send a test email and receive a detailed report on SPF, DKIM, DMARC, ARC authentication and SpamAssassin scoring.

## How It Works

Send a test email to:

```
check-auth-YOU=yourdomain.com@smtpcheck.example.com
```

Where `YOU=yourdomain.com` is your return address with `@` replaced by `=`. The service will:

1. Receive your email via SMTP
2. Run SPF, DKIM, DMARC, and ARC authentication checks
3. Score the message with SpamAssassin
4. Email you a detailed report
5. Store the result for viewing in the web UI

## Quick Start

```bash
cp .env.example .env
# Edit .env with your domain and SMTP relay settings
docker compose up -d
```

## DNS Setup

Point an MX record for your check domain to the server running this service:

```
smtpcheck.example.com.  MX  10  your-server.example.com.
```

Set up SPF and DKIM for the check domain so outbound reply emails are properly authenticated.

## Web UI

Visit `http://your-server:3000` to browse recent check results.

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `SMTP_PORT` | `25` | Inbound SMTP listen port |
| `SMTP_DOMAIN` | `smtpcheck.example.com` | Domain this service receives mail on |
| `WEB_PORT` | `3000` | Web UI listen port |
| `SPAMD_HOST` | `spamassassin` | SpamAssassin daemon hostname |
| `SPAMD_PORT` | `783` | SpamAssassin daemon port |
| `OUTBOUND_SMTP_HOST` | `smtp.example.com` | SMTP relay for sending reports |
| `OUTBOUND_SMTP_PORT` | `587` | SMTP relay port |
| `OUTBOUND_SMTP_USER` | | SMTP relay username |
| `OUTBOUND_SMTP_PASS` | | SMTP relay password |
| `FROM_ADDRESS` | `noreply@smtpcheck.example.com` | Sender address for report emails |
| `DB_PATH` | `./data/smtpcheck.db` | SQLite database file path |

## Architecture

```
SMTP Inbound (port 25)
    │
    ▼
Address Parser ──► Validate & decode return address
    │
    ▼
┌───────────────────────┐
│  Parallel Checks      │
│  ├─ mailauth (SPF,    │
│  │   DKIM, DMARC, ARC)│
│  └─ SpamAssassin      │
└───────────┬───────────┘
            ▼
    Report Generator
    ├──► Email reply (SMTP out)
    ├──► SQLite (persist)
    └──► Web UI (Express)
```

## Development

```bash
npm install
npm run dev
```

Run SpamAssassin separately or use Docker Compose. The service gracefully handles SpamAssassin being unavailable.
