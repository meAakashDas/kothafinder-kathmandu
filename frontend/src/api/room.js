import { api } from "./client.js";

export function getRooms(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return api(`/rooms${query ? `?${query}` : ""}`);
}

export function getMyRooms() {
  return api("/rooms/my");
}

export function getRoomById(id) {
  return api(`/rooms/${id}`);
}

export function createRoom(payload) {
  return api("/rooms", { method: "POST", body: payload });
}

export function updateRoom(id, payload) {
  return api(`/rooms/${id}`, { method: "PUT", body: payload });
}

export function toggleRoomAvailability(id, isAvailable) {
  return api(`/rooms/${id}/availability`, {
    method: "PATCH",
    body: { is_available: isAvailable },
  });
}

export function deleteRoom(id) {
  return api(`/rooms/${id}`, { method: "DELETE" });
}
