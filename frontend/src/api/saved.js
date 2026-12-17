import { api } from "./client.js";

export function getSavedRooms() {
  return api("/saved");
}

export function saveRoom(roomId) {
  return api(`/saved/${roomId}`, { method: "POST" });
}

export function unsaveRoom(roomId) {
  return api(`/saved/${roomId}`, { method: "DELETE" });
}
