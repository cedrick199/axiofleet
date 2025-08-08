/**
 * Mappe un objet Conducteur Axiofleet -> payload SQL pour Supabase
 * @param {object} c - Objet Conducteur format JS/front
 * @returns {object} Objet prêt pour insert/update Supabase (structure strictement conforme à la table)
 */
export default function mapConducteurToSupabase(c) {
  function toDateOrNull(val) {
    if (!val) return null;
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
  }

  return {
    // Clés principales (adaptées à la table Supabase)
    id: c.id,
    organisation_id: c.organisation_id,
    code: (c.forceAutoCode ? "" : (c.code || "")),
    nom: c.nom || "",
    prenom: c.prenom || "",
    date_naissance: toDateOrNull(c.dateNaissance || c.date_naissance),
    numero_secu: c.numeroSecu || c.numero_secu || "",
    tel: c.tel || "",
    email: c.email || "",
    adresse: c.adresse || "",
    cp: c.cp || "",
    ville: c.ville || "",
    statut: c.statut || "Actif",
    type_contrat: c.typeContrat || c.type_contrat || "",
    forfait: c.forfait || "",
    poste: c.poste || "",
    date_entree: toDateOrNull(c.dateEntree || c.date_entree),
    date_sortie: toDateOrNull(c.dateSortie || c.date_sortie),
    date_visite_medicale: toDateOrNull(c.dateDerniereVisiteMedicale || c.date_visite_medicale),
    permis: Array.isArray(c.permis) ? c.permis : [],
    validites_permis: typeof c.validitesPermis === "object" ? c.validitesPermis : {},
    habilitations: Array.isArray(c.habilitations) ? c.habilitations : [],
    documents: Array.isArray(c.documents) ? c.documents : [],
    absences: Array.isArray(c.absences) ? c.absences : [],
    incidents: Array.isArray(c.incidents) ? c.incidents : [],
    historique_affectations: Array.isArray(c.historiqueAffectations) ? c.historiqueAffectations : [],
    competences_tournees: typeof c.competencesTournees === "object" ? c.competencesTournees : {},
    connaissances_tournees: typeof c.connaissancesTournees === "object" ? c.connaissancesTournees : {},
    notes: c.notes || "",
    date_maj: new Date().toISOString()
    // PAS d'autres champs ! Adapter uniquement si ta table évolue.
  };
}
