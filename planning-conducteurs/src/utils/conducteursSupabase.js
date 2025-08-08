// src/utils/conducteursSupabase.js
// 🔒 Toutes les opérations sont filtrées par organisation_id (multi-tenant)
// ⚡️ CRUD, import/export, mapping JS/SQL, fallback localStorage si offline

import { supabase } from "./supabaseClient";
import ConducteurModel from "../models/ConducteurModel";
import { loadConducteurs as loadLocal, saveConducteurs as saveLocal } from "./localStorageConducteurs";

// ===== COLONNES AUTORISÉES (doivent correspondre à ta table SQL "conducteurs") ===== //
const COLUMNS_SUPABASE = [
  "id",
  "organisation_id",
  "code_conducteur",
  "nom",
  "prenom",
  "date_naissance",
  "date_entree",
  "date_sortie",
  "statut",
  "poste",
  "type_contrat",
  "forfait",
  "tel",
  "email",
  "adresse",
  "cp",
  "ville",
  "numero_secu",
  "carte_identite",
  "securite_sociale",
  "fichier_contrat",
  "fichier_carte_identite_recto",
  "fichier_carte_identite_verso",
  "fichier_securite_sociale",
  "numeropermis",
  "numero_permis",
  "permis_b",
  "permis_c",
  "permis_ec",
  "validitepermis_c",
  "validitepermis_ec",
  "fimo",
  "fco",
  "adr",
  "fimo_validite",
  "fco_validite",
  "adr_validite",
  "fimo_fichier",
  "fco_fichier",
  "adr_fichier",
  "formations",
  "formations_internes",
  "formations_array",
  "documents",
  "notes",
  "absences",
  "incidents",
  "historique_affectations",
  "competences_tournees",
  "connaissances_tournees",
  "date_visite_medicale",
  "date_maj"
  // Surtout PAS de "date_creation"
];

// Helper: filtre un objet JS pour n’envoyer à Supabase QUE les colonnes SQL existantes
function filterToSupabaseCols(obj) {
  const out = {};
  for (const key of COLUMNS_SUPABASE) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) out[key] = obj[key];
  }
  return out;
}

// ====== MAPPING JS->SQL avec whitelist stricte ====== //
export function mapConducteurToSupabase(c, organisation_id) {
  function toDateOrNull(val) {
    if (!val) return null;
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
  }
  function toBool(val) {
    if (val === true) return true;
    if (val === false) return false;
    if (typeof val === "string") {
      const v = val.trim().toLowerCase();
      if (["oui", "true", "1"].includes(v)) return true;
      if (["non", "false", "0"].includes(v)) return false;
      return false;
    }
    if (typeof val === "number") return val === 1;
    return false;
  }
  // Construction brute complète
  const fullObj = {
    id: c.id,
    organisation_id: organisation_id || c.organisation_id,
    code_conducteur: c.code_conducteur || c.code || "",
    nom: c.nom || "",
    prenom: c.prenom || "",
    date_naissance: toDateOrNull(c.dateNaissance || c.date_naissance || c.datenaissance),
    date_entree: toDateOrNull(c.dateEntree || c.date_entree || c.dateentree),
    date_sortie: toDateOrNull(c.dateSortie || c.date_sortie || c.datesortie),
    statut: c.statut || "Actif",
    poste: c.poste || "",
    type_contrat: c.typeContrat || c.type_contrat || c.typecontrat || "",
    forfait: c.forfait || "",
    tel: c.tel || "",
    email: c.email || "",
    adresse: c.adresse || "",
    cp: c.cp || "",
    ville: c.ville || "",
    numero_secu: c.numeroSecu || c.numero_secu || "",
    carte_identite: c.carteIdentite || c.carte_identite || "",
    securite_sociale: c.securiteSociale || c.securite_sociale || "",
    fichier_contrat: c.fichierContrat || c.fichier_contrat || "",
    fichier_carte_identite_recto: c.fichierCarteIdentiteRecto || c.fichier_carte_identite_recto || "",
    fichier_carte_identite_verso: c.fichierCarteIdentiteVerso || c.fichier_carte_identite_verso || "",
    fichier_securite_sociale: c.fichierSecuriteSociale || c.fichier_securite_sociale || "",
    numeropermis: c.numeroPermis || c.numeropermis || c.numero_permis || "",
    numero_permis: c.numeroPermis || c.numeropermis || c.numero_permis || "",
    permis_b: toBool(c.permis_b || c.permis?.B),
    permis_c: toBool(c.permis_c || c.permis?.C),
    permis_ec: toBool(c.permis_ec || c.permis?.EC),
    validitepermis_c: toDateOrNull(c.validitePermisC || c.validitepermis_c),
    validitepermis_ec: toDateOrNull(c.validitePermisEC || c.validitepermis_ec),
    fimo: toBool(c.fimo),
    fco: toBool(c.fco),
    adr: toBool(c.adr),
    fimo_validite: toDateOrNull(c.fimo_validite || c.formations?.FIMO?.validite),
    fco_validite: toDateOrNull(c.fco_validite || c.formations?.FCO?.validite),
    adr_validite: toDateOrNull(c.adr_validite || c.formations?.ADR?.validite),
    fimo_fichier: c.fimo_fichier || c.formations?.FIMO?.fichier || "",
    fco_fichier: c.fco_fichier || c.formations?.FCO?.fichier || "",
    adr_fichier: c.adr_fichier || c.formations?.ADR?.fichier || "",
    formations: c.formations || {},
    formations_internes: c.formationsInternes || c.formations_internes || [],
    formations_array: c.formationsArray || c.formations_array || [],
    documents: c.documents || [],
    notes: c.notes || "",
    absences: c.absences || [],
    incidents: c.incidents || [],
    historique_affectations: c.historiqueAffectations || c.historique_affectations || [],
    competences_tournees: c.competencesTournees || c.competences_tournees || {},
    connaissances_tournees: c.connaissancesTournees || c.connaissances_tournees || {},
    date_visite_medicale: toDateOrNull(
      c.dateDerniereVisiteMedicale || c.date_visite_medicale || c.dateVisiteMedicale || c.datevisitemedicale
    ),
    date_maj: c.date_maj ? new Date(c.date_maj).toISOString() : new Date().toISOString(),
    // PAS de "date_creation"
  };
  // ===> On filtre AVANT tout envoi SQL
  return filterToSupabaseCols(fullObj);
}

/**
 * Map SQL -> Conducteur JS front (format Axiofleet)
 */
export function mapConducteurFromSupabase(row) {
  if (!row) return null;
  return {
    ...ConducteurModel,
    ...row,
    id: row.id,
    code_conducteur: row.code_conducteur,
    nom: row.nom,
    prenom: row.prenom,
    dateNaissance: row.date_naissance || row.datenaissance,
    numeroSecu: row.numero_secu || row.numeroSecu,
    tel: row.tel,
    email: row.email,
    adresse: row.adresse,
    statut: row.statut,
    typeContrat: row.type_contrat || row.typeContrat,
    poste: row.poste,
    forfait: row.forfait,
    dateEntree: row.date_entree || row.dateEntree,
    dateSortie: row.date_sortie || row.dateSortie,
    dateDerniereVisiteMedicale: row.date_visite_medicale || row.dateVisiteMedicale,
    documents: row.documents || [],
    permis: row.permis || [],
    permis_b: row.permis_b,
    permis_c: row.permis_c,
    permis_ec: row.permis_ec,
    validitesPermis: row.validites_permis || {},
    validitePermisC: row.validitepermis_c,
    validitePermisEC: row.validitepermis_ec,
    habilitations: row.habilitations || [],
    absences: row.absences || [],
    incidents: row.incidents || [],
    historiqueAffectations: row.historique_affectations || row.historiqueAffectations || [],
    competencesTournees: row.competences_tournees || row.competencesTournees || {},
    connaissancesTournees: row.connaissances_tournees || row.connaissancesTournees || {},
    formations: row.formations || {},
    formationsInternes: row.formations_internes || row.formationsInternes || [],
    notes: row.notes || "",
    organisation_id: row.organisation_id,
    fichierContrat: row.fichier_contrat || "",
    carteIdentite: row.carte_identite || "",
    fichierCarteIdentiteRecto: row.fichier_carte_identite_recto || "",
    fichierCarteIdentiteVerso: row.fichier_carte_identite_verso || "",
    securiteSociale: row.securite_sociale || "",
    fichierSecuriteSociale: row.fichier_securite_sociale || "",
    fichierPermisRecto: row.fichier_permis_recto || "",
    fichierPermisVerso: row.fichier_permis_verso || "",
    fimo: row.fimo,
    fco: row.fco,
    adr: row.adr,
    fimo_validite: row.fimo_validite,
    fimo_fichier: row.fimo_fichier,
    fco_validite: row.fco_validite,
    fco_fichier: row.fco_fichier,
    adr_validite: row.adr_validite,
    adr_fichier: row.adr_fichier,
  };
}

// Charge tous les conducteurs de l’organisation (fallback localStorage si offline)
export async function loadConducteurs(organisation_id) {
  try {
    const { data, error } = await supabase
      .from("conducteurs")
      .select("*")
      .eq("organisation_id", organisation_id);
    if (error) {
      console.error("Erreur Supabase loadConducteurs:", error);
      throw error;
    }
    const conducteurs = (data || []).map(mapConducteurFromSupabase);
    saveLocal(conducteurs); // Synchro locale
    return conducteurs;
  } catch (err) {
    console.error("Fallback localStorage (loadConducteurs) :", err);
    return loadLocal();
  }
}

// Insert un nouveau conducteur
export async function insertConducteur(conducteur, organisation_id) {
  const insertObj = mapConducteurToSupabase({ ...conducteur, organisation_id }, organisation_id);
  const { data, error } = await supabase
    .from("conducteurs")
    .insert([insertObj])
    .select();
  if (error) {
    console.error("Erreur Supabase insertConducteur:", error);
    throw error;
  }
  if (!data || data.length === 0) return null;
  return mapConducteurFromSupabase(data[0]);
}

// Met à jour un conducteur existant (id/code_conducteur unique)
export async function updateConducteur(conducteur, organisation_id) {
  const updateObj = mapConducteurToSupabase({ ...conducteur, organisation_id }, organisation_id);
  const { data, error } = await supabase
    .from("conducteurs")
    .update(updateObj)
    .eq("code_conducteur", conducteur.code_conducteur)
    .eq("organisation_id", organisation_id)
    .select();
  if (error) {
    console.error("Erreur Supabase updateConducteur:", error);
    throw error;
  }
  if (!data || data.length === 0) return null;
  return mapConducteurFromSupabase(data[0]);
}

// Mise à jour de masse (batch avec sanitize/mapping)
export async function updateConducteurs(conducteurs, organisation_id) {
  const results = [];
  for (const conducteur of conducteurs) {
    try {
      const conducteurMapped = mapConducteurToSupabase({ ...conducteur, organisation_id }, organisation_id);
      const res = await updateConducteur(conducteurMapped, organisation_id);
      if (res) results.push(res);
    } catch (err) {
      console.error(`Erreur updateConducteur (code_conducteur: ${conducteur.code_conducteur})`, err);
    }
  }
  return results;
}

// Supprime un conducteur
export async function deleteConducteur(code_conducteur, organisation_id) {
  const { error } = await supabase
    .from("conducteurs")
    .delete()
    .eq("code_conducteur", code_conducteur)
    .eq("organisation_id", organisation_id);
  if (error) {
    console.error("Erreur Supabase deleteConducteur:", error);
    throw error;
  }
  return true;
}

// Import de masse (upsert possible)—ROBUSTE: nettoyage strict AVANT chaque envoi
export async function importConducteurs(conducteurs, organisation_id, { upsert = false } = {}) {
  const mapped = conducteurs.map(c => mapConducteurToSupabase({ ...c, organisation_id }, organisation_id));
  let query;
  if (upsert) {
    query = supabase
      .from("conducteurs")
      .upsert(mapped, { onConflict: "organisation_id,code_conducteur" })
      .select();
  } else {
    query = supabase
      .from("conducteurs")
      .insert(mapped)
      .select();
  }
  const { data, error } = await query;
  if (error) {
    console.error("Erreur Supabase importConducteurs:", error);
    throw error;
  }
  if (!data) return [];
  return data.map(mapConducteurFromSupabase);
}

// Export JSON (download snapshot)
export async function exportConducteurs(organisation_id) {
  const conducteurs = await loadConducteurs(organisation_id);
  const blob = new Blob([JSON.stringify(conducteurs, null, 2)], { type: "application/json" });
  return blob;
}
