// src/Components/Tournees/ImportTourneesDialog.jsx

import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Stack,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Alert,
  LinearProgress,
} from "@mui/material";
import Papa from "papaparse";
import * as XLSX from "xlsx";

// Mapping colonne (simulateur "IA" minimaliste, à booster plus tard)
const SUGGESTED_FIELDS = [
  { key: "codeTournee", labels: ["code", "code tournée", "code_tournee", "id"] },
  { key: "nomTournee", labels: ["nom", "libelle", "nom tournée", "nom_tournee"] },
  { key: "typedeTournee", labels: ["type", "type_tournee"] },
  { key: "statut", labels: ["statut", "status"] },
  { key: "client", labels: ["client", "client_id"] },
  { key: "contactClient", labels: ["contact", "contact client", "contactClient"] },
  { key: "siteDepart", labels: ["site depart", "siteDepart"] },
  { key: "dateDebut", labels: ["date début", "debut", "dateDebut", "date_debut"] },
  { key: "joursdelivraison", labels: ["jours", "jours_tournee", "days"] },
  { key: "heureDepart", labels: ["heure depart", "heureDepart"] },
  { key: "conducteurs", labels: ["conducteur", "conducteurs", "drivers"] },
  { key: "typesVehiculeAutorises", labels: ["vehicules autorises", "typesVehiculeAutorises"] },
  { key: "typesVehiculeInterdits", labels: ["vehicules interdits", "typesVehiculeInterdits"] },
  { key: "typeMarchandise", labels: ["type marchandise", "marchandise"] },
  { key: "chargementAssiste", labels: ["chargement assisté", "chargementAssiste"] },
  { key: "contraintes", labels: ["contraintes", "contraintes horaires"] },
  { key: "particularites", labels: ["particularités", "particularites"] },
  { key: "consignes", labels: ["consignes", "consignes spécifiques"] },
  { key: "documents", labels: ["documents"] },
  { key: "incidents", labels: ["incidents"] },
  { key: "etapes", labels: ["etapes", "sites livraison", "sitesLivraison", "livraisons", "steps"] },
  { key: "kmPrevu", labels: ["km", "kmPrevu", "kilometrage"] },
  { key: "tempsService", labels: ["temps service", "tempsService", "heures", "duree"] },
  { key: "rentabilite", labels: ["rentabilite", "rentabilité"] },
  { key: "observations", labels: ["observations", "notes"] },
];

function suggestField(column) {
  const lower = column.toLowerCase();
  const field = SUGGESTED_FIELDS.find((f) =>
    f.labels.some((l) => lower.includes(l))
  );
  return field ? field.key : "";
}

export default function ImportTourneesDialog({ open, onClose, onImport }) {
  const [imported, setImported] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [mapping, setMapping] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Gère import fichier (CSV/XLSX/JSON)
  const handleFile = async (e) => {
    setError("");
    setImported([]);
    setHeaders([]);
    setMapping({});
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true);

    let data = [];
    try {
      if (file.name.endsWith(".csv")) {
        const text = await file.text();
        data = Papa.parse(text, { header: true, skipEmptyLines: true }).data;
      } else if (file.name.endsWith(".xlsx") || file.name.endsWith(".xls")) {
        const wb = XLSX.read(await file.arrayBuffer(), { type: "buffer" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        data = XLSX.utils.sheet_to_json(ws);
      } else if (file.name.endsWith(".json")) {
        data = JSON.parse(await file.text());
      } else {
        setError("Format non supporté. Utilise CSV, Excel, ou JSON.");
        setLoading(false);
        return;
      }
    } catch (e) {
      setError("Erreur de lecture du fichier.");
      setLoading(false);
      return;
    }

    if (!data.length) {
      setError("Aucune donnée trouvée.");
      setLoading(false);
      return;
    }
    const cols = Object.keys(data[0]);
    setHeaders(cols);

    // Mapping IA simulé sur chaque colonne
    const autoMap = {};
    cols.forEach((col) => {
      autoMap[col] = suggestField(col);
    });
    setMapping(autoMap);
    setImported(data);
    setLoading(false);
  };

  // Permet à l'utilisateur de choisir la correspondance colonne/champ
  const handleMappingChange = (col, val) => {
    setMapping((prev) => ({ ...prev, [col]: val }));
  };

  // Conversion des données brutes en modèle Tournee
  const transformRows = () => {
    return imported.map((row) => {
      const obj = {};
      headers.forEach((col) => {
        const field = mapping[col];
        if (!field) return; // Ignore les colonnes non mappées
        let val = row[col];
        // Post-traitement spécial :
        if (field === "jours" && typeof val === "string")
          val = val.split(/[;, ]+/).map((v) => v.trim()).filter(Boolean);
        if (
          (field === "typesVehiculeAutorises" || field === "typesVehiculeInterdits" || field === "conducteurs") &&
          typeof val === "string"
        )
          val = val.split(/[;, ]+/).map((v) => v.trim()).filter(Boolean);
        if (field === "etapes" && typeof val === "string") {
          try {
            val = JSON.parse(val);
          } catch {
            // Si ce n'est pas du JSON, laisser tel quel
          }
        }
        obj[field] = val;
      });
      if (!obj.codeTournee) obj.codeTournee = Math.random().toString(36).substring(2, 9);
      obj.id = obj.codeTournee; // L’id = code tournée
      return obj;
    });
  };

  // Envoi vers le parent
  const handleImport = () => {
    if (!headers.length) return;
    const tournees = transformRows();
    if (tournees.length === 0) {
      setError("Rien à importer.");
      return;
    }
    onImport && onImport(tournees);
    onClose();
  };

  // Fermeture : reset tout
  const handleClose = () => {
    setImported([]);
    setHeaders([]);
    setMapping({});
    setError("");
    setLoading(false);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
      <DialogTitle>Importer des tournées (Excel, CSV, JSON)</DialogTitle>
      <DialogContent>
        <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
          <Button
            variant="contained"
            component="label"
            disabled={loading}
          >
            Sélectionner un fichier
            <input
              type="file"
              accept=".csv,.xlsx,.xls,.json"
              hidden
              onChange={handleFile}
            />
          </Button>
          {loading && <LinearProgress sx={{ flex: 1, my: "auto" }} />}
        </Stack>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {imported.length > 0 && (
          <>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              <b>{imported.length}</b> ligne(s) détectée(s) dans le fichier.<br />
              <small>
                <i>Vérifie l’aperçu et le mapping ci-dessous avant d’importer.</i>
              </small>
            </Typography>
            <Table size="small" sx={{ mb: 2 }}>
              <TableHead>
                <TableRow>
                  {headers.map((col) => (
                    <TableCell key={col}>
                      <Stack spacing={0.5}>
                        <b>{col}</b>
                        <Chip
                          size="small"
                          color={mapping[col] ? "primary" : "default"}
                          label={mapping[col] || "Ignoré"}
                          sx={{ minWidth: 80 }}
                        />
                        <select
                          style={{ width: "100%" }}
                          value={mapping[col] || ""}
                          onChange={(e) =>
                            handleMappingChange(col, e.target.value)
                          }
                        >
                          <option value="">Ignorer</option>
                          {SUGGESTED_FIELDS.map((f) => (
                            <option value={f.key} key={f.key}>
                              {f.key}
                            </option>
                          ))}
                        </select>
                      </Stack>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {imported.slice(0, 5).map((row, i) => (
                  <TableRow key={i}>
                    {headers.map((col) => (
                      <TableCell key={col}>
                        {Array.isArray(row[col])
                          ? row[col].join(", ")
                          : String(row[col] ?? "")}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Alert severity="info" sx={{ mb: 2 }}>
              <b>Info :</b> seules les <b>5 premières lignes</b> sont affichées en aperçu.<br />
              Les lignes déjà existantes (même code tournée) seront mises à jour.
            </Alert>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Annuler</Button>
        <Button
          onClick={handleImport}
          variant="contained"
          disabled={!imported.length}
        >
          Importer
        </Button>
      </DialogActions>
    </Dialog>
  );
}
