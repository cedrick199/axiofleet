/**
 * Mapping JS (front) → SQL (Supabase) pour INSERT/UPDATE
 * - Champs conformes au schéma de ta table
 * - Les types sont 100% maîtrisés
 * - NE JAMAIS inclure code_vehicule (géré côté DB/trigger)
 * - organisation_id TOUJOURS requis
 * - Toutes les dates : string ou null
 * - Toutes les listes : tableau []
 */
export function mapVehiculeToSupabase(form, organisation_id) {
  return {
    // Identité & classification
    immatriculation: form.immatriculation?.trim() || "",
    type_vehicule: form.typeVehicule || form.type || form.type_vehicule || "",
    marque: form.marque || "",
    modele: form.modele || "",
    organisation_id: organisation_id || "",

    // Champs numériques — TOUJOURS caster en Number/null
    annee_mise_circulation: form.anneeMiseEnCirculation !== undefined && form.anneeMiseEnCirculation !== ""
      ? Number(form.anneeMiseEnCirculation)
      : null,
    kilometrage: form.kilometrage !== undefined && form.kilometrage !== ""
      ? Number(form.kilometrage)
      : 0,

    // Capacités et options diverses
    capacite: form.capacite || "",
    adr: !!form.adr,
    frigorifique: !!form.frigorifique || !!form.frigo,
    hayon: !!form.hayon,

    // Statut
    statut: form.statut || "",
    observations: form.observations || "",

    // Documents, alertes, historiques, dispos, options : tjrs un tableau
    entretien: Array.isArray(form.entretien) ? form.entretien : [],
    documents: Array.isArray(form.documents) ? form.documents : [],
    alertes: Array.isArray(form.alertes) ? form.alertes : [],
    disponibilite: Array.isArray(form.disponibilite) ? form.disponibilite : [],
    options: Array.isArray(form.options) ? form.options : [],
    historique_affectations:
      Array.isArray(form.historiqueAffectations)
        ? form.historiqueAffectations
        : (Array.isArray(form.historique_affectations) ? form.historique_affectations : []),

    // Dates: string (YYYY-MM-DD) ou null
    date_fin_assurance: form.dateFinAssurance || null,
    date_controle_technique: form.dateControleTechnique || null,
    date_prochain_entretien: form.dateProchaineEntretien || null,

    // Ne jamais inclure:
    // - id (uuid auto)
    // - code_vehicule (auto géré DB, jamais en insert/update)
    // - created_at, created_by (auto DB)
  };
}