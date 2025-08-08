// src/utils/generateCodeVehicule.js

/**
 * Génère le prochain code véhicule unique selon le type (VL, PL, SPL…)
 * @param {string} type - Type véhicule (VL, PL, SPL, TRR, SR, etc.)
 * @param {Array} existants - Liste des objets véhicules { codeVehicule }
 * @returns {string} Code unique ex: "PL001", "VL015"
 */
export function nextCodeVehicule(type, existants = []) {
  const prefix = (type || "VL").toUpperCase();
  // Regex pour matcher les codes du type concerné (ex: "PL023")
  const reg = new RegExp(`^${prefix}(\\d{3})$`);
  const nums = existants
    .map(v => v.codeVehicule)
    .filter(code => typeof code === "string" && reg.test(code))
    .map(code => parseInt(code.match(reg)[1], 10))
    .filter(n => !isNaN(n));
  const maxNum = nums.length > 0 ? Math.max(...nums) : 0;
  return prefix + String(maxNum + 1).padStart(3, "0");
}
