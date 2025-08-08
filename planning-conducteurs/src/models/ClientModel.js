// Un client = un donneur d’ordre, avec n sites de livraison et d’autres métadonnées premium
const ClientModel = {
  id: "",             // Identifiant unique (auto)
  nom: "",            // Raison sociale
  codeClient: "",     // Code client court
  type: "",           // Type client (Chargeur, Groupement, Distributeur, etc.)
  contact: "",        // Contact principal
  telephone: "",
  email: "",
  adresseFacturation: "",
  siret: "",
  tvaIntra: "",
  refExterne: "",     // Clé ERP, GESCOM, etc.
  actif: true,        // Client actif/inactif
  notes: "",
  // Sites de livraison (array)
  sites: [
    {
      id: "",              // ID site unique (auto)
      nom: "",             // Nom site ou lieu
      codeSite: "",        // Code court
      adresse: "",
      cp: "",
      ville: "",
      pays: "",
      coord: [0, 0],       // [lat, lon]
      contactSite: "",
      telSite: "",
      mailSite: "",
      geoFence: null,      // Zone de géoloc, polygon, rayon, etc.
      acces: "",           // Infos accès, horaires, consignes
      isPrincipal: false,  // Si site de facturation par défaut
      notes: "",
    }
  ],
  // Métadonnées avancées
  groupes: [],          // Groupes ou catégories client
  conditionsPaiement: "",   // Paiement 30j fin de mois, etc.
  iban: "",
  bic: "",
  refFacture: "",
  historique: [],
  custom: {},           // Champ IA-ready (propriétés dynamiques)
};
export default ClientModel;
