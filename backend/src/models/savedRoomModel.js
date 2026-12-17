import pool from "../config/db.js";

export async function createSavedRoomsTable() {
  const sql = `
    CREATE TABLE IF NOT EXISTS saved_rooms (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, room_id)
    )
  `;
  await pool.query(sql, []);
}

export async function saveRoom(userId, roomId) {
  const sql = `
    INSERT INTO saved_rooms (user_id, room_id)
    VALUES ($1, $2)
    ON CONFLICT (user_id, room_id) DO NOTHING
    RETURNING *
  `;
  const result = await pool.query(sql, [userId, roomId]);
  return result.rows[0] || null;
}

export async function unsaveRoom(userId, roomId) {
  const sql = `
    DELETE FROM saved_rooms
    WHERE user_id = $1 AND room_id = $2
    RETURNING *
  `;
  const result = await pool.query(sql, [userId, roomId]);
  return result.rows[0] || null;
}

export async function getSavedRoomIds(userId) {
  const sql = `
    SELECT room_id
    FROM saved_rooms
    WHERE user_id = $1
    ORDER BY created_at DESC
  `;
  const result = await pool.query(sql, [userId]);
  return result.rows.map((row) => row.room_id);
}

export async function getSavedRoomsByUser(userId) {
  const sql = `
    SELECT
      r.*,
      sr.created_at AS saved_at,
      u.name AS owner_name,
      u.phone AS owner_phone,
      u.is_verified AS owner_verified
    FROM saved_rooms sr
    JOIN rooms r ON r.id = sr.room_id
    JOIN users u ON u.id = r.owner_id
    WHERE sr.user_id = $1 AND r.status = $2
    ORDER BY sr.created_at DESC
  `;
  const result = await pool.query(sql, [userId, "approved"]);
  return result.rows;
}
