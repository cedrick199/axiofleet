// utils/generateCodeClient.js

/**
 * Génère un code client au format ABC001 où
 * - ABC = 3 premières lettres du nom (majuscules, accents retirés, pads "X" si besoin)
 * - 001 = compteur séquentiel par préfixe
 * @param {string} nomClient - Nom du client
 * @param {Array} existants - Tableau des clients existants (contenant le champ .code)
 * @returns {string} Code client généré
 */
function cleanPrefix(nom) {
  // On retire les accents et caractères spéciaux
  let prefix = nom.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  prefix = prefix.replace(/[^a-zA-Z0-9]/g, ""); // lettres et chiffres uniquement
  prefix = prefix.toUpperCase().slice(0, 3);
  // Si moins de 3 caractères, pad par X
  return prefix.padEnd(3, "X");
}

export default function generateCodeClient(nomClient, existants = []) {
  if (!nomClient) return "";
  const prefix = cleanPrefix(nomClient);
  const reg = new RegExp(`^${prefix}(\\d{3})$`);
  const nums = existants
    .map(c => c.code)
    .filter(code => typeof code === "string" && reg.test(code))
    .map(code => parseInt(code.match(reg)[1], 10));
  const maxNum = nums.length > 0 ? Math.max(...nums) : 0;
  return prefix + String(maxNum + 1).padStart(3, "0");
}
