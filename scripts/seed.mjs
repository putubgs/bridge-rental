import crypto from "crypto";
import fs from "fs";
import path from "path";
import pg from "pg";

const root = process.cwd();
const envText = fs.existsSync(path.join(root, ".env"))
  ? fs.readFileSync(path.join(root, ".env"), "utf8")
  : "";
for (const line of envText.split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#") || trimmed.indexOf("=") === -1) continue;
  const eq = trimmed.indexOf("=");
  const name = trimmed.slice(0, eq);
  if (!process.env[name]) process.env[name] = trimmed.slice(eq + 1);
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const snapshot = JSON.parse(
  fs.readFileSync(path.join(root, "db/snapshot.json"), "utf8"),
);
const schema = fs.readFileSync(path.join(root, "db/schema.sql"), "utf8");
const client = new pg.Client({ connectionString });
await client.connect();

const seeded = { cars: 0, offers: 0, admins: 0 };

try {
  await client.query("BEGIN");
  await client.query(schema);

  const cars = await client.query(`SELECT count(*)::int AS count FROM "CarModel"`);
  if (cars.rows[0].count === 0) {
    for (const car of snapshot.tables.CarModel) {
      await client.query(
        `INSERT INTO "CarModel" (
          car_id, car_model, car_type, availability, doors, passengers, luggage,
          grab_and_drive, complete_fee_rate, packed_to_the_brim, car_image,
          created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
        [
          car.car_id,
          car.car_model,
          car.car_type,
          car.availability,
          car.doors,
          car.passengers,
          car.luggage,
          car.grab_and_drive,
          car.complete_fee_rate,
          car.packed_to_the_brim,
          car.car_image,
          car.created_at,
          car.updated_at,
        ],
      );
      seeded.cars += 1;
    }
  }

  const offers = await client.query(
    `SELECT count(*)::int AS count FROM "AdditionalOffers"`,
  );
  if (offers.rows[0].count === 0) {
    for (const offer of snapshot.tables.AdditionalOffers) {
      await client.query(
        `INSERT INTO "AdditionalOffers" (
          id, offer_name, price, type, availability, description, image_url,
          created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          offer.id,
          offer.offer_name,
          offer.price,
          offer.type,
          offer.availability,
          offer.description,
          offer.image_url,
          offer.created_at,
          offer.updated_at,
        ],
      );
      seeded.offers += 1;
    }
  }

  const adminEmail = "admin@bridgerentalcar.com";
  const adminPassword = "XZFNFLxSWZf_";
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(adminPassword, salt, 64).toString("hex");
  const storedPassword = `scrypt$${salt}$${hash}`;
  const updatedAdmin = await client.query(
    `UPDATE "Admin" SET password = $2 WHERE lower(email) = lower($1)`,
    [adminEmail, storedPassword],
  );
  if (updatedAdmin.rowCount === 0) {
    await client.query(`INSERT INTO "Admin" (email, password) VALUES ($1, $2)`, [
      adminEmail,
      storedPassword,
    ]);
  }
  seeded.admins = 1;

  await client.query("COMMIT");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
}

const check = await client.query(`
  SELECT
    (SELECT count(*) FROM "CarModel")::int AS cars,
    (SELECT count(*) FROM "AdditionalOffers")::int AS offers,
    (SELECT count(*) FROM "Admin")::int AS admins
`);
await client.end();
console.log(JSON.stringify({ inserted: seeded, totals: check.rows[0] }));
