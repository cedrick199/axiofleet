// src/Components/Parc/ImportVehiculesDialog.jsx
import React, { useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography,
  Table, TableBody, TableCell, TableHead, TableRow, Box, Chip, Alert
} from "@mui/material";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { importVehiculesSupabase, loadVehicules } from "../../utils/vehiculesSupabase";
import { mapVehiculeToSupabase } from "../../utils/mapVehiculeToSupabase";
import { mapVehiculeFromSupabase } from "../../utils/mapVehiculeFromSupabase";
import { nextCodeVehicule } from "../../utils/generateCodeVehicule";

function parseBool(val) {
  if (typeof val === "boolean") return val;
  if (typeof val === "string") {
    const v = val.trim().toLowerCase();
    if (v === "oui" || v === "yes" || v === "true" || v === "1") return true;
    if (v === "non" || v === "no" || v === "false" || v === "0" || v === "") return false;
  }
  return !!val;
}

// Mapping intelligent des colonnes Excel -> champs métier
const autoMapCols = (sample) => {
  const map = {};
  Object.keys(sample).forEach((key) => {
    const norm = key.trim().toLowerCase();
    if (norm.includes("immat")) map["immatriculation"] = key;
    else if (norm === "code_vehicule" || norm === "codevehicule" || norm.includes("code")) map["codeVehicule"] = key;
    else if (norm.includes("type")) map["typeVehicule"] = key;
    else if (norm.includes("marque")) map["marque"] = key;
    else if (norm.includes("modele")) map["modele"] = key;
    else if (norm.includes("mise") || norm.includes("année")) map["anneeMiseEnCirculation"] = key;
    else if (norm === "statut" || norm === "etat" || norm.includes("statut") || norm.includes("etat")) map["statut"] = key;
    else if (norm.includes("km")) map["kilometrage"] = key;
    else if (norm.includes("capacit")) map["capacite"] = key;
    else if (norm === "adr" || norm.includes("adr")) map["adr"] = key;
    else if (norm.includes("frigo") || norm.includes("frigori")) map["frigo"] = key;
    else if (norm.includes("hayon")) map["hayon"] = key;
  });
  return map;
};

export default function ImportVehiculesDialog({ open, onClose, onImportSuccess, organisation_id }) {
  const [data, setData] = useState([]);
  const [fileName, setFileName] = useState("");
  const [mapping, setMapping] = useState({});
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  const [doublonsFichierImmat, setDoublonsFichierImmat] = useState([]);
  const [doublonsFichierCode, setDoublonsFichierCode] = useState([]);
  const [doublonsBaseImmat, setDoublonsBaseImmat] = useState([]);
  const [doublonsBaseCode, setDoublonsBaseCode] = useState([]);
  const [vehiculesImportables, setVehiculesImportables] = useState([]);

  // Lecture du fichier
  const handleFile = (e) => {
    resetDoublons();
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    const ext = file.name.split(".").pop().toLowerCase();
    reader.onload = (evt) => {
      try {
        let parsedData = [];
        if (ext === "csv") {
          const result = Papa.parse(evt.target.result, { header: true, skipEmptyLines: true });
          parsedData = result.data;
        } else if (ext === "xlsx" || ext === "xls") {
          const workbook = XLSX.read(evt.target.result, { type: "binary" });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          parsedData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
        } else {
          setError("Format non supporté. Utilisez CSV ou Excel.");
          return;
        }
        if (!parsedData.length) {
          setError("Fichier vide ou non valide.");
          return;
        }
        const detectedMapping = autoMapCols(parsedData[0]);
        setMapping(detectedMapping);
        setData(parsedData);
        setError("");
      } catch (err) {
        setError("Erreur lors de la lecture du fichier.");
        console.error(err);
      }
    };
    if (ext === "csv") reader.readAsText(file);
    else reader.readAsBinaryString(file);
  };

  const resetDoublons = () => {
    setDoublonsFichierImmat([]);
    setDoublonsFichierCode([]);
    setDoublonsBaseImmat([]);
    setDoublonsBaseCode([]);
    setVehiculesImportables([]);
  };

  // Importation, détection et filtrage des doublons (immat ET code, fichier ET base)
  const handleImport = async () => {
    setProcessing(true);
    setError("");
    resetDoublons();
    try {
      if (!organisation_id) {
        setError("Erreur critique : organisation_id manquant (import) !");
        setProcessing(false);
        return;
      }

      // 1. Charger l’existant dans Supabase (pour cette org)
      const existants = await loadVehicules(organisation_id) || [];
      const existingImmat = new Set(existants.map(v => v.immatriculation?.trim().toUpperCase()));
      const existingCodes = new Set(existants.map(v => v.codeVehicule?.trim().toUpperCase()));

      // 2. Préparer et contrôler le fichier
      const fileImmat = new Set();
      const fileCodes = new Set();
      const doublonsFicImmat = [];
      const doublonsFicCode = [];
      const doublonsBddImmat = [];
      const doublonsBddCode = [];
      const importables = [];

      data.forEach((row, idx) => {
        const immat = (row[mapping.immatriculation] || "").trim().toUpperCase();
        let code = (row[mapping.codeVehicule] || "").trim().toUpperCase();
        const type = (row[mapping.typeVehicule] || row[mapping.type] || "VL").toUpperCase();

        if (!immat) return; // skip lignes incomplètes (code pourra être généré)

        let isDoublonFile = false;
        if (fileImmat.has(immat)) {
          doublonsFicImmat.push(immat);
          isDoublonFile = true;
        }
        if (code && fileCodes.has(code)) {
          doublonsFicCode.push(code);
          isDoublonFile = true;
        }
        if (isDoublonFile) return;

        fileImmat.add(immat);
        if (code) fileCodes.add(code);

        let isDoublonBase = false;
        if (existingImmat.has(immat)) {
          doublonsBddImmat.push(immat);
          isDoublonBase = true;
        }
        if (code && existingCodes.has(code)) {
          doublonsBddCode.push(code);
          isDoublonBase = true;
        }
        if (isDoublonBase) return;

        // Génération automatique du code si manquant ou déjà utilisé
        if (!code || fileCodes.has(code) || existingCodes.has(code)) {
          // Ajoute tous les codes déjà utilisés (base + batch) pour la génération
          code = nextCodeVehicule(type, existants.concat(importables));
          fileCodes.add(code); // évite la réutilisation dans ce batch
        }

        // Préparation du véhicule importable
        const vehicule = {};
        Object.entries(mapping).forEach(([champFront, colExcel]) => {
          vehicule[champFront] = row[colExcel];
        });
        vehicule.adr = parseBool(vehicule.adr);
        vehicule.frigo = parseBool(vehicule.frigo);
        vehicule.hayon = parseBool(vehicule.hayon);
        vehicule.immatriculation = immat;
        vehicule.codeVehicule = code;
        importables.push(vehicule);
      });

      setDoublonsFichierImmat([...new Set(doublonsFicImmat)]);
      setDoublonsFichierCode([...new Set(doublonsFicCode)]);
      setDoublonsBaseImmat([...new Set(doublonsBddImmat)]);
      setDoublonsBaseCode([...new Set(doublonsBddCode)]);
      setVehiculesImportables(importables);

      if (importables.length === 0) {
        setError("Aucun véhicule à importer : tout est déjà existant ou doublonné (immat/code).");
        setProcessing(false);
        return;
      }

      // 3. Mapping pour Supabase
      const vehiculesForSupabase = importables.map(v => mapVehiculeToSupabase(v, organisation_id));
      await importVehiculesSupabase(vehiculesForSupabase, organisation_id);

      // 4. Rafraîchir le parc et signaler succès
      const newParc = (await loadVehicules(organisation_id)).map(mapVehiculeFromSupabase);
      onImportSuccess && onImportSuccess(newParc);
      setProcessing(false);
      onClose();
    } catch (err) {
      setError("Erreur import Supabase : " + (err?.message || err));
      setProcessing(false);
    }
  };

  // Aperçu UX : badge les doublons (immat/code, fichier/base), gris les lignes non importées
  const renderPreview = () => {
    if (!data.length) return null;
    return (
      <Table size="small" sx={{ border: "1px solid #ccc" }}>
        <TableHead>
          <TableRow sx={{ bgcolor: "#f0f0f0" }}>
            {Object.keys(data[0]).map((key) => (
              <TableCell key={key}>
                {key}
                {Object.values(mapping).includes(key) && (
                  <Chip
                    label={Object.keys(mapping).find((champ) => mapping[champ] === key)}
                    size="small"
                    color="primary"
                    sx={{ ml: 1 }}
                  />
                )}
              </TableCell>
            ))}
            <TableCell>Status import</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.slice(0, 20).map((row, i) => {
            const immat = (row[mapping.immatriculation] || "").trim().toUpperCase();
            const code = (row[mapping.codeVehicule] || "").trim().toUpperCase();
            let status = "Nouveau";
            let color = "success";
            if (!immat) { status = "Invalide"; color = "default"; }
            else if (doublonsFichierImmat.includes(immat)) { status = "Doublon fichier (immat)"; color = "warning"; }
            else if (doublonsFichierCode.includes(code)) { status = "Doublon fichier (code)"; color = "warning"; }
            else if (doublonsBaseImmat.includes(immat)) { status = "Déjà en base (immat)"; color = "error"; }
            else if (doublonsBaseCode.includes(code)) { status = "Déjà en base (code)"; color = "error"; }
            return (
              <TableRow key={i} sx={{ opacity: color !== "success" ? 0.5 : 1 }}>
                {Object.keys(row).map((k) => (
                  <TableCell key={k}>{row[k]}</TableCell>
                ))}
                <TableCell>
                  <Chip label={status} color={color} size="small" />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    );
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>Import véhicules – Excel / CSV</DialogTitle>
      <DialogContent>
        <Box my={2}>
          <input type="file" accept=".csv,.xlsx,.xls" onChange={handleFile} />
        </Box>
        {error && (
          <Alert severity="error" sx={{ mb: 2, whiteSpace: "pre-line" }}>{error}</Alert>
        )}

        {(doublonsFichierImmat.length > 0 || doublonsFichierCode.length > 0 ||
          doublonsBaseImmat.length > 0 || doublonsBaseCode.length > 0) && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {doublonsFichierImmat.length > 0 && (
              <>Doublons dans le fichier (immat) : <b>{doublonsFichierImmat.join(", ")}</b><br /></>
            )}
            {doublonsFichierCode.length > 0 && (
              <>Doublons dans le fichier (code) : <b>{doublonsFichierCode.join(", ")}</b><br /></>
            )}
            {doublonsBaseImmat.length > 0 && (
              <>Déjà existants dans la base (immat) : <b>{doublonsBaseImmat.join(", ")}</b><br /></>
            )}
            {doublonsBaseCode.length > 0 && (
              <>Déjà existants dans la base (code) : <b>{doublonsBaseCode.join(", ")}</b><br /></>
            )}
            <br />
            Seuls les véhicules nouveaux (immat et code uniques) seront importés.
          </Alert>
        )}

        {data.length > 0 && (
          <>
            <Typography variant="subtitle1" sx={{ mt: 2 }}>
              Aperçu du fichier : {fileName}
            </Typography>
            {renderPreview()}
            <Typography variant="caption" sx={{ mt: 1, display: "block" }}>
              {data.length} lignes détectées – Aperçu des 20 premières
            </Typography>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={processing}>Annuler</Button>
        <Button
          variant="contained"
          onClick={handleImport}
          disabled={data.length === 0 || processing}
          color="primary"
        >
          Importer {vehiculesImportables.length > 0 ? vehiculesImportables.length : data.length} ligne(s)
        </Button>
      </DialogActions>
    </Dialog>
  );
}
