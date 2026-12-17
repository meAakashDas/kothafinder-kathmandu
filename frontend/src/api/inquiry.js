import { api } from "./client.js";

export function createInquiry(payload) {
  return api("/inquiries", { method: "POST", body: payload });
}

export function getSentInquiries() {
  return api("/inquiries/sent");
}

export function getReceivedInquiries() {
  return api("/inquiries/received");
}

export function respondToInquiry(id, payload) {
  return api(`/inquiries/${id}`, { method: "PATCH", body: payload });
}
