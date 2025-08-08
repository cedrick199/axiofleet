// /utils/mapVehiculeFromSupabase.js

function parseMaybeJson(value) {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  if (typeof value === "object") return value;
  try { return JSON.parse(value); } catch { return []; }
}

export function mapVehiculeFromSupabase(row) {
  return {
    id: row.id,
    immatriculation: row.immatriculation,
    codeVehicule: row.code_vehicule,
    typeVehicule: row.type_vehicule,
    marque: row.marque,
    modele: row.modele,
    anneeMiseEnCirculation: row.annee_mise_circulation,
    capacite: row.capacite,
    adr: row.adr,
    frigo: row.frigorifique,
    hayon: row.hayon,
    kilometrage: row.kilometrage,
    entretien: parseMaybeJson(row.entretien),
    documents: parseMaybeJson(row.documents),
    alertes: parseMaybeJson(row.alertes),
    disponibilite: parseMaybeJson(row.disponibilite),
    options: parseMaybeJson(row.options),
    statut: row.statut,
    observations: row.observations,
    historiqueAffectations: parseMaybeJson(row.historique_affectations),
    dateFinAssurance: row.date_fin_assurance || "",
    dateControleTechnique: row.date_controle_technique || "",
    dateProchaineEntretien: row.date_prochain_entretien || "",
    organisation_id: row.organisation_id,
    created_at: row.created_at,
    created_by: row.created_by,
  };
}
