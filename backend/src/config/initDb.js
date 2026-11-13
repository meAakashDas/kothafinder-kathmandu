import { ensureDatabase, testConnection } from "./db.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
}
