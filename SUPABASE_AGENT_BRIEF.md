# Agent Brief: Supabase Setup for Ravintola Pripoli

You are setting up the Supabase backend for a Finnish restaurant website. The code is already
written and fully tested — your job is to use your Supabase MCP connector to provision the
database, then write the resulting credentials into the correct env files so the site goes live.

## Project layout

```
e:\claude projects\New folder\          ← root (Express/Node site, port 3000)
  server.js                             ← Express server, needs SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
  .env                                  ← already has GROQ_API_KEY; add Supabase vars here
  components/lunch.jsx                  ← fetches /api/menu/current → falls back to static
  supabase/migrations/001_schema.sql    ← the schema to run (reference only — use MCP, not file)

e:\claude projects\New folder\admin\    ← Next.js 14 admin app (port 3001)
  .env.local                            ← DOES NOT EXIST YET — you must create it
  app/                                  ← App Router pages
  components/                           ← Admin UI components
  lib/supabase/server.ts                ← uses SUPABASE_SERVICE_ROLE_KEY + NEXT_PUBLIC_* vars
  lib/supabase/client.ts                ← uses NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY
```

---

## Step 1 — Create or select the Supabase project

Use MCP to check if a project exists for Ravintola Pripoli. If not, create one. Pick a region
close to Finland (eu-central-1 / Frankfurt or eu-north-1 / Stockholm).

---

## Step 2 — Run the database schema

Execute the following SQL via MCP (use the SQL editor / run_query tool). Run it exactly as written:

```sql
-- Ravintola Pripoli — Supabase schema

-- ── weekly_menus ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS weekly_menus (
  id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  week_start  DATE    NOT NULL UNIQUE,
  published   BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── menu_days ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS menu_days (
  id           UUID     PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id      UUID     NOT NULL REFERENCES weekly_menus(id) ON DELETE CASCADE,
  day_of_week  SMALLINT NOT NULL CHECK (day_of_week BETWEEN 1 AND 5),
  date         DATE     NOT NULL,
  UNIQUE (menu_id, day_of_week)
);

-- ── menu_items ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS menu_items (
  id          UUID     PRIMARY KEY DEFAULT gen_random_uuid(),
  day_id      UUID     NOT NULL REFERENCES menu_days(id) ON DELETE CASCADE,
  type        TEXT     NOT NULL CHECK (type IN ('soup','main','dessert')),
  name        TEXT     NOT NULL,
  description TEXT,
  price       NUMERIC(6,2),
  is_featured BOOLEAN  NOT NULL DEFAULT false,
  image_url   TEXT,
  sort_order  SMALLINT NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── item_allergens ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS item_allergens (
  item_id UUID NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
  code    TEXT NOT NULL CHECK (code IN ('G','L','M','VE','VEG')),
  PRIMARY KEY (item_id, code)
);

-- ── settings ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS settings (
  key        TEXT  PRIMARY KEY,
  value      JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── chatbot_logs ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS chatbot_logs (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID REFERENCES auth.users(id),
  prompt         TEXT NOT NULL,
  parsed_action  JSONB,
  confirmed      BOOLEAN NOT NULL DEFAULT false,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── updated_at trigger ────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

CREATE TRIGGER weekly_menus_updated_at
  BEFORE UPDATE ON weekly_menus
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER settings_updated_at
  BEFORE UPDATE ON settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── RLS ───────────────────────────────────────────────────────────────────────
ALTER TABLE weekly_menus   ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_days      ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items     ENABLE ROW LEVEL SECURITY;
ALTER TABLE item_allergens ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings       ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_logs   ENABLE ROW LEVEL SECURITY;

-- Public reads published data
CREATE POLICY "public_read_menus" ON weekly_menus
  FOR SELECT USING (published = true);

CREATE POLICY "public_read_days" ON menu_days
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM weekly_menus WHERE id = menu_id AND published = true)
  );

CREATE POLICY "public_read_items" ON menu_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM menu_days md
      JOIN weekly_menus wm ON wm.id = md.menu_id
      WHERE md.id = day_id AND wm.published = true
    )
  );

CREATE POLICY "public_read_allergens" ON item_allergens
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM menu_items mi
      JOIN menu_days md ON md.id = mi.day_id
      JOIN weekly_menus wm ON wm.id = md.menu_id
      WHERE mi.id = item_id AND wm.published = true
    )
  );

CREATE POLICY "public_read_settings" ON settings FOR SELECT USING (true);

-- Authenticated admins can do everything
CREATE POLICY "admin_all_menus"     ON weekly_menus   FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_days"      ON menu_days      FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_items"     ON menu_items     FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_allergens" ON item_allergens FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_settings"  ON settings       FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_logs"      ON chatbot_logs   FOR ALL USING (auth.role() = 'authenticated');

-- ── Default settings ──────────────────────────────────────────────────────────
INSERT INTO settings (key, value) VALUES
  ('lunch_hours',       '"10:30–13:30"'),
  ('lunch_price_main',  '13.20'),
  ('lunch_price_soup',  '9.00'),
  ('restaurant_phone',  '"044 249 1816"'),
  ('restaurant_email',  '"ravintola@ravintolapripoli.fi"')
ON CONFLICT (key) DO NOTHING;
```

---

## Step 3 — Create the admin user

Use MCP to create an auth user in the Supabase project:
- **Email:** sampo.x.mikkonen@gmail.com
- **Password:** ask the user to supply one, or generate a strong temporary password and tell them

This user will log in at `http://localhost:3001/login` to manage the lunch menu.

---

## Step 4 — Retrieve credentials

Via MCP, get these three values from the project settings:
- `SUPABASE_URL` — e.g. `https://abcdefghij.supabase.co`
- `SUPABASE_ANON_KEY` — the public anon/API key (safe for browser)
- `SUPABASE_SERVICE_ROLE_KEY` — the secret service role key (server-side only, never expose)

---

## Step 5 — Write credentials to env files

### File 1 — `e:\claude projects\New folder\.env`

This file already exists with these contents:
```
GROQ_API_KEY=gsk_...your_groq_key_here...
PORT=3000

# Add your Supabase credentials below
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

Replace the two empty lines with the real values. Do NOT change GROQ_API_KEY or PORT.

### File 2 — `e:\claude projects\New folder\admin\.env.local`

This file does NOT exist yet. Create it with this content:
```
NEXT_PUBLIC_SUPABASE_URL=<SUPABASE_URL>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<SUPABASE_ANON_KEY>
SUPABASE_SERVICE_ROLE_KEY=<SUPABASE_SERVICE_ROLE_KEY>
GROQ_API_KEY=gsk_...your_groq_key_here...
```

Fill in the actual values retrieved in Step 4.

---

## Step 6 — Verify the setup

Use MCP to confirm:
1. All 6 tables exist: `weekly_menus`, `menu_days`, `menu_items`, `item_allergens`, `settings`, `chatbot_logs`
2. RLS is enabled on all 6 tables
3. The `settings` table has 5 rows (lunch hours, prices, phone, email)
4. The admin user exists in `auth.users`

---

## How to start the servers (tell the user)

Once credentials are written, the user starts two terminals:

**Terminal 1 — main site (port 3000):**
```powershell
cd "e:\claude projects\New folder"
npm run dev
```
Open http://localhost:3000 — the lunch section will show "✦ Reaaliaikainen" once a menu is published.

**Terminal 2 — admin dashboard (port 3001):**
```powershell
cd "e:\claude projects\New folder\admin"
npm run dev
```
Open http://localhost:3001/login — log in with the admin credentials created in Step 3.

---

## Architecture summary (for context)

- **Main site** (Express, port 3000): serves the existing restaurant SPA. Has one Supabase endpoint:
  `GET /api/menu/current` → fetches the published menu for the current week and returns it as JSON
  to the lunch section component. Falls back gracefully if Supabase is not configured.

- **Admin app** (Next.js 14, port 3001): protected behind Supabase Auth. Lets the restaurant
  manager edit menus via a drag-and-drop editor OR by typing natural language commands to an AI
  chatbot (e.g. "Lisää maanantain keitto: Lohikeitto G,L") powered by Groq `llama-3.3-70b-versatile`.

- **Security:** service role key is only used server-side (Express API route + Next.js API routes).
  The browser-facing Next.js client uses the anon key, protected by RLS policies that allow public
  reads of published menus and full access only to authenticated users.

- **Allergen codes:** G = Gluten, L = Laktoosi, M = Maito, VE = Vegaaninen, VEG = Vegetaarinen

---

## What NOT to do

- Do not modify any `.tsx`, `.jsx`, `.js`, or `.css` files — the code is complete.
- Do not run `npm install` — it has already been run in both directories.
- Do not create new tables or change the schema — use exactly what is in Step 2.
- Do not expose the service role key to the browser or add it to any `NEXT_PUBLIC_*` variable.
