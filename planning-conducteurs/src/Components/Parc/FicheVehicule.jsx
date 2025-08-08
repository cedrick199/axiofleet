import React, { useState } from "react";
import {
  Tabs, Tab, Box, Typography, Chip, Divider, Grid, Button, Avatar, Tooltip, IconButton, Paper, Stack
} from "@mui/material";
import { PictureAsPdf, Description } from "@mui/icons-material";
import dayjs from "dayjs";
import TableauAtelier from "./TableauAtelier";
import useNow from "../../hooks/useNow"

const formatDate = d => d ? dayjs(d).format("DD/MM/YYYY") : "—";
const labelEtat = statut =>
  <Chip label={statut === "actif" ? "Actif" : statut === "sorti" ? "Sorti" : statut || "Indéfini"}
    color={statut === "actif" ? "success" : statut === "sorti" ? "default" : "warning"}
    size="small"
  />;

// ONGLET 1 : SYNTHESE
function OngletSynthese({ v }) {
  return (
    <Box>
      <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
        <Grid item>
          <Avatar sx={{ width: 80, height: 80, bgcolor: "#dae8f6" }}>
            {v.marque ? v.marque[0] : "?"}
          </Avatar>
        </Grid>
        <Grid item xs>
          <Typography variant="h5">{v.codeVehicule || "—"} — {v.immatriculation || "—"}</Typography>
          <Typography variant="subtitle1">{v.marque || "—"} {v.modele || ""} ({v.anneeMiseEnCirculation || "—"})</Typography>
          <Box sx={{ mt: 1 }}>{labelEtat(v.statut)}</Box>
          <Box sx={{ mt: 1 }}>
            {v.frigo && <Chip label="Frigo" color="info" size="small" sx={{ mr: 0.5 }}/>}
            {v.adr && <Chip label="ADR" color="warning" size="small" sx={{ mr: 0.5 }}/>}
            {v.hayon && <Chip label="Hayon" color="primary" size="small" sx={{ mr: 0.5 }}/>}
            {v.capacite && <Chip label={v.capacite} color="secondary" size="small" sx={{ mr: 0.5 }}/>}
          </Box>
        </Grid>
        <Grid item>
          <Tooltip title="Exporter PDF"><IconButton><PictureAsPdf /></IconButton></Tooltip>
        </Grid>
      </Grid>
      <Divider sx={{ mb: 2 }} />
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <Typography><b>Mise en circulation :</b> {formatDate(v.anneeMiseEnCirculation)}</Typography>
          <Typography><b>Kilométrage :</b> {v.kilometrage ? v.kilometrage.toLocaleString() + " km" : "—"}</Typography>
          <Typography><b>Type :</b> {v.type || "—"}</Typography>
          <Typography><b>Statut :</b> {labelEtat(v.statut)}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography><b>Disponibilité Atelier :</b> {v.dispoAtelier === "oui" ? <Chip label="Immobilisé" color="error" size="small" /> : "Disponible"}</Typography>
          <Typography><b>Sinistre en cours :</b> {v.sinistreEnCours === "oui" ? <Chip label="Oui" color="error" size="small" /> : "Non"}</Typography>
          <Typography><b>Options :</b> {v.options || "—"}</Typography>
        </Grid>
      </Grid>
    </Box>
  );
}

// ONGLET 2 : IDENTIFICATION
function OngletIdentification({ v }) {
  return (
    <Box>
      <Grid container spacing={2}>
        <Grid item xs={4}><Typography><b>Code véhicule :</b> {v.codeVehicule || "—"}</Typography></Grid>
        <Grid item xs={4}><Typography><b>Immatriculation :</b> {v.immatriculation || "—"}</Typography></Grid>
        <Grid item xs={4}><Typography><b>Statut :</b> {labelEtat(v.statut)}</Typography></Grid>
        <Grid item xs={4}><Typography><b>Marque :</b> {v.marque || "—"}</Typography></Grid>
        <Grid item xs={4}><Typography><b>Modèle :</b> {v.modele || "—"}</Typography></Grid>
        <Grid item xs={4}><Typography><b>Année :</b> {v.anneeMiseEnCirculation || "—"}</Typography></Grid>
        <Grid item xs={4}><Typography><b>Capacité :</b> {v.capacite || "—"}</Typography></Grid>
        <Grid item xs={4}><Typography><b>Type :</b> {v.type || "—"}</Typography></Grid>
        <Grid item xs={4}><Typography><b>Vignette Crit'Air :</b> {v.vignetteCritAir || "—"}</Typography></Grid>
      </Grid>
    </Box>
  );
}

// ONGLET 3 : EQUIPEMENTS / OPTIONS
function OngletEquipements({ v }) {
  return (
    <Box>
      <Grid container spacing={2}>
        <Grid item xs={4}><Typography><b>ADR :</b> {v.adr ? "Oui" : "Non"}</Typography></Grid>
        <Grid item xs={4}><Typography><b>Frigo :</b> {v.frigo ? "Oui" : "Non"}</Typography></Grid>
        <Grid item xs={4}><Typography><b>Hayon :</b> {v.hayon ? "Oui" : "Non"}</Typography></Grid>
        <Grid item xs={12}><Typography><b>Options :</b> {v.options || "—"}</Typography></Grid>
      </Grid>
    </Box>
  );
}

// ONGLET 4 : DOCUMENTS
function OngletDocuments({ v }) {
  return (
    <Box>
      <Typography variant="h6">Documents du véhicule</Typography>
      <Divider sx={{ my: 1 }} />
      {v.documents && v.documents.length > 0 ? (
        <Stack spacing={1}>
          {v.documents.map((doc, i) => (
            <Paper key={i} sx={{ p: 1, bgcolor: doc.isValide ? "#e7fbe7" : "#fdeaea" }}>
              <Grid container alignItems="center" spacing={1}>
                <Grid item xs={3}><b>{doc.type}</b></Grid>
                <Grid item xs={3}>Validité: {formatDate(doc.validite)}</Grid>
                <Grid item xs={2}>{doc.isValide ? <Chip label="Valide" color="success" size="small" /> : <Chip label="Alerte" color="error" size="small" />}</Grid>
                <Grid item xs={2}>{doc.url && <Tooltip title="Voir le document"><IconButton href={doc.url} target="_blank"><Description /></IconButton></Tooltip>}</Grid>
              </Grid>
            </Paper>
          ))}
        </Stack>
      ) : (
        <Typography color="text.secondary">Aucun document enregistré.</Typography>
      )}
    </Box>
  );
}

// ONGLET 5 : ENTRETIENS & INTERVENTIONS ATELIER
function OngletAtelier({ v, operationsAtelier = [] }) {
  const opsThisVeh = operationsAtelier.filter(op => op.codeVehicule === v.codeVehicule);

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>Interventions atelier</Typography>
      <TableauAtelier operations={opsThisVeh} />
      <Divider sx={{ my: 2 }} />
      <Typography><b>Dernier entretien :</b> {formatDate(v.dateDernierEntretien)}</Typography>
      <Typography><b>Prochain entretien :</b> {formatDate(v.prochainEntretien)}</Typography>
    </Box>
  );
}

// ONGLET 6 : SINISTRES
function OngletSinistres({ v }) {
  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 1 }}>Sinistres</Typography>
      {v.sinistres && v.sinistres.length > 0 ? (
        v.sinistres.map((s, idx) => (
          <Paper key={idx} sx={{ p: 1, mb: 1 }}>
            <Typography><b>Date :</b> {formatDate(s.date)} — <b>Nature :</b> {s.nature} — <b>Statut :</b> {s.statut}</Typography>
            <Typography><b>Immobilisation :</b> {s.immobilisation ? "Oui" : "Non"}</Typography>
          </Paper>
        ))
      ) : (
        <Typography color="text.secondary">Aucun sinistre enregistré.</Typography>
      )}
    </Box>
  );
}

// ONGLET 7 : OBSERVATIONS
function OngletObservations({ v }) {
  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>Observations / Notes</Typography>
      <Paper sx={{ p: 2, bgcolor: "#f6f8fa" }}>
        <Typography>{v.notes || v.observations || <span style={{ color: "#aaa" }}>Aucune note enregistrée.</span>}</Typography>
      </Paper>
    </Box>
  );
}

// MAIN EXPORT
export default function FicheVehicule({ vehicule, operationsAtelier = [], onClose }) {
  const [tab, setTab] = useState(0);
  const v = vehicule || {};

  return (
    <Box>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto" sx={{ mb: 2 }}>
        <Tab label="Synthèse" />
        <Tab label="Identification" />
        <Tab label="Équipements" />
        <Tab label="Documents" />
        <Tab label="Atelier" />
        <Tab label="Sinistres" />
        <Tab label="Observations" />
      </Tabs>

      <Box hidden={tab !== 0}><OngletSynthese v={v} /></Box>
      <Box hidden={tab !== 1}><OngletIdentification v={v} /></Box>
      <Box hidden={tab !== 2}><OngletEquipements v={v} /></Box>
      <Box hidden={tab !== 3}><OngletDocuments v={v} /></Box>
      <Box hidden={tab !== 4}><OngletAtelier v={v} operationsAtelier={operationsAtelier} /></Box>
      <Box hidden={tab !== 5}><OngletSinistres v={v} /></Box>
      <Box hidden={tab !== 6}><OngletObservations v={v} /></Box>

      <Divider sx={{ my: 2 }} />
      <Box textAlign="right" sx={{ mt: 2 }}>
        <Button onClick={onClose} variant="contained">Fermer</Button>
      </Box>
    </Box>
  );
}
