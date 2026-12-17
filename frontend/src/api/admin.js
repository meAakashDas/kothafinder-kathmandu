import { api } from "./client.js";

export function getAdminStats() {
  return api("/admin/stats");
}

export function getAdminRooms(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return api(`/admin/rooms${query ? `?${query}` : ""}`);
}

export function moderateRoom(id, payload) {
  return api(`/admin/rooms/${id}/moderate`, { method: "PATCH", body: payload });
}

export function getAdminUsers() {
  return api("/admin/users");
}

export function toggleUserVerification(id, isVerified) {
  return api(`/admin/users/${id}/verify`, {
    method: "PATCH",
    body: { is_verified: isVerified },
  });
}
