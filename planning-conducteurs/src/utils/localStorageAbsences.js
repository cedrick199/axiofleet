// src/utils/localStorageAbsences.js

const STORAGE_KEY = "absencesDubzyTMS";

/**
 * Charge les absences depuis le localStorage.
 * Retourne un tableau vide si aucune donnée.
 */
export function loadAbsences() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

/**
 * Sauvegarde les absences dans le localStorage.
 * @param {Array} absences - Tableau d’objets absence
 */
export function saveAbsences(absences) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(absences));
}