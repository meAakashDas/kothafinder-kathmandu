import pool from "../config/db.js";

export async function createInquiriesTable() {
  const sql = `
    CREATE TABLE IF NOT EXISTS inquiries (
      id SERIAL PRIMARY KEY,
      room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
      seeker_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      message TEXT NOT NULL,
      preferred_visit_date DATE,
      status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
      owner_reply TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;
  await pool.query(sql, []);
}

export async function createInquiry({
  room_id,
  seeker_id,
  owner_id,
  message,
  preferred_visit_date = null,
}) {
  const sql = `
    INSERT INTO inquiries (room_id, seeker_id, owner_id, message, preferred_visit_date)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `;
  const values = [
    room_id,
    seeker_id,
    owner_id,
    message,
    preferred_visit_date || null,
  ];
  const result = await pool.query(sql, values);
  return result.rows[0];
}

export async function findInquiryById(id) {
  const sql = "SELECT * FROM inquiries WHERE id = $1 LIMIT 1";
  const result = await pool.query(sql, [id]);
  return result.rows[0] || null;
}

export async function findInquiriesBySeeker(seekerId) {
  const sql = `
    SELECT
      i.*,
      r.title AS room_title,
      r.area AS room_area,
      r.monthly_rent AS room_monthly_rent,
      u.name AS owner_name,
      u.phone AS owner_phone
    FROM inquiries i
    JOIN rooms r ON r.id = i.room_id
    JOIN users u ON u.id = i.owner_id
    WHERE i.seeker_id = $1
    ORDER BY i.created_at DESC
  `;
  const result = await pool.query(sql, [seekerId]);
  return result.rows;
}

export async function findInquiriesByOwner(ownerId) {
  const sql = `
    SELECT
      i.*,
      r.title AS room_title,
      r.area AS room_area,
      r.monthly_rent AS room_monthly_rent,
      u.name AS seeker_name,
      u.email AS seeker_email,
      u.phone AS seeker_phone
    FROM inquiries i
    JOIN rooms r ON r.id = i.room_id
    JOIN users u ON u.id = i.seeker_id
    WHERE i.owner_id = $1
    ORDER BY i.created_at DESC
  `;
  const result = await pool.query(sql, [ownerId]);
  return result.rows;
}

export async function updateInquiryStatus(id, status, ownerReply = null) {
  const sql = `
    UPDATE inquiries
    SET status = $1, owner_reply = $2
    WHERE id = $3
    RETURNING *
  `;
  const result = await pool.query(sql, [status, ownerReply || null, id]);
  return result.rows[0] || null;
}

export async function countInquiries() {
  const sql = "SELECT COUNT(*)::int AS total FROM inquiries";
  const result = await pool.query(sql, []);
  return result.rows[0].total;
}
