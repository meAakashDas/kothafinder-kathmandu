import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createRoomsTable } from "../models/roomModel.js";
import { createSavedRoomsTable } from "../models/savedRoomModel.js";
import { createInquiriesTable } from "../models/inquiryModel.js";
import { seedDatabase } from "./seed.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createRoomsTable();
  await createSavedRoomsTable();
  await createInquiriesTable();
  await seedDatabase();
}
