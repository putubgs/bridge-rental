import fs from "fs";
import path from "path";

const root = process.cwd();
const envText = fs.readFileSync(path.join(root, ".env"), "utf8");
const env = {};
for (const line of envText.split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eq = trimmed.indexOf("=");
  if (eq === -1) continue;
  env[trimmed.slice(0, eq)] = trimmed.slice(eq + 1);
}

const base = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!base || !key) {
  console.error("Supabase URL or anon key is missing from .env");
  process.exit(1);
}

const headers = {
  apikey: key,
  Authorization: `Bearer ${key}`,
};

async function rest(pathname) {
  const response = await fetch(`${base}${pathname}`, { headers });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`${pathname} ${response.status} ${text.slice(0, 300)}`);
  }
  return response;
}

async function fetchAll(table) {
  const rows = [];
  const page = 1000;
  for (let from = 0; ; from += page) {
    const response = await fetch(
      `${base}/rest/v1/${table}?select=*`,
      {
        headers: {
          ...headers,
          Range: `${from}-${from + page - 1}`,
          Prefer: "count=exact",
        },
      },
    );
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`${table} ${response.status} ${text.slice(0, 300)}`);
    }
    const batch = await response.json();
    rows.push(...batch);
    if (batch.length < page) break;
  }
  return rows;
}

async function listBucket(bucket, prefix = "") {
  const objects = [];
  const limit = 1000;
  for (let offset = 0; ; offset += limit) {
    const response = await fetch(`${base}/storage/v1/object/list/${bucket}`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ prefix, limit, offset, sortBy: { column: "name", order: "asc" } }),
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`list ${bucket}/${prefix} ${response.status} ${text.slice(0, 300)}`);
    }
    const batch = await response.json();
    for (const item of batch) {
      const itemPath = prefix ? `${prefix}/${item.name}` : item.name;
      if (item.id === null) {
        objects.push(...(await listBucket(bucket, itemPath)));
      } else {
        objects.push({
          bucket,
          path: itemPath,
          metadata: item.metadata ?? null,
        });
      }
    }
    if (batch.length < limit) break;
  }
  return objects;
}

async function downloadObject(bucket, objectPath) {
  const encoded = objectPath.split("/").map(encodeURIComponent).join("/");
  const urls = [
    `${base}/storage/v1/object/public/${bucket}/${encoded}`,
    `${base}/storage/v1/object/authenticated/${bucket}/${encoded}`,
  ];
  let lastStatus = 0;
  for (const url of urls) {
    const response = await fetch(url, { headers });
    lastStatus = response.status;
    if (!response.ok) continue;
    const type = response.headers.get("content-type") || "application/octet-stream";
    const bytes = Buffer.from(await response.arrayBuffer());
    return { type: type.split(";")[0], bytes };
  }
  throw new Error(`download ${bucket}/${objectPath} failed (${lastStatus})`);
}

function dataUrl(type, bytes) {
  return `data:${type};base64,${bytes.toString("base64")}`;
}

function storageUrl(bucket, objectPath) {
  const encoded = objectPath.split("/").map(encodeURIComponent).join("/");
  return `${base}/storage/v1/object/public/${bucket}/${encoded}`;
}

const knownBuckets = ["car-images", "extra-images", "additional-offers"];
const tables = ["CarModel", "AdditionalOffers"];

const tableData = {};
for (const table of tables) {
  tableData[table] = await fetchAll(table);
  console.log("rows", table, tableData[table].length);
}

const listed = [];
const listErrors = [];
for (const bucket of knownBuckets) {
  try {
    const objects = await listBucket(bucket);
    listed.push(...objects);
    console.log("objects", bucket, objects.length);
  } catch (error) {
    listErrors.push(`${bucket}: ${error.message}`);
    console.log("list failed", bucket);
  }
}

const files = [];
const byPublicUrl = new Map();
for (const object of listed) {
  const downloaded = await downloadObject(object.bucket, object.path);
  const url = dataUrl(downloaded.type, downloaded.bytes);
  const record = {
    bucket: object.bucket,
    path: object.path,
    content_type: downloaded.type,
    byte_size: downloaded.bytes.length,
    image_data: url,
  };
  files.push(record);
  byPublicUrl.set(storageUrl(object.bucket, object.path), url);
  console.log("saved", object.bucket, object.path, downloaded.bytes.length);
}

const imageFields = ["car_image", "image_url"];
const missed = [];
for (const rows of Object.values(tableData)) {
  for (const row of rows) {
    for (const field of imageFields) {
      const value = row[field];
      if (typeof value !== "string" || !value.startsWith("http")) continue;
      if (byPublicUrl.has(value)) {
        row[field] = byPublicUrl.get(value);
        continue;
      }
      try {
        const response = await fetch(value, { headers });
        if (!response.ok) throw new Error(String(response.status));
        const type = (response.headers.get("content-type") || "application/octet-stream").split(";")[0];
        const bytes = Buffer.from(await response.arrayBuffer());
        const url = dataUrl(type, bytes);
        byPublicUrl.set(value, url);
        row[field] = url;
        const match = value.match(/\/storage\/v1\/object\/public\/([^/]+)\/(.+)$/);
        files.push({
          bucket: match?.[1] || "unknown",
          path: match ? decodeURIComponent(match[2]) : value,
          content_type: type,
          byte_size: bytes.length,
          image_data: url,
        });
        console.log("saved row image", field, bytes.length);
      } catch (error) {
        missed.push(`${field} ${error.message}`);
        console.log("missed image", field);
      }
    }
  }
}

const snapshot = {
  exportedAt: new Date().toISOString(),
  tables: tableData,
  storage: files,
  listErrors,
  missed,
};
const out = path.join(root, "db", "snapshot.json");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(snapshot));
const stats = fs.statSync(out);
console.log(
  JSON.stringify({
    bytes: stats.size,
    tables: Object.fromEntries(
      Object.entries(tableData).map(([name, rows]) => [name, rows.length]),
    ),
    storage: files.length,
    listErrors: listErrors.length,
    missed: missed.length,
  }),
);
