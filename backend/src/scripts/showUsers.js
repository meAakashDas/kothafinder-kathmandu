import pool from "../config/db.js";

async function showUsers() {
  try {
    const result = await pool.query(
      "SELECT id, name, email, phone, role, is_verified, created_at FROM users ORDER BY id",
      []
    );
    console.table(result.rows);
  } catch (err) {
    console.error("Failed to fetch users:", err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

showUsers();
