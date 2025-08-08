// src/utils/localStorageClients.js

const KEY = "clientsDubzyTMS";

export function loadClients() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}
export function saveClients(clients) {
  localStorage.setItem(KEY, JSON.stringify(clients));
}
