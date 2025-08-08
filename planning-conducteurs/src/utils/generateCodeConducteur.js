// src/utils/generateCodeConducteur.js

/**
 * Génère un code conducteur unique sur la base des initiales et du dernier index utilisé.
 * @param {string} nom - Nom du conducteur
 * @param {string} prenom - Prénom du conducteur
 * @param {string[]} codesExistants - Liste des codes déjà utilisés dans le TMS
 * @returns {string}
 */
export default function generateCodeConducteur(nom, prenom, codesExistants = []) {
  if (!nom || !prenom) return "";
  const base = (nom[0] + prenom[0]).toUpperCase();
  // Récupère tous les indices déjà utilisés pour ces initiales
  const indices = codesExistants
    .filter(c => c.startsWith(base))
    .map(c => parseInt(c.slice(2)))
    .filter(x => !isNaN(x));
  // Trouve le 1er index libre
  let idx = 1;
  while (indices.includes(idx)) idx++;
  return base + String(idx).padStart(3, "0");
}
