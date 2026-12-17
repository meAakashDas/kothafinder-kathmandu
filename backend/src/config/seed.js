import bcrypt from "bcryptjs";
import pool from "./db.js";
import { seedUsers, seedRooms } from "../data/seedData.js";

export async function seedDatabase() {
  const ownerIdByEmail = {};

  for (const user of seedUsers) {
    const existing = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [user.email]
    );

    if (existing.rowCount > 0) {
      ownerIdByEmail[user.email] = existing.rows[0].id;
      continue;
    }

    const passwordHash = await bcrypt.hash(user.password, 10);
    const inserted = await pool.query(
      `
        INSERT INTO users (name, email, password_hash, phone, role, is_verified)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id
      `,
      [
        user.name,
        user.email,
        passwordHash,
        user.phone,
        user.role,
        Boolean(user.is_verified),
      ]
    );
    ownerIdByEmail[user.email] = inserted.rows[0].id;
  }

  const roomCountResult = await pool.query(
    "SELECT COUNT(*)::int AS count FROM rooms",
    []
  );

  if (roomCountResult.rows[0].count === 0) {
    for (const room of seedRooms) {
      const ownerId = ownerIdByEmail[room.ownerEmail];
      if (!ownerId) {
        continue;
      }

      await pool.query(
        `
          INSERT INTO rooms (
            owner_id,
            title,
            area,
            address,
            nearby_landmark,
            room_type,
            monthly_rent,
            deposit,
            estimated_utilities,
            water_supply,
            parking,
            furnished,
            wifi_available,
            attached_bathroom,
            kitchen_available,
            description,
            image_url,
            is_available,
            status,
            admin_note
          )
          VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
            $11, $12, $13, $14, $15, $16, $17, $18, $19, $20
          )
        `,
        [
          ownerId,
          room.title,
          room.area,
          room.address,
          room.nearby_landmark,
          room.room_type,
          room.monthly_rent,
          room.deposit,
          room.estimated_utilities,
          room.water_supply,
          room.parking,
          Boolean(room.furnished),
          Boolean(room.wifi_available),
          Boolean(room.attached_bathroom),
          Boolean(room.kitchen_available),
          room.description,
          room.image_url,
          Boolean(room.is_available),
          room.status,
          room.admin_note,
        ]
      );
    }
  }
}
