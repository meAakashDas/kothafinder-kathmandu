import "dotenv/config";
import pg from "pg";

const { Pool, Client } = pg;

const serverConfig = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD ?? "",
};

const dbName = process.env.DB_NAME || "kothafinder_db";

const pool = new Pool({
  ...serverConfig,
  database: dbName,
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err.message);
});

export async function ensureDatabase() {
  if (!dbName || !/^[A-Za-z0-9_]+$/.test(dbName)) {
    throw new Error("Invalid DB_NAME configuration");
  }

  const client = new Client({
    ...serverConfig,
    database: "postgres",
  });

  try {
    await client.connect();
    const existing = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [dbName]
    );

    if (existing.rowCount === 0) {
      await client.query(`CREATE DATABASE "${dbName}"`);
    }
  } finally {
    await client.end();
  }
}

export async function testConnection() {
  const result = await pool.query("SELECT NOW() AS now");
  return result.rows[0];
}

export default pool;
