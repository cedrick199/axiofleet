// src/Components/Tournees/ImportTourneesDialog.jsx
import React, { useState } from "react";
import Stack from "@mui/material/Stack";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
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

const MAPPING_DEFAULT = {
  codeTournee: "Code tournée",
  nomTournee: "Nom tournée",
  type: "Type",
  client: "Client",
  jours: "Jours",
  debutValidite: "Début validité",
  finValidite: "Fin validité",
  vehiculesAutorises: "Véhicules autorisés",
  vehiculesInterdits: "Véhicules interdits",
  conducteursAutorises: "Conducteurs autorisés",
  conducteursInterdits: "Conducteurs interdits",
  commentaires: "Commentaires",
};

function parseFile(file, callback) {
  const ext = file.name.split(".").pop().toLowerCase();
  if (ext === "csv") {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => callback(result.data),
    });
  } else if (ext === "xlsx" || ext === "xls") {
    const reader = new FileReader();
    reader.onload = (e) => {
      const workbook = XLSX.read(e.target.result, { type: "binary" });
      const ws = workbook.Sheets[workbook.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(ws, { defval: "" });
      callback(data);
    };
    reader.readAsBinaryString(file);
  } else if (ext === "json") {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        callback(Array.isArray(data) ? data : [data]);
      } catch (err) {
        callback([]);
      }
    };
    reader.readAsText(file);
  } else {
    callback([]);
  }
}

export default function ImportTourneesDialog({
  open,
  onClose,
  onImport,
  tourneesExistantes = [],
}) {
  const [step, setStep] = useState(1);
  const [importedRows, setImportedRows] = useState([]);
  const [columns, setColumns] = useState([]);
  const [mapping, setMapping] = useState({ ...MAPPING_DEFAULT });
  const [feedback, setFeedback] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [doublons, setDoublons] = useState([]);

  // Reset dialog state on open/close
  React.useEffect(() => {
    if (!open) {
      setStep(1);
      setImportedRows([]);
      setColumns([]);
      setMapping({ ...MAPPING_DEFAULT });
      setFeedback("");
      setDoublons([]);
      setIsLoading(false);
    }
  }, [open]);

  // Handle file input
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsLoading(true);
    parseFile(file, (rows) => {
      setIsLoading(false);
      if (rows && rows.length) {
        setImportedRows(rows);
        setColumns(Object.keys(rows[0]));
        setStep(2);
        setFeedback("");
      } else {
        setFeedback("Le fichier est vide ou invalide.");
      }
    });
  };

  // Preview mapped data
  const previewData = importedRows.map((row, idx) => {
    let mapped = {};
    Object.entries(mapping).forEach(([champ, colonne]) => {
      mapped[champ] = row[colonne] ?? "";
    });
    return mapped;
  });

  // Détection de doublons (codeTournee)
  React.useEffect(() => {
    if (previewData.length && tourneesExistantes.length) {
      const existants = tourneesExistantes.map((t) => t.codeTournee?.toString().trim().toLowerCase());
      const doublonsTrouves = previewData.filter(
        (t) => existants.includes((t.codeTournee ?? "").toString().trim().toLowerCase())
      );
      setDoublons(doublonsTrouves);
    }
  }, [previewData, tourneesExistantes]);

  // Confirmer l'import
  const handleImport = () => {
    if (!previewData.length) {
      setFeedback("Aucune donnée à importer.");
      return;
    }
    if (doublons.length) {
      setFeedback("Impossible d’importer : certains codes de tournée existent déjà.");
      return;
    }
    onImport(previewData);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xl" fullWidth>
      <DialogTitle>Importer des tournées (Excel, CSV, JSON)</DialogTitle>
      <DialogContent>
        <Stack spacing={3}>
          {step === 1 && (
            <>
              <Typography>
                Importez un fichier Excel (.xlsx), CSV ou JSON contenant les colonnes du formulaire de tournée.
              </Typography>
              <Button variant="contained" component="label">
                Sélectionner un fichier
                <input type="file" accept=".csv,.xlsx,.xls,.json" hidden onChange={handleFile} />
              </Button>
              {isLoading && <LinearProgress sx={{ mt: 2 }} />}
              {feedback && <Alert severity="error">{feedback}</Alert>}
            </>
          )}

          {step === 2 && (
            <>
              <Alert severity="info">
                <b>Prévisualisation :</b> mapping intelligent des colonnes. Vérifiez que chaque champ métier correspond à la bonne colonne.<br />
                <i>Modifiez si besoin le mapping automatique.</i>
              </Alert>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {Object.keys(MAPPING_DEFAULT).map((champ) => (
                      <TableCell key={champ}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <span>{MAPPING_DEFAULT[champ]}</span>
                          <select
                            value={mapping[champ] || ""}
                            onChange={(e) =>
                              setMapping((prev) => ({
                                ...prev,
                                [champ]: e.target.value,
                              }))
                            }
                          >
                            <option value="">(aucun)</option>
                            {columns.map((col) => (
                              <option key={col} value={col}>
                                {col}
                              </option>
                            ))}
                          </select>
                        </Stack>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {previewData.slice(0, 5).map((row, i) => (
                    <TableRow key={i}>
                      {Object.keys(MAPPING_DEFAULT).map((champ) => (
                        <TableCell key={champ}>
                          {row[champ] ?? ""}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {doublons.length > 0 && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  {doublons.length} doublon(s) : certains codes de tournée sont déjà présents dans la base !
                </Alert>
              )}
              <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                <Button variant="contained" color="success" onClick={handleImport} disabled={!!doublons.length}>
                  Importer ces tournées
                </Button>
                <Button onClick={() => setStep(1)}>Retour</Button>
              </Stack>
              {feedback && <Alert severity="error">{feedback}</Alert>}
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fermer</Button>
      </DialogActions>
    </Dialog>
  );
}
