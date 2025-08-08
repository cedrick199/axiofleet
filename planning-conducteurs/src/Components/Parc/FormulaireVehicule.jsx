// src/Components/Parc/FormulaireVehicule.jsx
import React, { useState, useEffect } from "react";
import {
  Typography, Divider, Grid, Paper, TextField, Button,
  Checkbox, FormControlLabel, MenuItem, Box, Chip
} from "@mui/material";
import { UploadFile } from "@mui/icons-material";
import { supabase } from "../../utils/supabaseClient";

// Modèle de base (front)
const defaultVehicule = {
  immatriculation: "",
  type: "",
  marque: "",
  modele: "",
  anneeMiseEnCirculation: "",
  capacite: "",
  adr: false,
  frigo: false,
  hayon: false,
  kilometrage: 0,
  statut: "Actif",
  observations: "",
  documents: [],
  alertes: [],
  dateFinAssurance: "",
  dateControleTechnique: "",
  dateProchaineEntretien: "",
};

const statuts = ["Actif", "Réserve", "HS", "Vendu"];

// Mapping JS (front) → SQL (snake_case)
function mapVehiculeFrontToSQL(form, organisation_id) {
  return {
    immatriculation: form.immatriculation || "",
    type_vehicule: form.type || "",
    marque: form.marque || "",
    modele: form.modele || "",
    annee_mise_circulation: form.anneeMiseEnCirculation
      ? Number(form.anneeMiseEnCirculation)
      : null,
    capacite: form.capacite || "",
    adr: !!form.adr,
    frigorifique: !!form.frigo,
    hayon: !!form.hayon,
    kilometrage: form.kilometrage ? Number(form.kilometrage) : 0,
    statut: form.statut || "",
    observations: form.observations || "",
    documents: Array.isArray(form.documents) ? form.documents : [],
    alertes: Array.isArray(form.alertes) ? form.alertes : [],
    date_fin_assurance: form.dateFinAssurance || null,
    date_controle_technique: form.dateControleTechnique || null,
    date_prochain_entretien: form.dateProchaineEntretien || null,
    organisation_id: organisation_id || "",
    // Jamais de code_vehicule en création ou modification !
  };
}

// Mapping SQL (snake_case) → JS (camelCase)
function mapVehiculeFromSQL(row) {
  return {
    id: row.id,
    immatriculation: row.immatriculation || "",
    codeVehicule: row.code_vehicule || "",
    type: row.type_vehicule || "",
    marque: row.marque || "",
    modele: row.modele || "",
    anneeMiseEnCirculation: row.annee_mise_circulation || "",
    capacite: row.capacite || "",
    adr: !!row.adr,
    frigo: !!row.frigorifique,
    hayon: !!row.hayon,
    kilometrage: row.kilometrage || 0,
    statut: row.statut || "",
    observations: row.observations || "",
    documents: Array.isArray(row.documents) ? row.documents : [],
    alertes: Array.isArray(row.alertes) ? row.alertes : [],
    dateFinAssurance: row.date_fin_assurance || "",
    dateControleTechnique: row.date_controle_technique || "",
    dateProchaineEntretien: row.date_prochain_entretien || "",
    historiqueAffectations: Array.isArray(row.historique_affectations) ? row.historique_affectations : [],
    organisation_id: row.organisation_id,
  };
}

export default function FormulaireVehicule({ onClose, onSave, vehicule, organisation_id }) {
  // Si on modifie, on reçoit vehicule déjà rempli (avec id)
  const [form, setForm] = useState(vehicule || defaultVehicule);
  const [fileUploads, setFileUploads] = useState([]);
  const [error, setError] = useState("");
  const [codeGen, setCodeGen] = useState(vehicule?.codeVehicule || "");

  useEffect(() => {
    setForm(vehicule || defaultVehicule);
    setCodeGen(vehicule?.codeVehicule || "");
  }, [vehicule]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleUpload = (e) => {
    const files = Array.from(e.target.files);
    const newDocs = files.map(file => ({
      nom: file.name,
      url: URL.createObjectURL(file),
      date: new Date().toISOString(),
      type: file.type.includes("pdf") ? "PDF" : "Fichier"
    }));
    setForm((prev) => ({
      ...prev,
      documents: [...(prev.documents || []), ...newDocs]
    }));
    setFileUploads([]);
  };

  const handleRemoveDoc = (idx) => {
    const newDocs = [...form.documents];
    newDocs.splice(idx, 1);
    setForm((prev) => ({ ...prev, documents: newDocs }));
  };

  const handleSubmit = async () => {
    setError("");
    if (!organisation_id) {
      setError("Erreur critique : organisation_id manquant (sauvegarde) !");
      return;
    }
    try {
      let retour;
      if (!form.id) {
        // --- CRÉATION ---
        const toInsert = mapVehiculeFrontToSQL(form, organisation_id);
        const { data, error: sqlError } = await supabase
          .from("vehicules")
          .insert([toInsert])
          .select();
        if (sqlError) throw sqlError;
        if (!data || !data[0]) throw new Error("Insert KO, pas de retour");
        retour = mapVehiculeFromSQL(data[0]);
      } else {
        // --- ÉDITION ---
        const toUpdate = mapVehiculeFrontToSQL(form, organisation_id);
        const { data, error: sqlError } = await supabase
          .from("vehicules")
          .update(toUpdate)
          .eq("id", form.id)
          .select();
        if (sqlError) throw sqlError;
        if (!data || !data[0]) throw new Error("Update KO, pas de retour");
        retour = mapVehiculeFromSQL(data[0]);
      }
      setCodeGen(retour.codeVehicule || "");
      onSave && onSave(retour);
      onClose();
    } catch (err) {
      setError("Erreur lors de la sauvegarde dans Supabase : " + (err?.message || err));
    }
  };

  return (
    <Paper sx={{ p: 3, mt: 2 }}>
      <Typography variant="h6" gutterBottom>Informations générales</Typography>
      {error && <Typography color="error">{error}</Typography>}
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <TextField fullWidth label="Immatriculation" name="immatriculation" value={form.immatriculation} onChange={handleChange} />
        </Grid>
        <Grid item xs={6}>
          <TextField fullWidth label="Type de véhicule" name="type" value={form.type} onChange={handleChange} />
        </Grid>
        <Grid item xs={6}>
          <TextField fullWidth label="Marque" name="marque" value={form.marque} onChange={handleChange} />
        </Grid>
        <Grid item xs={6}>
          <TextField fullWidth label="Modèle" name="modele" value={form.modele} onChange={handleChange} />
        </Grid>
        <Grid item xs={6}>
          <TextField fullWidth type="number" label="Année mise en circulation" name="anneeMiseEnCirculation" value={form.anneeMiseEnCirculation} onChange={handleChange} />
        </Grid>
        <Grid item xs={6}>
          <TextField fullWidth label="Capacité (T/Volume)" name="capacite" value={form.capacite} onChange={handleChange} />
        </Grid>
        <Grid item xs={6}>
          <TextField fullWidth type="number" label="Kilométrage" name="kilometrage" value={form.kilometrage} onChange={handleChange} />
        </Grid>
        <Grid item xs={6}>
          <TextField select fullWidth label="Statut" name="statut" value={form.statut} onChange={handleChange}>
            {statuts.map(s => (
              <MenuItem key={s} value={s}>{s}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={6}>
          {codeGen && (
            <TextField
              fullWidth
              label="Code véhicule (généré)"
              value={codeGen}
              InputProps={{ readOnly: true }}
              sx={{ bgcolor: "#f7fafd" }}
            />
          )}
        </Grid>
      </Grid>

      <Divider sx={{ my: 3 }} />
      <Typography variant="h6" gutterBottom>Équipements</Typography>
      <FormControlLabel control={<Checkbox name="adr" checked={form.adr} onChange={handleChange} />} label="ADR" />
      <FormControlLabel control={<Checkbox name="frigo" checked={form.frigo} onChange={handleChange} />} label="Frigo" />
      <FormControlLabel control={<Checkbox name="hayon" checked={form.hayon} onChange={handleChange} />} label="Hayon" />

      <Divider sx={{ my: 3 }} />
      <Typography variant="h6" gutterBottom>Dates clés</Typography>
      <Grid container spacing={2}>
        <Grid item xs={4}>
          <TextField fullWidth label="Fin assurance" type="date" name="dateFinAssurance" value={form.dateFinAssurance || ""} onChange={handleChange} InputLabelProps={{ shrink: true }} />
        </Grid>
        <Grid item xs={4}>
          <TextField fullWidth label="Contrôle technique" type="date" name="dateControleTechnique" value={form.dateControleTechnique || ""} onChange={handleChange} InputLabelProps={{ shrink: true }} />
        </Grid>
        <Grid item xs={4}>
          <TextField fullWidth label="Prochain entretien" type="date" name="dateProchaineEntretien" value={form.dateProchaineEntretien || ""} onChange={handleChange} InputLabelProps={{ shrink: true }} />
        </Grid>
      </Grid>

      <Divider sx={{ my: 3 }} />
      <Typography variant="h6" gutterBottom>Documents joints</Typography>
      <Button variant="contained" size="small" component="label" startIcon={<UploadFile />}>
        Upload fichiers
        <input hidden multiple type="file" onChange={handleUpload} />
      </Button>
      <Box mt={1}>
        {(form.documents || []).map((doc, i) => (
          <Chip
            key={i}
            label={doc.nom}
            onDelete={() => handleRemoveDoc(i)}
            sx={{ m: 0.5 }}
          />
        ))}
      </Box>

      <Divider sx={{ my: 3 }} />
      <Typography variant="h6" gutterBottom>Observations</Typography>
      <TextField
        fullWidth
        name="observations"
        multiline
        rows={3}
        value={form.observations}
        onChange={handleChange}
      />

      <Divider sx={{ my: 3 }} />
      <Box display="flex" justifyContent="flex-end" gap={2}>
        <Button onClick={onClose}>Annuler</Button>
        <Button onClick={handleSubmit} variant="contained" color="primary">Enregistrer</Button>
      </Box>
    </Paper>
  );
}

