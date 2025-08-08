// src/utils/localStorageConducteurs.js

const STORAGE_KEY = "conducteursDubzyTMS";

export function loadConducteurs() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveConducteurs(conducteurs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(conducteurs));
}
