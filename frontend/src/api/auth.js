import { api } from "./client.js";

export function registerUser(payload) {
  return api("/auth/register", { method: "POST", body: payload });
}

export function loginUser(payload) {
  return api("/auth/login", { method: "POST", body: payload });
}

export function logoutUser() {
  return api("/auth/logout", { method: "POST" });
}

export function getCurrentUser() {
  return api("/auth/me");
}
