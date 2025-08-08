// src/utils/localStorageTournees.js
const STORAGE_KEY = "tourneesDubzyTMS";

export function loadTournees() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveTournees(tournees) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tournees));
}
