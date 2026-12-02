CREATE EXTENSION IF NOT EXISTS pgcrypto;

DROP TABLE IF EXISTS "StorageObject";
DROP TABLE IF EXISTS "HomepageImage";

CREATE TABLE IF NOT EXISTS "CarModel" (
  car_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  car_model text NOT NULL DEFAULT '',
  car_type text NOT NULL DEFAULT '',
  availability boolean NOT NULL DEFAULT false,
  doors integer NOT NULL DEFAULT 0,
  passengers integer NOT NULL DEFAULT 0,
  luggage integer NOT NULL DEFAULT 0,
  grab_and_drive numeric NOT NULL DEFAULT 0,
  complete_fee_rate numeric NOT NULL DEFAULT 0,
  packed_to_the_brim numeric NOT NULL DEFAULT 0,
  car_image text,
  created_at timestamptz,
  updated_at timestamptz
);

CREATE TABLE IF NOT EXISTS "AdditionalOffers" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_name text NOT NULL DEFAULT '',
  price numeric NOT NULL DEFAULT 0,
  type text NOT NULL DEFAULT '',
  availability boolean NOT NULL DEFAULT false,
  description text,
  image_url text,
  created_at timestamptz,
  updated_at timestamptz
);
