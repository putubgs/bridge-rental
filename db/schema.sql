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

CREATE TABLE IF NOT EXISTS "BookingHistory" (
  booking_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_firstname varchar(255) NOT NULL DEFAULT '',
  customer_lastname varchar(255) NOT NULL DEFAULT '',
  customer_email varchar(100) NOT NULL DEFAULT '',
  customer_dob date,
  customer_phone_number varchar(15) NOT NULL DEFAULT '',
  customer_passport_id_file text,
  customer_driving_license_file text,
  delivery_location varchar(255) NOT NULL DEFAULT '',
  return_location varchar(255) NOT NULL DEFAULT '',
  delivery_datetime timestamptz,
  return_datetime timestamptz,
  selected_pricing_tier varchar(255),
  selected_car_model varchar(100),
  total_price numeric(10, 2) NOT NULL DEFAULT 0,
  discount numeric(10, 2) NOT NULL DEFAULT 0,
  payment_method varchar(32) NOT NULL DEFAULT 'card',
  payment_status varchar(32) NOT NULL DEFAULT 'succeeded',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT bookinghistory_payment_method_check CHECK (payment_method IN ('card', 'pay_later')),
  CONSTRAINT bookinghistory_payment_status_check CHECK (payment_status IN ('pending', 'succeeded', 'cancelled'))
);

ALTER TABLE "BookingHistory" ADD COLUMN IF NOT EXISTS payment_method varchar(32) NOT NULL DEFAULT 'card';
ALTER TABLE "BookingHistory" ADD COLUMN IF NOT EXISTS payment_status varchar(32) NOT NULL DEFAULT 'succeeded';
ALTER TABLE "BookingHistory" ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE "BookingHistory" DROP CONSTRAINT IF EXISTS bookinghistory_payment_method_check;
ALTER TABLE "BookingHistory" DROP CONSTRAINT IF EXISTS bookinghistory_payment_status_check;
ALTER TABLE "BookingHistory" ADD CONSTRAINT bookinghistory_payment_method_check CHECK (payment_method IN ('card', 'pay_later'));
ALTER TABLE "BookingHistory" ADD CONSTRAINT bookinghistory_payment_status_check CHECK (payment_status IN ('pending', 'succeeded', 'cancelled'));

CREATE TABLE IF NOT EXISTS "BookingAdditionalServices" (
  additional_service_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES "BookingHistory" (booking_id),
  source_offer_id uuid,
  service_name varchar(255) NOT NULL DEFAULT '',
  description text,
  price_per_day numeric(10, 2) NOT NULL DEFAULT 0,
  quantity integer NOT NULL DEFAULT 1,
  service_type varchar(255) NOT NULL DEFAULT '',
  total_price numeric(10, 2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS "Admin" (
  admin_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email varchar(255) NOT NULL,
  password varchar(255) NOT NULL,
  CONSTRAINT admin_email_unique UNIQUE (email)
);

CREATE TABLE IF NOT EXISTS "CustomerMessage" (
  message_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email varchar(255) NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "AutomatedEmailSnapshot" (
  snapshot_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient varchar(255) NOT NULL,
  category varchar(32) NOT NULL,
  status varchar(16) NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT automatedemailsnapshot_category_check CHECK (
    category IN ('paid', 'pay_on_delivery', 'pending', 'review', 'failed')
  ),
  CONSTRAINT automatedemailsnapshot_status_check CHECK (status IN ('sent', 'failed'))
);

CREATE TABLE IF NOT EXISTS "PaymentHistory" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_transaction_id text NOT NULL UNIQUE,
  checkout_id text UNIQUE,
  reservation_data jsonb NOT NULL,
  billing_data jsonb NOT NULL,
  amount numeric(12, 2) NOT NULL,
  status text NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  booking_id uuid REFERENCES "BookingHistory" (booking_id),
  resource_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);
