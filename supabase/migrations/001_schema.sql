-- Ravintola Pripoli — Supabase schema
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → New query)

-- ── weekly_menus ─────────────────────────────────────────────────────────────
-- One row per calendar week. week_start is always the Monday.
CREATE TABLE IF NOT EXISTS weekly_menus (
  id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  week_start  DATE    NOT NULL UNIQUE,
  published   BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── menu_days ─────────────────────────────────────────────────────────────────
-- One row per weekday (1=Mon … 5=Fri) within a weekly menu.
CREATE TABLE IF NOT EXISTS menu_days (
  id           UUID     PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id      UUID     NOT NULL REFERENCES weekly_menus(id) ON DELETE CASCADE,
  day_of_week  SMALLINT NOT NULL CHECK (day_of_week BETWEEN 1 AND 5),
  date         DATE     NOT NULL,
  UNIQUE (menu_id, day_of_week)
);

-- ── menu_items ────────────────────────────────────────────────────────────────
-- Soup, mains and dessert items for a given day.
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
ALTER TABLE weekly_menus  ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_days     ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items    ENABLE ROW LEVEL SECURITY;
ALTER TABLE item_allergens ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings      ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_logs  ENABLE ROW LEVEL SECURITY;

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
CREATE POLICY "admin_all_menus"    ON weekly_menus   FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_days"     ON menu_days      FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_items"    ON menu_items     FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_allergens" ON item_allergens FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_settings" ON settings       FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_logs"     ON chatbot_logs   FOR ALL USING (auth.role() = 'authenticated');

-- ── Default settings ──────────────────────────────────────────────────────────
INSERT INTO settings (key, value) VALUES
  ('lunch_hours',       '"10:30–13:30"'),
  ('lunch_price_main',  '13.20'),
  ('lunch_price_soup',  '9.00'),
  ('restaurant_phone',  '"044 249 1816"'),
  ('restaurant_email',  '"ravintola@ravintolapripoli.fi"')
ON CONFLICT (key) DO NOTHING;
