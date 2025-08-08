/**
 * Fonction universelle : prend n’importe quel objet JS conducteur
 * → retourne un payload 100% SQL-ready pour Supabase, aligné sur le schéma de la table
 */
export default function sanitizeConducteurForSupabase(c) {
  function toDateOrNull(val) {
    if (!val) return null;
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
  }

  // On ne garde que les champs EXACTEMENT présents en base Supabase
  return {
    id: c.id,
    organisation_id: c.organisation_id,
    code: c.code || "",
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
    date_maj: c.date_maj ? new Date(c.date_maj).toISOString() : new Date().toISOString()
    // PAS d'autres champs, PAS d'alias legacy, PAS de pollution métier.
  };
}
