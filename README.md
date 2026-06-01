# Secure Record Viewer

Token-gated viewer for exposing selected records from a server-side record source without sharing source credentials with end users.

The app is built with Next.js and Supabase. It is useful when operators, partners, or clients need read-only access to a narrow slice of records but should not receive full admin access to the source system.

## How It Works

```text
User -> /login?token=...
  -> POST /api/auth
      -> decrypt token
      -> verify token row in Supabase
      -> set httpOnly session cookie
  -> /dashboard
      -> fetch allowed records server-side
      -> render configured columns only
```

## Security Model

- Source API credentials stay server-side.
- Access tokens are encrypted and can be revoked in Supabase.
- The browser receives only filtered record data.
- The session cookie is `httpOnly`, `sameSite=lax`, and `secure` in production.

## Quick Start

```bash
git clone https://github.com/Wallens11/secure-record-viewer.git
cd secure-record-viewer
pnpm install
cp .env.example .env.local
cp viewer.config.example.json viewer.config.json
pnpm dev
```

Generate an encryption key:

```bash
pnpm generate-key
```

Paste the generated value as `SECURE_RECORD_VIEWER_TOKEN_ENCRYPTION_KEY`.

## Source API Contract

This public template expects a generic record API shape:

```text
GET /collections/:collectionId/records?query=...
GET /collections/:collectionId/records/:recordId
```

List responses can return either an array directly or `{ "records": [...] }`. Fields may be plain values or `{ "value": ... }` objects.

## Supabase Table

Run the migration in `supabase/migrations/001_secure_record_viewer_tokens.sql`.

Token rows look like this:

```sql
insert into secure_record_viewer_tokens (user_id, app_id, label, expires_at)
values ('user-123', 'customers', 'Demo Customer', now() + interval '90 days');
```

## Issue a Token

```typescript
import { encryptToken } from "@/src/lib/token"

const token = encryptToken(JSON.stringify({
  userId: "user-123",
  appId: "customers",
  expiresAt: Date.now() + 90 * 24 * 60 * 60 * 1000,
}))

console.log(`https://your-viewer.example.com/login?token=${token}`)
```

## Viewer Config

`viewer.config.json` is gitignored because real field names can reveal business schema.

```json
{
  "apps": [
    {
      "id": "customers",
      "label": "Customer Records",
      "defaultQuery": "status = \"active\"",
      "columns": [
        { "fieldCode": "externalCustomerId", "label": "Customer ID" },
        { "fieldCode": "displayName", "label": "Name" },
        { "fieldCode": "status", "label": "Status" }
      ]
    }
  ]
}
```

## Environment

| Variable | Required | Purpose |
|---|---:|---|
| `SOURCE_API_BASE_URL` | yes | Base URL for the record source API |
| `SOURCE_API_TOKEN` | usually | Bearer token for the source API |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | Server-only key for token validation |
| `SECURE_RECORD_VIEWER_TOKEN_ENCRYPTION_KEY` | yes | 32-byte hex key for token encryption |

## License

MIT
