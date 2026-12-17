import pool from "../config/db.js";

export const PUBLIC_COLUMNS =
  "id, name, email, phone, role, is_verified, created_at";

export async function createUsersTable() {
  const sql = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      phone VARCHAR(30),
      role VARCHAR(20) NOT NULL DEFAULT 'seeker' CHECK (role IN ('admin', 'owner', 'seeker')),
      is_verified BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;
  await pool.query(sql, []);
}

export async function findByEmail(email) {
  const sql = "SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1";
  const result = await pool.query(sql, [email]);
  return result.rows[0] || null;
}

export async function findById(id) {
  const sql = `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1 LIMIT 1`;
  const result = await pool.query(sql, [id]);
  return result.rows[0] || null;
}

export async function createUser({
  name,
  email,
  passwordHash,
  phone = null,
  role = "seeker",
  isVerified = false,
}) {
  const sql = `
    INSERT INTO users (name, email, password_hash, phone, role, is_verified)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING ${PUBLIC_COLUMNS}
  `;
  const values = [
    name,
    email.toLowerCase(),
    passwordHash,
    phone || null,
    role,
    Boolean(isVerified),
  ];
  const result = await pool.query(sql, values);
  return result.rows[0];
}

export async function findAllUsers() {
  const sql = `SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY created_at DESC`;
  const result = await pool.query(sql, []);
  return result.rows;
}

export async function updateVerification(id, isVerified) {
  const sql = `
    UPDATE users
    SET is_verified = $1
    WHERE id = $2
    RETURNING ${PUBLIC_COLUMNS}
  `;
  const result = await pool.query(sql, [Boolean(isVerified), id]);
  return result.rows[0] || null;
}

export async function countUsersByRole() {
  const sql = `
    SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE role = 'admin')::int AS admin,
      COUNT(*) FILTER (WHERE role = 'owner')::int AS owner,
      COUNT(*) FILTER (WHERE role = 'seeker')::int AS seeker
    FROM users
  `;
  const result = await pool.query(sql, []);
  return result.rows[0];
}
