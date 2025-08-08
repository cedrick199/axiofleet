// src/utils/exportVehicules.js
// 📦 Fonction d'export des véhicules depuis Supabase vers un fichier Excel

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { loadVehicules } from "./vehiculesSupabase"; // NE PAS MODIFIER

/**
 * Export le parc véhicules de Supabase vers un fichier Excel (.xlsx)
 * @param {string} organisation_id - L'identifiant de l'organisation à exporter
 * @param {string} filename - Nom du fichier Excel exporté (optionnel)
 */
export async function exportParcToExcel(organisation_id, filename = "Parc_Vehicules.xlsx") {
  // Charge le parc depuis Supabase
  const parc = await loadVehicules(organisation_id);

  if (!parc || parc.length === 0) {
    alert("Aucun véhicule à exporter.");
    return;
  }

  const data = parc.map((v) => ({
    Code: v.codeVehicule,
    Immatriculation: v.immatriculation,
    Type: v.typeVehicule,
    Marque: v.marque,
    Modèle: v.modele,
    Annee: v.anneeMiseEnCirculation,
    Etat: v.etat,
    Hayon: v.hayon ? "Oui" : "Non",
    Frigo: v.frigo ? "Oui" : "Non",
    ADR: v.adr ? "Oui" : "Non",
    Kilometrage: v.kilometrage,
    Date_MES: v.dateMiseEnService,
    Fin_Assurance: v.dateFinAssurance,
    Controle_Technique: v.dateControleTechnique,
    Prochain_Entretien: v.dateProchaineEntretien,
    Date_MAJ: v.dateMAJ,
    Observations: v.observations || ""
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Parc");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array"
  });
  const blob = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });
  saveAs(blob, filename);
}
