import ConducteurModel from "../models/ConducteurModel";

// Parseur JSON robuste (prend en charge array, objet, ou string JSON)
function safeJson(val, def = []) {
  if (val === null || val === undefined) return def;
  if (typeof val === "string") { try { return JSON.parse(val); } catch { return def; } }
  if (typeof val === "object") return val;
  return def;
}

/**
 * Mappe exhaustivement une ligne SQL Supabase -> objet JS Conducteur Axiofleet (tous champs front+SQL)
 * @param {object} row - Ligne SQL brute depuis Supabase
 * @returns {object} Objet Conducteur complet format front-end
 */
export default function mapConducteurFromSupabase(row) {
  if (!row) return null;
  return {
    ...ConducteurModel,      // fallback pour tout champ absent
    ...row,                 // future-proof (prend tout le reste)
    id: row.id,
    organisation_id: row.organisation_id,
    code: row.code_conducteur || row.code, // alias Excel/JS
    code_conducteur: row.code_conducteur || row.code, // SQL natif
    nom: row.nom,
    prenom: row.prenom,
    dateNaissance: row.date_naissance || row.dateNaissance,
    date_naissance: row.date_naissance || row.dateNaissance,
    numeroSecu: row.numero_secu || row.numeroSecu || row.securite_sociale,
    numero_secu: row.numero_secu || row.numeroSecu || row.securite_sociale,
    securiteSociale: row.securite_sociale || row.securiteSociale,
    carteIdentite: row.carte_identite || row.carteIdentite,
    carte_identite: row.carte_identite || row.carteIdentite,
    fichierCarteIdentiteRecto: row.fichier_carte_identite_recto || row.fichierCarteIdentiteRecto,
    fichier_carte_identite_recto: row.fichier_carte_identite_recto || row.fichierCarteIdentiteRecto,
    fichierCarteIdentiteVerso: row.fichier_carte_identite_verso || row.fichierCarteIdentiteVerso,
    fichier_carte_identite_verso: row.fichier_carte_identite_verso || row.fichierCarteIdentiteVerso,
    adresse: row.adresse,
    cp: row.cp || row.codePostal,
    codePostal: row.cp || row.codePostal,
    ville: row.ville,
    tel: row.tel || row.telephone,
    telephone: row.tel || row.telephone,
    email: row.email,
    statut: row.statut,
    typeContrat: row.type_contrat || row.typeContrat,
    type_contrat: row.type_contrat || row.typeContrat,
    forfait: row.forfait,
    poste: row.poste,
    dateEntree: row.date_entree || row.dateEntree,
    date_entree: row.date_entree || row.dateEntree,
    dateSortie: row.date_sortie || row.dateSortie,
    date_sortie: row.date_sortie || row.dateSortie,
    dateVisiteMedicale: row.date_visite_medicale || row.dateVisiteMedicale,
    date_visite_medicale: row.date_visite_medicale || row.dateVisiteMedicale,
    dateDerniereVisiteMedicale: row.date_visite_medicale || row.dateDerniereVisiteMedicale,
    date_derniere_medicale: row.date_visite_medicale || row.dateDerniereVisiteMedicale,
    numeroPermis: row.numero_permis || row.numeroPermis,
    numero_permis: row.numero_permis || row.numeroPermis,
    fichierPermisRecto: row.fichier_permis_recto || row.fichierPermisRecto,
    fichier_permis_recto: row.fichier_permis_recto || row.fichierPermisRecto,
    fichierPermisVerso: row.fichier_permis_verso || row.fichierPermisVerso,
    fichier_permis_verso: row.fichier_permis_verso || row.fichierPermisVerso,
    fichierContrat: row.fichier_contrat || row.fichierContrat,
    fichier_contrat: row.fichier_contrat || row.fichierContrat,
    // Champs JSONB (parse auto)
    permis: safeJson(row.permis, []),
    validitesPermis: safeJson(row.validites_permis || row.validitesPermis, {}),
    validites_permis: safeJson(row.validites_permis || row.validitesPermis, {}),
    formations: safeJson(row.formations, {}),
    formationsInternes: safeJson(row.formations_internes || row.formationsInternes, []),
    formations_internes: safeJson(row.formations_internes || row.formationsInternes, []),
    connaissancesTournees: safeJson(row.connaissances_tournees || row.connaissancesTournees, {}),
    connaissances_tournees: safeJson(row.connaissances_tournees || row.connaissancesTournees, {}),
    competencesTournees: safeJson(row.competences_tournees || row.competencesTournees, {}),
    competences_tournees: safeJson(row.competences_tournees || row.competencesTournees, {}),
    documents: safeJson(row.documents, []),
    absences: safeJson(row.absences, []),
    incidents: safeJson(row.incidents, []),
    habilitations: safeJson(row.habilitations, []),
    historiqueAffectations: safeJson(row.historique_affectations || row.historiqueAffectations, []),
    historique_affectations: safeJson(row.historique_affectations || row.historiqueAffectations, []),
    notes: row.notes || "",
    // Champs booléens : cast systématique
    fimo: !!row.fimo,
    fco: !!row.fco,
    adr: !!row.adr,
    // Champs front annexes
    dateMAJ: row.date_maj || row.dateMAJ || new Date().toISOString(),
    date_maj: row.date_maj || row.dateMAJ || new Date().toISOString(),
    // Pour traçabilité
    created_at: row.created_at,
    updated_at: row.updated_at,
    // Ajoute ici tout nouveau champ SQL ajouté ultérieurement...
  };
}
