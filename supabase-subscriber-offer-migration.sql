-- ============================================================
-- RUN THIS ONCE in Supabase Dashboard -> SQL Editor
-- Adds two NEW tables for the "subscriber offer" (popup + double opt-in + reward).
-- It does not touch any existing table or data (the old `subscribers` table is left alone).
-- Safe to run more than once.
-- ============================================================

-- One row of offer settings per website (brand)
CREATE TABLE IF NOT EXISTS offer_settings (
  brand_key         text PRIMARY KEY,
  enabled           boolean NOT NULL DEFAULT false,
  reward_type       text NOT NULL DEFAULT 'coupon' CHECK (reward_type IN ('product', 'coupon')),
  reward_product_id text,
  reward_coupon_id  text,
  headline          text NOT NULL DEFAULT 'Get a free gift',
  description       text NOT NULL DEFAULT '',
  button_text       text NOT NULL DEFAULT 'Send me my gift',
  delay_seconds     integer NOT NULL DEFAULT 10 CHECK (delay_seconds BETWEEN 0 AND 300),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

-- People who signed up through the offer. Emails are stored lower-case; one row per email per website.
-- The reward is copied into the row at sign-up time, so changing the offer later never changes what they were promised.
CREATE TABLE IF NOT EXISTS offer_subscribers (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_key          text NOT NULL,
  email              text NOT NULL CHECK (email = lower(email) AND length(email) <= 254),
  status             text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'unsubscribed')),
  token              text NOT NULL CHECK (length(token) >= 32),   -- private random token used in email links
  reward_type        text NOT NULL CHECK (reward_type IN ('product', 'coupon')),
  reward_product_id  text,
  reward_coupon_id   text,
  reward_coupon_code text,
  consent_at         timestamptz NOT NULL DEFAULT now(),
  created_at         timestamptz NOT NULL DEFAULT now(),
  confirmed_at       timestamptz,
  unsubscribed_at    timestamptz,
  last_email_at      timestamptz,
  email_count        integer NOT NULL DEFAULT 0,
  download_count     integer NOT NULL DEFAULT 0
);

CREATE UNIQUE INDEX IF NOT EXISTS offer_subscribers_brand_email_unique ON offer_subscribers (brand_key, email);
CREATE UNIQUE INDEX IF NOT EXISTS offer_subscribers_token_unique       ON offer_subscribers (token);
CREATE INDEX        IF NOT EXISTS offer_subscribers_status_idx          ON offer_subscribers (brand_key, status, created_at DESC);

-- Lock both tables: only the server (service role / database connection) can read or write them.
-- No policies are created, and the public keys get no access, so visitors can never list subscribers or tokens.
ALTER TABLE offer_settings    ENABLE ROW LEVEL SECURITY;
ALTER TABLE offer_subscribers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON offer_settings    FROM anon, authenticated;
REVOKE ALL ON offer_subscribers FROM anon, authenticated;
