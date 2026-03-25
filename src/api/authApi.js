import api from "./axios";

export function loginRequest(credentials) {
  return api.post("/login", credentials);
}

export function getUserProfile(id) {
  return api.get(`/users/${id}`);
}
