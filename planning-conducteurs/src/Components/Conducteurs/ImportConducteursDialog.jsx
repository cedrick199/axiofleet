import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Box,
  Typography,
  MenuItem,
  Select,
  Alert,
  Tooltip,
  Chip,
  IconButton
} from "@mui/material";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import CloseIcon from "@mui/icons-material/Close";

// Champs métiers, dates, pièces, SANS booléens (strict)
const FORM_FIELDS = [
  { key: "nom", label: "Nom *" },
  { key: "prenom", label: "Prénom *" },
  { key: "dateNaissance", label: "Date de naissance" },
  { key: "dateEntree", label: "Date d'entrée" },
  { key: "dateSortie", label: "Date de sortie" },
  { key: "typeContrat", label: "Type de contrat" },
  { key: "forfait", label: "Forfait" },
  { key: "poste", label: "Poste *" },
  { key: "statut", label: "Statut" }, // ← inclus ici
  { key: "numeroPermis", label: "Numéro de permis" },
  { key: "validitePermis", label: "Date de validité permis" },
  { key: "validitePermisB", label: "Date de validité permis B" },
  { key: "validitePermisC", label: "Date de validité permis C" },
  { key: "validitePermisEC", label: "Date de validité permis EC" },
  { key: "validiteFIMO", label: "Date de validité FIMO" },
  { key: "validiteFCO", label: "Date de validité FCO" },
  { key: "validiteADR", label: "Date de validité ADR" },
  { key: "validiteCarteConducteur", label: "Date de validité carte conducteur" },
  { key: "dateVisiteMedicale", label: "Date visite médicale" },
  { key: "validiteVisiteMedicale", label: "Date de validité visite médicale" },
  { key: "carteIdentite", label: "N° Carte Identité" },
  { key: "fichierCarteIdentiteRecto", label: "Fichier Carte Identité Recto" },
  { key: "fichierCarteIdentiteVerso", label: "Fichier Carte Identité Verso" },
  { key: "validiteCarteIdentite", label: "Date de validité Carte Identité" },
  { key: "securiteSociale", label: "N° Sécurité Sociale" },
  { key: "fichierSecuriteSociale", label: "Fichier Sécurité Sociale" },
  { key: "validiteSecuriteSociale", label: "Date de validité Sécurité Sociale" },
  { key: "contratTravail", label: "Fichier Contrat Travail" },
  { key: "validiteContratTravail", label: "Date de validité Contrat Travail" },
  { key: "adresse", label: "Adresse" },
  { key: "ville", label: "Ville" },
  { key: "codePostal", label: "Code postal" },
  { key: "telephone", label: "Téléphone" },
  { key: "email", label: "Email" },
  { key: "notes", label: "Notes" },
  { key: "documents", label: "Pièces/Dossier conducteurs" }
];

// Mapping camelCase → snake_case pour compat SQL Supabase
const FIELD_MAP = {
  nom: "nom",
  prenom: "prenom",
  dateNaissance: "date_naissance",
  dateEntree: "date_entree",
  dateSortie: "date_sortie",
  typeContrat: "type_contrat",
  forfait: "forfait",
  poste: "poste",
  statut: "statut",
  numeroPermis: "numero_permis",
  validitePermis: "validite_permis",
  validitePermisB: "validite_permis_b",
  validitePermisC: "validite_permis_c",
  validitePermisEC: "validite_permis_ec",
  validiteFIMO: "validite_fimo",
  validiteFCO: "validite_fco",
  validiteADR: "validite_adr",
  validiteCarteConducteur: "validite_carte_conducteur",
  dateVisiteMedicale: "date_visite_medicale",
  validiteVisiteMedicale: "validite_visite_medicale",
  carteIdentite: "carte_identite",
  fichierCarteIdentiteRecto: "fichier_carte_identite_recto",
  fichierCarteIdentiteVerso: "fichier_carte_identite_verso",
  validiteCarteIdentite: "validite_carte_identite",
  securiteSociale: "securite_sociale",
  fichierSecuriteSociale: "fichier_securite_sociale",
  validiteSecuriteSociale: "validite_securite_sociale",
  contratTravail: "fichier_contrat",
  validiteContratTravail: "validite_contrat_travail",
  adresse: "adresse",
  ville: "ville",
  codePostal: "cp",
  telephone: "tel",
  email: "email",
  notes: "notes",
  documents: "documents"
  // Complète si besoin !
};

// Champs requis pour validation
const REQUIRED_FIELDS = ["nom", "prenom", "poste"];

// Tentative de mapping auto (tolérance, accent, casse)
function guessField(col) {
  const clean = (s) =>
    (s || "")
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // sans accent
      .replace(/[^a-z0-9]/g, "");
  const key = clean(col);
  for (const f of FORM_FIELDS) {
    if (clean(f.key) === key) return f.key;
    if (clean(f.label) === key) return f.key;
    if (key.includes(clean(f.key))) return f.key;
  }
  return "";
}

// Mapping final JS → SQL
function mapToSqlFields(obj) {
  const mapped = {};
  Object.entries(obj).forEach(([key, value]) => {
    const sqlKey = FIELD_MAP[key] || key;
    mapped[sqlKey] = value;
  });
  return mapped;
}

export default function ImportConducteursDialog({
  open,
  onClose,
  onImport,
}) {
  const [step, setStep] = useState(0);
  const [rawColumns, setRawColumns] = useState([]);
  const [rawData, setRawData] = useState([]);
  const [mapping, setMapping] = useState([]);
  const [errors, setErrors] = useState([]);
  const [fileName, setFileName] = useState("");

  // Reset si fermeture
  useEffect(() => {
    if (!open) {
      setStep(0);
      setRawColumns([]);
      setRawData([]);
      setMapping([]);
      setErrors([]);
      setFileName("");
    }
  }, [open]);

  // Import fichier
  const handleFile = (e) => {
    const file = e.target.files[0];
    setFileName(file?.name || "");
    if (!file) return;

    const ext = file.name.split(".").pop().toLowerCase();
    if (ext === "csv") {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const cols = results.meta.fields;
          setRawColumns(cols);
          setRawData(results.data);
          setMapping(
            cols.map((col) => ({
              col,
              mappedField: guessField(col)
            }))
          );
          setStep(1);
        },
      });
    } else if (ext === "xlsx" || ext === "xls") {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const workbook = XLSX.read(evt.target.result, { type: "binary" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(sheet, { header: 1 });
        const cols = json[0];
        const data = json.slice(1).map((row) => {
          const obj = {};
          cols.forEach((col, idx) => { obj[col] = row[idx] || ""; });
          return obj;
        });
        setRawColumns(cols);
        setRawData(data);
        setMapping(
          cols.map((col) => ({
            col,
            mappedField: guessField(col)
          }))
        );
        setStep(1);
      };
      reader.readAsBinaryString(file);
    }
  };

  // Mapping modifié par user
  const handleMappingChange = (idx, newField) => {
    setMapping((old) =>
      old.map((m, i) => (i === idx ? { ...m, mappedField: newField } : m))
    );
  };

  // Vérification des erreurs mapping
  useEffect(() => {
    if (step !== 1) return setErrors([]);
    const errs = [];
    // Doublons
    const mappedFields = mapping.map((m) => m.mappedField).filter(Boolean);
    const duplicates = mappedFields.filter(
      (item, idx) => mappedFields.indexOf(item) !== idx
    );
    if (duplicates.length > 0)
      errs.push(
        "Plusieurs colonnes sont mappées vers le même champ du formulaire : " +
        [...new Set(duplicates)].map((key) =>
          FORM_FIELDS.find((f) => f.key === key)?.label || key
        ).join(", ")
      );
    // Champs requis non mappés
    for (const req of REQUIRED_FIELDS) {
      if (!mapping.some((m) => m.mappedField === req))
        errs.push(
          `Le champ requis "${FORM_FIELDS.find((f) => f.key === req)?.label || req}" n'est mappé à aucune colonne.`
        );
    }
    setErrors(errs);
  }, [mapping, step]);

  // Construction des données prêtes à importer (mapping JS → SQL)
  const getMappedData = () => {
    if (!rawData.length) return [];
    return rawData.map((row) => {
      const obj = {};
      mapping.forEach((m, idx) => {
        if (m.mappedField) obj[m.mappedField] = row[m.col];
      });
      return mapToSqlFields(obj); // Correction : mapping SQL direct
    });
  };

  // Lancer import (corrigé pour passer le mapping SQL)
  const handleImport = () => {
    if (errors.length) return;
    const data = getMappedData();
    console.log("Données prêtes à importer (mapping SQL):", data); // LOG DEBUG
    if (data.length === 0) alert("Aucune donnée à importer.");
    if (onImport) onImport(data);
    onClose();
  };

  // UI
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xl" fullWidth>
      <DialogTitle sx={{ fontWeight: 700, fontSize: 22, pb: 0 }}>
        Importation conducteurs – Excel / CSV
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{ position: "absolute", right: 10, top: 12, color: "#aaa" }}
          size="small"
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3, pt: 1 }}>
        {/* Étape 0 : Choix du fichier */}
        {step === 0 && (
          <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" sx={{ py: 6 }}>
            <Button
              variant="outlined"
              component="label"
              startIcon={<UploadFileIcon />}
              sx={{
                px: 4,
                py: 2,
                borderRadius: 3,
                fontWeight: 600,
                fontSize: 18,
                background: "#fafbfc",
                boxShadow: "0 2px 12px #0001"
              }}
            >
              Importer un fichier Excel / CSV
              <input type="file" hidden accept=".csv, .xlsx, .xls" onChange={handleFile} />
            </Button>
            <Typography variant="body2" color="text.secondary" mt={2}>
              Formats acceptés : .csv, .xlsx, .xls
            </Typography>
          </Box>
        )}

        {/* Étape 1 : Mapping et aperçu */}
        {step === 1 && (
          <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography fontWeight={700} fontSize={18}>
                Fichier : <Chip label={fileName} size="small" />
              </Typography>
              <Button
                size="small"
                onClick={() => setStep(0)}
                variant="outlined"
                sx={{ ml: 2, borderRadius: 2 }}
              >
                Changer de fichier
              </Button>
            </Box>
            {errors.length > 0 && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {errors.map((err, i) => <div key={i}>{err}</div>)}
              </Alert>
            )}

            <Box sx={{ overflowX: "auto", borderRadius: 3, border: "1px solid #e3e7ee" }}>
              <Table size="small" sx={{ minWidth: 800, background: "#fbfbfc" }}>
                {/* Ligne mapping */}
                <TableHead>
                  <TableRow>
                    {rawColumns.map((col, idx) => (
                      <TableCell key={col} align="center" sx={{ background: "#f5f6fa", borderBottom: 0, px: 1 }}>
                        <Select
                          size="small"
                          value={mapping[idx]?.mappedField || ""}
                          onChange={(e) => handleMappingChange(idx, e.target.value)}
                          displayEmpty
                          sx={{
                            minWidth: 180,
                            fontWeight: mapping[idx]?.mappedField ? 700 : 400,
                            borderRadius: 2,
                            background: "#fff",
                            boxShadow: "0 1px 2px #0001",
                            '.MuiOutlinedInput-notchedOutline': { border: 0 },
                          }}
                          MenuProps={{
                            PaperProps: { style: { maxHeight: 350 } }
                          }}
                        >
                          <MenuItem value="">-- Ne pas importer --</MenuItem>
                          {FORM_FIELDS.map((field) => (
                            <MenuItem key={field.key} value={field.key}>
                              {field.label}
                            </MenuItem>
                          ))}
                        </Select>
                      </TableCell>
                    ))}
                  </TableRow>
                  {/* En-tête brute du fichier importé */}
                  <TableRow>
                    {rawColumns.map((col) => (
                      <TableCell key={col} align="center" sx={{ fontWeight: 700, fontSize: 15, px: 1 }}>
                        <Tooltip title={col}><span>{col}</span></Tooltip>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {rawData.slice(0, 10).map((row, idx) => (
                    <TableRow key={idx} sx={{ background: idx % 2 === 0 ? "#fff" : "#f7f8fa" }}>
                      {rawColumns.map((col, cidx) => (
                        <TableCell key={cidx} align="center" sx={{ px: 1, maxWidth: 220, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {row[col]}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Box mt={1} textAlign="right" color="text.secondary" fontSize={14}>
                {rawData.length > 10 && <>Affichage des 10 premières lignes sur {rawData.length}</>}
              </Box>
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ justifyContent: "space-between", px: 3, py: 2 }}>
        <Button onClick={onClose} variant="outlined" sx={{ borderRadius: 2, fontWeight: 600, color: "#1976d2", borderColor: "#1976d2" }}>
          Annuler
        </Button>
        <Button
          disabled={step !== 1 || errors.length > 0}
          onClick={handleImport}
          variant="contained"
          sx={{
            background: "linear-gradient(90deg,#1976d2 60%,#23a6d5 100%)",
            color: "#fff",
            px: 4, py: 1.3,
            borderRadius: 2,
            fontWeight: 700,
            fontSize: 17,
            boxShadow: "0 2px 8px #1976d222",
            '&:disabled': { background: "#eee", color: "#bbb" }
          }}
        >
          Importer {rawData.length} ligne{rawData.length > 1 ? "s" : ""}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
