# Zeno — Multi-tenant AI Chatbot SaaS

Embed a branded AI chatbot on any website with a single `<script>` tag. Onboard a new client in ~15 minutes.

## Architecture

```
widget/      React + Vite IIFE bundle  →  chatbot.js  (served as static file)
supabase/    Edge Function (Deno)       →  /functions/v1/chat
admin/       Next.js 14 dashboard       →  /clients  (CRUD + message history)
```

---

## Prerequisites

- [Node.js 18+](https://nodejs.org)
- [Supabase CLI](https://supabase.com/docs/guides/cli) (`npm i -g supabase`)
- An [Anthropic API key](https://console.anthropic.com)

---

## 1. Start Supabase locally

```bash
supabase start
```

This starts Postgres on port 54322, the API on 54321, and Studio on 54323.

Run the migration:

```bash
supabase db push
# or
supabase migration up
```

This creates the `clients` and `messages` tables and inserts the seed "Test Dealership" client.

After `supabase start`, note the output — you'll need:
- **API URL** (usually `http://localhost:54321`)
- **anon key**
- **service_role key**

---

## 2. Configure environment variables

### supabase/functions/chat/.env
```
ANTHROPIC_API_KEY=sk-ant-...
SUPABASE_URL=http://localhost:54321
SUPABASE_SERVICE_ROLE_KEY=<service_role_key>
```

### admin/.env.local
```
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon_key>
SUPABASE_SERVICE_ROLE_KEY=<service_role_key>
NEXT_PUBLIC_CDN_URL=http://localhost:3000
```

### widget/.env
```
VITE_API_URL=http://localhost:54321
```

---

## 3. Run the Edge Function locally

```bash
supabase functions serve chat --env-file supabase/functions/chat/.env
```

---

## 4. Build the widget

```bash
cd widget
npm install
npm run build
```

Output: `widget/dist/chatbot.js`

Copy the bundle to the admin's public folder so it's served as a static file:

```bash
cp widget/dist/chatbot.js admin/public/chatbot.js
```

### Dev mode (hot reload, not IIFE)

```bash
cd widget
npm run dev
```

---

## 5. Run the admin dashboard

```bash
cd admin
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/clients`.

---

## 6. Test the widget

After running the migration, the seed creates a client called **Test Dealership**. From the admin `/clients` page, click **Get embed code** to get its UUID, then drop this into any HTML file:

```html
<!DOCTYPE html>
<html>
<body>
  <h1>Test page</h1>
  <script src="http://localhost:3000/chatbot.js" data-client-id="<UUID-FROM-ADMIN>" async></script>
</body>
</html>
```

Open the file in a browser — the chat bubble appears in the bottom-right corner.

---

## 7. Deploy

### Edge Function

```bash
supabase functions deploy chat --project-ref <your-project-ref>
```

Set secrets on the remote project:

```bash
supabase secrets set ANTHROPIC_API_KEY=sk-ant-... --project-ref <ref>
```

### Admin (Vercel)

```bash
cd admin
npx vercel
```

Set environment variables in the Vercel dashboard to match `admin/.env.local`.

### Widget CDN

Build the widget and upload `chatbot.js` to your CDN or drop it in `admin/public/`. Update `NEXT_PUBLIC_CDN_URL` to your production domain.

---

## Onboarding a new client (15-minute flow)

1. Open `/clients/new` in the admin dashboard
2. Fill in name, system prompt, greeting, brand color, and allowed domains
3. Click **Create client**
4. On the edit page, click **Get embed code**
5. Send the `<script>` snippet to the client — done

---

## Production checklist (before going live)

- [ ] **Add auth to the admin dashboard** — currently unauthenticated. Use [Supabase Auth](https://supabase.com/docs/guides/auth) with email/password or OAuth.
- [ ] **Tighten CORS** — the Edge Function already checks `allowed_domains` per client; make sure every production client has domains set.
- [ ] **Enable RLS on the `messages` table** — currently only the service role key (used server-side) can read messages. Add row-level security policies so the anon key cannot read other clients' data.
- [ ] **Rate limiting** — add request rate limiting at the Edge Function or via Supabase's built-in rate limiting to prevent abuse.
- [ ] **Rotate keys** — never commit `.env.local` or `supabase/functions/chat/.env` to version control.
