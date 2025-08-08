import { supabase } from "./supabaseClient";

// Mapping JS → SQL
export function mapVehiculeToSupabase(form, organisation_id) {
  return {
    immatriculation: form.immatriculation || "",
    code_vehicule: form.codeVehicule || form.code_vehicule || "",
    type_vehicule: form.typeVehicule || form.type_vehicule || form.type || "",
    marque: form.marque || "",
    modele: form.modele || "",
    annee_mise_circulation: Number(form.anneeMiseEnCirculation || form.annee_mise_circulation) || null,
    capacite: form.capacite || "",
    adr: !!form.adr,
    frigorifique: !!form.frigorifique || !!form.frigo,
    hayon: !!form.hayon,
    kilometrage: Number(form.kilometrage) || 0,
    entretien: Array.isArray(form.entretien) ? form.entretien : [],
    documents: Array.isArray(form.documents) ? form.documents : [],
    alertes: Array.isArray(form.alertes) ? form.alertes : [],
    disponibilite: Array.isArray(form.disponibilite) ? form.disponibilite : [],
    options: Array.isArray(form.options) ? form.options : [],
    statut: form.statut || "",
    observations: form.observations || "",
    historique_affectations: Array.isArray(form.historiqueAffectations)
      ? form.historiqueAffectations
      : (Array.isArray(form.historique_affectations) ? form.historique_affectations : []),
    date_fin_assurance: form.dateFinAssurance || null,
    date_controle_technique: form.dateControleTechnique || null,
    date_prochain_entretien: form.dateProchaineEntretien || null,
    organisation_id: organisation_id || "",
  };
}

// Mapping SQL → JS (camelCase, robustesse totale)
function parseMaybeJson(value) {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}

export function mapVehiculeFromSupabase(row) {
  return {
    id: row.id,
    organisation_id: row.organisation_id,
    codeVehicule: row.code_vehicule || "",
    immatriculation: row.immatriculation || "",
    typeVehicule: row.type_vehicule || "",
    marque: row.marque || "",
    modele: row.modele || "",
    anneeMiseEnCirculation: row.annee_mise_circulation || "",
    capacite: row.capacite || "",
    adr: !!row.adr,
    frigo: !!row.frigorifique,
    hayon: !!row.hayon,
    kilometrage: Number(row.kilometrage) || 0,
    entretien: parseMaybeJson(row.entretien),
    documents: parseMaybeJson(row.documents),
    alertes: parseMaybeJson(row.alertes),
    disponibilite: parseMaybeJson(row.disponibilite),
    options: parseMaybeJson(row.options),
    statut: row.statut || "",
    observations: row.observations || "",
    historiqueAffectations: parseMaybeJson(row.historique_affectations),
    dateFinAssurance: row.date_fin_assurance || "",
    dateControleTechnique: row.date_controle_technique || "",
    dateProchaineEntretien: row.date_prochain_entretien || "",
    created_by: row.created_by,
    created_at: row.created_at,
  };
}

// CRUD

/**
 * CHARGER tous les véhicules d'une organisation (trié immat)
 */
export async function loadVehicules(organisation_id) {
  if (!organisation_id) return [];
  const { data, error } = await supabase
    .from("vehicules")
    .select("*")
    .eq("organisation_id", organisation_id)
    .order("immatriculation", { ascending: true });
  if (error) throw new Error(error.message);
  return (data || []).map(mapVehiculeFromSupabase);
}

/**
 * AJOUTER un véhicule (insert, sans code_vehicule, autogénéré SQL)
 */
export async function insertVehiculeSupabase(vehicule, organisation_id) {
  if (!vehicule || !organisation_id) throw new Error("Paramètres manquants (insertVehiculeSupabase)");
  const toInsert = mapVehiculeToSupabase(vehicule, organisation_id);
  delete toInsert.code_vehicule; // Laisse SQL générer si besoin
  const { data, error } = await supabase
    .from("vehicules")
    .insert([toInsert])
    .select();
  if (error) throw new Error(error.message);
  return data && data[0] ? mapVehiculeFromSupabase(data[0]) : null;
}

/**
 * UPDATE véhicule (modification stricte: ne JAMAIS toucher code_vehicule!)
 */
export async function updateVehiculeSupabase(vehicule, organisation_id) {
  if (!vehicule?.immatriculation || !organisation_id) throw new Error("Paramètres manquants (updateVehiculeSupabase)");
  const toUpdate = mapVehiculeToSupabase(vehicule, organisation_id);
  delete toUpdate.code_vehicule; // NE JAMAIS UPDATE LE CODE (clé métier)
  const { data, error } = await supabase
    .from("vehicules")
    .update(toUpdate)
    .eq("immatriculation", vehicule.immatriculation)
    .eq("organisation_id", organisation_id)
    .select();
  if (error) throw new Error(error.message);
  return data && data[0] ? mapVehiculeFromSupabase(data[0]) : null;
}

/**
 * UPSERT (ajout ou update selon existence)
 * ⚠️ Pratique pour l'import CSV/Excel, JAMAIS en front standard (toujours insert/update précis).
 */
export async function upsertVehiculeSupabase(vehicule, organisation_id) {
  if (!vehicule || !organisation_id) throw new Error("Paramètres manquants (upsertVehiculeSupabase)");
  const toUpsert = mapVehiculeToSupabase(vehicule, organisation_id);
  const { data, error } = await supabase
    .from("vehicules")
    .upsert([toUpsert], { onConflict: "immatriculation,organisation_id", returning: "representation" });
  if (error) throw new Error(error.message);
  return data && data[0] ? mapVehiculeFromSupabase(data[0]) : null;
}

/**
 * SUPPRIMER un véhicule
 */
export async function deleteVehiculeSupabase(immatriculation, organisation_id) {
  if (!immatriculation || !organisation_id) return false;
  const { error } = await supabase
    .from("vehicules")
    .delete()
    .eq("immatriculation", immatriculation)
    .eq("organisation_id", organisation_id);
  if (error) throw new Error(error.message);
  return true;
}

/**
 * IMPORT (batch) — pour import Excel/CSV
 */
export async function importVehiculesSupabase(vehicules, organisation_id) {
  if (!Array.isArray(vehicules) || vehicules.length === 0 || !organisation_id) return [];
  const lot = vehicules.map(v => mapVehiculeToSupabase(v, organisation_id));
  const { data, error } = await supabase
    .from("vehicules")
    .upsert(lot, { onConflict: "immatriculation,organisation_id", returning: "representation" });
  if (error) throw new Error(error.message);
  return (data || []).map(mapVehiculeFromSupabase);
}

/**
 * CHARGER un véhicule par immat
 */
export async function loadVehiculeByImmat(immatriculation, organisation_id) {
  if (!immatriculation || !organisation_id) return null;
  const { data, error } = await supabase
    .from("vehicules")
    .select("*")
    .eq("immatriculation", immatriculation)
    .eq("organisation_id", organisation_id)
    .maybeSingle();
  if (error && error.code !== 'PGRST116') throw new Error(error.message);
  return data ? mapVehiculeFromSupabase(data) : null;
}

/**
 * Vérifie existence véhicule (immatriculation/org)
 */
export async function vehiculeExists(immatriculation, organisation_id) {
  if (!immatriculation || !organisation_id) return false;
  const { count, error } = await supabase
    .from("vehicules")
    .select("*", { count: "exact", head: true })
    .eq("immatriculation", immatriculation)
    .eq("organisation_id", organisation_id);
  if (error) throw new Error(error.message);
  return (count || 0) > 0;
}
