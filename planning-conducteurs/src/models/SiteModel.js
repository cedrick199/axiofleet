// src/models/SiteModel.js

const SiteModel = {
  id: "",
  nom: "",
  codeSite: "",
  // Multi-rôles : ["livraison", "chargement", "facturation", "dépôt", ...]
  roles: [], // ← principal changement !
  adresse: "",
  cp: "",
  ville: "",
  pays: "FR",
  lat: "",      // string ou number, à standardiser si besoin
  lon: "",
  siret: "",
  emailSite: "",
  telSite: "",
  contactSite: "",
  particularites: "",
  notes: "",
  typeSite: undefined,
  // Optionnel pour transition
  coord: undefined, // [lat, lon] si besoin rétro-compatibilité carto
};

export default SiteModel;