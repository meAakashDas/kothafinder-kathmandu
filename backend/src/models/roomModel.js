import pool from "../config/db.js";

const SORT_OPTIONS = {
  newest: "r.created_at DESC",
  rent_asc: "r.monthly_rent ASC",
  rent_desc: "r.monthly_rent DESC",
};

export async function createRoomsTable() {
  const createTableSql = `
    CREATE TABLE IF NOT EXISTS rooms (
      id SERIAL PRIMARY KEY,
      owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(150) NOT NULL,
      area VARCHAR(80) NOT NULL,
      address VARCHAR(200) NOT NULL,
      nearby_landmark VARCHAR(150),
      room_type VARCHAR(40) NOT NULL CHECK (room_type IN ('Single Room', 'Shared Room', '1BHK', '2BHK', 'Flat')),
      monthly_rent INTEGER NOT NULL CHECK (monthly_rent > 0),
      deposit INTEGER NOT NULL DEFAULT 0 CHECK (deposit >= 0),
      estimated_utilities INTEGER NOT NULL DEFAULT 0 CHECK (estimated_utilities >= 0),
      water_supply VARCHAR(30) NOT NULL DEFAULT 'Scheduled' CHECK (water_supply IN ('24/7', 'Scheduled', 'Tanker/Limited')),
      parking VARCHAR(20) NOT NULL DEFAULT 'None' CHECK (parking IN ('None', 'Bike', 'Car', 'Bike & Car')),
      furnished BOOLEAN NOT NULL DEFAULT FALSE,
      wifi_available BOOLEAN NOT NULL DEFAULT FALSE,
      attached_bathroom BOOLEAN NOT NULL DEFAULT FALSE,
      kitchen_available BOOLEAN NOT NULL DEFAULT FALSE,
      description TEXT NOT NULL,
      image_url TEXT,
      is_available BOOLEAN NOT NULL DEFAULT TRUE,
      status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
      admin_note TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await pool.query(createTableSql, []);
  await pool.query(
    "CREATE INDEX IF NOT EXISTS rooms_status_idx ON rooms (status)",
    []
  );
  await pool.query(
    "CREATE INDEX IF NOT EXISTS rooms_area_idx ON rooms (LOWER(area))",
    []
  );
  await pool.query(
    "CREATE INDEX IF NOT EXISTS rooms_owner_idx ON rooms (owner_id)",
    []
  );
}

export async function findPublicRooms(filters = {}) {
  const conditions = ["r.status = $1", "r.is_available = $2"];
  const values = ["approved", true];

  if (typeof filters.search === "string" && filters.search.trim() !== "") {
    values.push(`%${filters.search.trim()}%`);
    const idx = values.length;
    conditions.push(
      `(r.title ILIKE $${idx} OR r.area ILIKE $${idx} OR r.address ILIKE $${idx} OR COALESCE(r.nearby_landmark, '') ILIKE $${idx})`
    );
  }

  if (typeof filters.area === "string" && filters.area.trim() !== "") {
    values.push(filters.area.trim());
    conditions.push(`LOWER(r.area) = LOWER($${values.length})`);
  }

  if (typeof filters.roomType === "string" && filters.roomType.trim() !== "") {
    values.push(filters.roomType.trim());
    conditions.push(`r.room_type = $${values.length}`);
  }

  if (filters.minRent !== undefined && filters.minRent !== null && filters.minRent !== "") {
    const minRent = Number(filters.minRent);
    if (Number.isFinite(minRent)) {
      values.push(minRent);
      conditions.push(`r.monthly_rent >= $${values.length}`);
    }
  }

  if (filters.maxRent !== undefined && filters.maxRent !== null && filters.maxRent !== "") {
    const maxRent = Number(filters.maxRent);
    if (Number.isFinite(maxRent)) {
      values.push(maxRent);
      conditions.push(`r.monthly_rent <= $${values.length}`);
    }
  }

  if (
    typeof filters.waterSupply === "string" &&
    filters.waterSupply.trim() !== ""
  ) {
    values.push(filters.waterSupply.trim());
    conditions.push(`r.water_supply = $${values.length}`);
  }

  if (typeof filters.parking === "string" && filters.parking.trim() !== "") {
    values.push(filters.parking.trim());
    conditions.push(`r.parking = $${values.length}`);
  }

  if (filters.furnished === true || filters.furnished === "true") {
    values.push(true);
    conditions.push(`r.furnished = $${values.length}`);
  }

  if (filters.wifi === true || filters.wifi === "true") {
    values.push(true);
    conditions.push(`r.wifi_available = $${values.length}`);
  }

  if (
    filters.attachedBathroom === true ||
    filters.attachedBathroom === "true"
  ) {
    values.push(true);
    conditions.push(`r.attached_bathroom = $${values.length}`);
  }

  if (filters.kitchen === true || filters.kitchen === "true") {
    values.push(true);
    conditions.push(`r.kitchen_available = $${values.length}`);
  }

  const whereClause = conditions.join(" AND ");
  const orderBy = SORT_OPTIONS[filters.sort] || SORT_OPTIONS.newest;

  const page = Math.max(1, Number.parseInt(filters.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(filters.limit, 10) || 12));
  const offset = (page - 1) * limit;

  const countSql = `SELECT COUNT(*)::int AS total FROM rooms r WHERE ${whereClause}`;
  const countResult = await pool.query(countSql, values);

  const dataValues = [...values, limit, offset];
  const limitIdx = values.length + 1;
  const offsetIdx = values.length + 2;

  const dataSql = `
    SELECT
      r.*,
      u.name AS owner_name,
      u.phone AS owner_phone,
      u.is_verified AS owner_verified
    FROM rooms r
    JOIN users u ON u.id = r.owner_id
    WHERE ${whereClause}
    ORDER BY ${orderBy}
    LIMIT $${limitIdx} OFFSET $${offsetIdx}
  `;

  const dataResult = await pool.query(dataSql, dataValues);

  return {
    rooms: dataResult.rows,
    total: countResult.rows[0].total,
  };
}

export async function findRoomById(id) {
  const sql = `
    SELECT
      r.*,
      u.name AS owner_name,
      u.phone AS owner_phone,
      u.email AS owner_email,
      u.is_verified AS owner_verified
    FROM rooms r
    JOIN users u ON u.id = r.owner_id
    WHERE r.id = $1
    LIMIT 1
  `;
  const result = await pool.query(sql, [id]);
  return result.rows[0] || null;
}

export async function findRoomsByOwner(ownerId) {
  const sql = `
    SELECT
      r.*,
      u.name AS owner_name,
      u.phone AS owner_phone,
      u.is_verified AS owner_verified
    FROM rooms r
    JOIN users u ON u.id = r.owner_id
    WHERE r.owner_id = $1
    ORDER BY r.created_at DESC
  `;
  const result = await pool.query(sql, [ownerId]);
  return result.rows;
}

export async function findAllRoomsForAdmin({ status, search } = {}) {
  const conditions = [];
  const values = [];

  if (typeof status === "string" && status.trim() !== "") {
    values.push(status.trim());
    conditions.push(`r.status = $${values.length}`);
  }

  if (typeof search === "string" && search.trim() !== "") {
    values.push(`%${search.trim()}%`);
    const idx = values.length;
    conditions.push(
      `(r.title ILIKE $${idx} OR r.area ILIKE $${idx} OR r.address ILIKE $${idx} OR u.name ILIKE $${idx} OR u.email ILIKE $${idx})`
    );
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const sql = `
    SELECT
      r.*,
      u.name AS owner_name,
      u.email AS owner_email,
      u.phone AS owner_phone,
      u.is_verified AS owner_verified
    FROM rooms r
    JOIN users u ON u.id = r.owner_id
    ${whereClause}
    ORDER BY r.created_at DESC
  `;
  const result = await pool.query(sql, values);
  return result.rows;
}

export async function createRoom(data) {
  const sql = `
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
      status
    )
    VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
      $11, $12, $13, $14, $15, $16, $17, $18, $19
    )
    RETURNING *
  `;
  const values = [
    data.owner_id,
    data.title,
    data.area,
    data.address,
    data.nearby_landmark || null,
    data.room_type,
    Math.round(Number(data.monthly_rent)),
    Math.round(Number(data.deposit ?? 0)),
    Math.round(Number(data.estimated_utilities ?? 0)),
    data.water_supply || "Scheduled",
    data.parking || "None",
    Boolean(data.furnished),
    Boolean(data.wifi_available ?? data.wifi),
    Boolean(data.attached_bathroom),
    Boolean(data.kitchen_available ?? data.kitchen),
    data.description,
    data.image_url || null,
    data.is_available === undefined ? true : Boolean(data.is_available),
    "pending",
  ];
  const result = await pool.query(sql, values);
  return result.rows[0];
}

export async function updateRoom(id, data) {
  const sql = `
    UPDATE rooms
    SET
      title = $1,
      area = $2,
      address = $3,
      nearby_landmark = $4,
      room_type = $5,
      monthly_rent = $6,
      deposit = $7,
      estimated_utilities = $8,
      water_supply = $9,
      parking = $10,
      furnished = $11,
      wifi_available = $12,
      attached_bathroom = $13,
      kitchen_available = $14,
      description = $15,
      image_url = $16,
      is_available = COALESCE($17, is_available),
      status = CASE WHEN status = 'rejected' THEN 'pending' ELSE status END,
      admin_note = CASE WHEN status = 'rejected' THEN NULL ELSE admin_note END,
      updated_at = NOW()
    WHERE id = $18
    RETURNING *
  `;
  const values = [
    data.title,
    data.area,
    data.address,
    data.nearby_landmark || null,
    data.room_type,
    Math.round(Number(data.monthly_rent)),
    Math.round(Number(data.deposit ?? 0)),
    Math.round(Number(data.estimated_utilities ?? 0)),
    data.water_supply || "Scheduled",
    data.parking || "None",
    Boolean(data.furnished),
    Boolean(data.wifi_available ?? data.wifi),
    Boolean(data.attached_bathroom),
    Boolean(data.kitchen_available ?? data.kitchen),
    data.description,
    data.image_url || null,
    data.is_available === undefined ? null : Boolean(data.is_available),
    id,
  ];
  const result = await pool.query(sql, values);
  return result.rows[0] || null;
}

export async function updateRoomAvailability(id, isAvailable) {
  const sql = `
    UPDATE rooms
    SET is_available = $1, updated_at = NOW()
    WHERE id = $2
    RETURNING *
  `;
  const result = await pool.query(sql, [Boolean(isAvailable), id]);
  return result.rows[0] || null;
}

export async function moderateRoom(id, status, adminNote = null) {
  const sql = `
    UPDATE rooms
    SET status = $1, admin_note = $2, updated_at = NOW()
    WHERE id = $3
    RETURNING *
  `;
  const result = await pool.query(sql, [status, adminNote || null, id]);
  return result.rows[0] || null;
}

export async function deleteRoom(id) {
  const sql = "DELETE FROM rooms WHERE id = $1 RETURNING *";
  const result = await pool.query(sql, [id]);
  return result.rows[0] || null;
}

export async function countRoomsByStatus() {
  const sql = `
    SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
      COUNT(*) FILTER (WHERE status = 'approved')::int AS approved,
      COUNT(*) FILTER (WHERE status = 'rejected')::int AS rejected
    FROM rooms
  `;
  const result = await pool.query(sql, []);
  return result.rows[0];
}
