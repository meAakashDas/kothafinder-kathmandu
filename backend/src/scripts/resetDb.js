import pool from "../config/db.js";
import { initDb } from "../config/initDb.js";

async function resetDb() {
  try {
    await pool.query(
      "DROP TABLE IF EXISTS inquiries, saved_rooms, rooms, users CASCADE",
      []
    );
    await initDb();
    console.log("Database reset and re-seeded successfully");
  } catch (err) {
    console.error("Failed to reset database:", err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

resetDb();
