// src/Components/Clients/SiteDialog.jsx
import React, { useState, useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Grid, TextField, Button, FormControl, InputLabel, Select, MenuItem, Checkbox, ListItemText, OutlinedInput
} from "@mui/material";
import SiteModel from "../../models/SiteModel";

const TYPE_OPTIONS = [
  { value: "livraison", label: "Livraison" },
  { value: "chargement", label: "Chargement" },
  { value: "facturation", label: "Facturation" },
  { value: "dépôt", label: "Dépôt" },
  { value: "plateforme", label: "Plateforme" },
  { value: "autre", label: "Autre" }
];

export default function SiteDialog({ open, onClose, onSave, siteInit }) {
  const [site, setSite] = useState({ ...SiteModel });

  // --- Prend en compte l'édition vs création
  useEffect(() => {
    if (siteInit) setSite({ ...SiteModel, ...siteInit });
    else setSite({ ...SiteModel });
  }, [siteInit, open]);

  // --- Multi-rôles (array)
  const handleInput = (field, value) => setSite(s => ({ ...s, [field]: value }));

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 600 }}>
        {siteInit ? "Modifier un site" : "Ajouter un site"}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField label="Nom du site" value={site.nom || ""} onChange={e => handleInput("nom", e.target.value)} fullWidth />
          </Grid>
          <Grid item xs={6}>
            <TextField label="Code site" value={site.codeSite || ""} onChange={e => handleInput("codeSite", e.target.value)} fullWidth />
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Type(s) du site</InputLabel>
              <Select
                multiple
                value={Array.isArray(site.typeSite) ? site.typeSite : (site.typeSite ? String(site.typeSite).replace(/,/g, ";").split(";").map(s=>s.trim()) : [])}
                onChange={e => handleInput("typeSite", e.target.value)}
                input={<OutlinedInput label="Type(s) du site" />}
                renderValue={selected => selected.map(
                  v => TYPE_OPTIONS.find(opt => opt.value === v)?.label || v
                ).join(", ")}
              >
                {TYPE_OPTIONS.map(opt => (
                  <MenuItem key={opt.value} value={opt.value}>
                    <Checkbox checked={Array.isArray(site.typeSite) ? site.typeSite.includes(opt.value) : false} />
                    <ListItemText primary={opt.label} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <TextField label="Adresse" value={site.adresse || ""} onChange={e => handleInput("adresse", e.target.value)} fullWidth />
          </Grid>
          <Grid item xs={4}>
            <TextField label="CP" value={site.cp || ""} onChange={e => handleInput("cp", e.target.value)} fullWidth />
          </Grid>
          <Grid item xs={4}>
            <TextField label="Ville" value={site.ville || ""} onChange={e => handleInput("ville", e.target.value)} fullWidth />
          </Grid>
          <Grid item xs={4}>
            <TextField label="Pays" value={site.pays || ""} onChange={e => handleInput("pays", e.target.value)} fullWidth />
          </Grid>
          <Grid item xs={6}>
            <TextField label="SIRET site" value={site.siret || ""} onChange={e => handleInput("siret", e.target.value.replace(/\D/g, ""))} fullWidth />
          </Grid>
          <Grid item xs={6}>
            <TextField label="Contact site" value={site.contactSite || ""} onChange={e => handleInput("contactSite", e.target.value)} fullWidth />
          </Grid>
          <Grid item xs={6}>
            <TextField label="Téléphone site" value={site.telSite || ""} onChange={e => handleInput("telSite", e.target.value)} fullWidth />
          </Grid>
          <Grid item xs={6}>
            <TextField label="E-mail site" value={site.emailSite || ""} onChange={e => handleInput("emailSite", e.target.value)} fullWidth />
          </Grid>
          <Grid item xs={6}>
            <TextField label="Latitude" value={site.lat || ""} onChange={e => handleInput("lat", e.target.value)} fullWidth />
          </Grid>
          <Grid item xs={6}>
            <TextField label="Longitude" value={site.lon || ""} onChange={e => handleInput("lon", e.target.value)} fullWidth />
          </Grid>
          <Grid item xs={12}>
            <TextField label="Particularités" value={site.particularites || ""} onChange={e => handleInput("particularites", e.target.value)} fullWidth />
          </Grid>
          <Grid item xs={12}>
            <TextField label="Notes" value={site.notes || ""} onChange={e => handleInput("notes", e.target.value)} fullWidth />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        <Button
          variant="contained"
          onClick={() => {
            onSave(site);
            setSite({ ...SiteModel });
          }}
        >
          {siteInit ? "Enregistrer" : "Ajouter"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
