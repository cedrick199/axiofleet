  const TourneeModel = {
  id: "",
  codeTournee: "",
  nomTournee: "",
  dateDebut: "",
  dateFin: "",
  statut: "Active", // ou autre
  clientsDesservis: [], // Array d’ID clients ou objets { clientId, nom }
  etapes: [
    {
      ordre: 1,
      typeEtape: "livraison", // "chargement", "transit", "pause", ...
      clientId: "",
      siteId: "",
      heure: "",
      contraintes: "", // texte ou structure
      // Ajout d’un sous-objet pour restrictions site/accès
      restrictions: {
        typeVehiculeInterdit: [], // ["PL", "SPL"], etc
        horairesInterdits: [],   // créneaux interdits
        ADR: false,              // Exige ADR ?
      }
    }
  ],
  typeMarchandise: "",
  typesVehiculeAutorises: [],
  typesVehiculeInterdits: [],
  conducteurs: [],
  documents: [],
  incidents: [],
  kmPrevu: "",
  tempsService: "",
  rentabilite: "",
  observations: ""
};
export default TourneeModel;
