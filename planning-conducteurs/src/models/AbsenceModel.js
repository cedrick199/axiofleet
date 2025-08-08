// src/models/AbsenceModel.js

const AbsenceModel = {
  id: "", // Identifiant unique (ex: "ABS-1699977220001")
  
  // === Référencement du conducteur concerné ===
  conducteurCode: "", // Clé étrangère (correspond à ConducteurModel.code)

  // === Période de l'absence ===
  dateDebut: "", // Format ISO "YYYY-MM-DD"
  dateFin: "",   // Format ISO "YYYY-MM-DD"
  nbJours: 1,    // Calculé automatiquement à la sauvegarde

  // === Nature de l'absence ===
  type: "CP",           // Code visuel (ex: CP, RTT, MAL, AT…)
  apiType: "PAID_LEAVE",// Code standardisé API/IA (ex: "SICK", "MATERNITY")
  origine: "",          // Origine RH : "auto-déclarée", "certificat", "RH", etc.
  alerteCritique: false,// Absence critique impact planning / sécurité ?

  // === Justificatifs & documentation ===
  motif: "", // Ex: "arrêt maladie du 15/07", "formation FIMO"
  commentaire: "", // Note RH libre
  justificatif: null, // Objet { name, url, type }

  // === Statut de validation / conformité (future intégration RH ou IA) ===
  statut: "valide", // "valide", "en attente", "refusée"
  alertes: [],      // Liste des alertes détectées (ex: dépassement CP)
};

export default AbsenceModel;
