// src/utils/localStorageOperations.js

const STORAGE_KEY_OPS = "operationsAtelierDubzyTMS";

export function loadOperations() {
  try {
    const data = localStorage.getItem(STORAGE_KEY_OPS);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Erreur chargement opérations atelier :", e);
    return [];
  }
}

export function saveOperations(operations) {
  try {
    localStorage.setItem(STORAGE_KEY_OPS, JSON.stringify(operations));
  } catch (e) {
    console.error("Erreur sauvegarde opérations atelier :", e);
  }
}

