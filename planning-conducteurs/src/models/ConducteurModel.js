// src/models/ConducteurModel.js

const ConducteurModel = {
  id: "",                           // id (uuid, généré par Supabase)
  organisation_id: "",              // organisation_id (uuid, multi-tenant)
  code: "",                         // code_conducteur (unique par org)
  nom: "",
  prenom: "",
  dateNaissance: "",                // date_naissance
  numeroSecu: "",                   // numero_secu

  // Coordonnées
  tel: "",
  email: "",
  adresse: "",

  // Contrat & emploi
  statut: "Actif",                  // statut
  typeContrat: "",                  // type_contrat
  poste: "",                        // poste
  forfait: "",                      // forfait
  dateEntree: "",                   // date_entree
  dateSortie: "",                   // date_sortie
  dateDerniereVisiteMedicale: "",   // date_derniere_visite_medicale

  // Documents joints
  documents: [],                    // documents (jsonb)

  // Permis & formations
  permis: [],                       // permis (jsonb ou tableau)
  fimo: "",                         // fimo (date de validité)
  fco: "",                          // fco (date de validité)
  adr: "",                          // adr (date de validité)
  habilitations: [],                // habilitations (jsonb)

  // Compétences tournées
  competencesTournees: [],          // competences_tournees (jsonb)

  // Absences, incidents, affectations
  absences: [],                     // absences (jsonb)
  incidents: [],                    // incidents (jsonb)
  historiqueAffectations: [],       // historique_affectations (jsonb)

  // Suivi
  dateMAJ: "",                      // date_maj
  notes: ""
};

export default ConducteurModel;
