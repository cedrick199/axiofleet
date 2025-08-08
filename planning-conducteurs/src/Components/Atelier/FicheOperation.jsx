// src/Components/Atelier/FicheOperation.jsx
import React from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Box, Typography, Divider, Chip, Stack
} from "@mui/material";
import dayjs from "dayjs";
import useNow from "../../hooks/useNow";


// Mapping pour affichage lisible des champs dynamiques par type
const specLabels = {
  huileType: "Type d'huile (vidange)",
  huileQte: "Quantité d'huile (L)",
  pneuDim: "Dimension pneus",
  pneuMarque: "Marque pneus",
  pneuPosition: "Position(s) pneus",
  atpNum: "N° Certificat ATP",
  atpEcheance: "Échéance ATP",
  fgazDate: "Date contrôle étanchéité F-Gaz",
  fgazFuite: "Fuite détectée",
  vgpDate: "Date VGP hayon",
  vgpNum: "N° rapport VGP",
  tachyType: "Type tachygraphe",
  tachyNum: "N° série tachy",
  extincteurQte: "Extincteurs vérifiés",
  extincteurDate: "Date vérification extincteurs"
};

const boolToOuiNon = v => v ? "Oui" : "Non";

export default function FicheOperation({ open, onClose, operation }) {
  if (!operation) return null;
  const formatDate = val => val ? dayjs(val).format("DD/MM/YYYY") : "";

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>Détail intervention atelier</DialogTitle>
      <DialogContent>
        {/* Véhicule concerné */}
        <Box mb={2}>
          <Typography variant="subtitle2">Véhicule concerné :</Typography>
          <Typography>
            {operation.codeVehicule} — {operation.immatriculation} ({operation.marque} {operation.modele})
          </Typography>
        </Box>
        <Divider sx={{ mb: 2 }} />

        {/* Bloc identité intervention */}
        <Stack direction={{ xs: "column", md: "row" }} spacing={4} mb={2}>
          <Box flex={1}>
            <Typography><b>Date :</b> {formatDate(operation.date)}</Typography>
            <Typography><b>Catégorie :</b> {operation.category || "—"}</Typography>
            <Typography><b>Type d'opération :</b> {operation.type || "—"}</Typography>
            <Typography><b>Kilométrage :</b> {operation.km || "—"}</Typography>
            <Typography><b>OR / Bon de travail :</b> {operation.orNum || "—"}</Typography>
            <Typography><b>Coût TTC :</b> {operation.coutTTC || "—"}</Typography>
            <Typography><b>Coût HT :</b> {operation.coutHT || "—"}</Typography>
          </Box>
          <Box flex={2}>
            <Typography><b>Description / Observations :</b></Typography>
            <Typography color="text.secondary" sx={{ whiteSpace: "pre-wrap" }}>
              {operation.description || "—"}
            </Typography>
          </Box>
        </Stack>
        <Divider sx={{ mb: 2 }} />

        {/* Champs dynamiques spécifiques */}
        {operation.spec && Object.keys(operation.spec).length > 0 && (
          <>
            <Typography variant="subtitle2" sx={{ mt: 1 }}>Détails spécifiques à l’opération :</Typography>
            <Box mb={2}>
              {Object.entries(operation.spec).map(([key, val]) => (
                <Typography key={key}>
                  <b>{specLabels[key] || key} :</b> {typeof val === "boolean" ? boolToOuiNon(val) : (val || "—")}
                </Typography>
              ))}
            </Box>
            <Divider sx={{ mb: 2 }} />
          </>
        )}

        {/* Pièces changées */}
        <Typography variant="subtitle2">Pièces changées :</Typography>
        <Box sx={{ mb: 2 }}>
          {(operation.pieces || []).length > 0 ? (
            (operation.pieces || []).map((p, i) => (
              <Chip key={i} label={`${p.nom} (${p.qte})`} sx={{ m: 0.2 }} />
            ))
          ) : (
            <Typography color="text.secondary">Aucune pièce.</Typography>
          )}
        </Box>

        {/* Documents joints */}
        <Typography variant="subtitle2">Documents joints :</Typography>
        <Box sx={{ mb: 2 }}>
          {(operation.docs || []).length > 0 ? (
            (operation.docs || []).map((doc, i) => (
              <Chip key={i} label={doc.nom} sx={{ m: 0.2 }} component="a" href={doc.url} target="_blank" clickable />
            ))
          ) : (
            <Typography color="text.secondary">Aucun document.</Typography>
          )}
        </Box>

        {/* Immobilisation */}
        <Typography variant="subtitle2">Immobilisation :</Typography>
        <Box>
          <Typography>Début : {formatDate(operation.immobilisation?.debut)}</Typography>
          <Typography>Fin : {formatDate(operation.immobilisation?.fin)}</Typography>
          <Typography>Motif : {operation.immobilisation?.motif || "—"}</Typography>
        </Box>
        <Divider sx={{ my: 2 }} />

        {/* Validation */}
        <Typography variant="subtitle2">Validation :</Typography>
        <Box>
          {operation.validation?.atelier && <Chip label="Atelier" color="primary" size="small" sx={{ mr: 0.5 }} />}
          {operation.validation?.resp && <Chip label="Responsable" color="success" size="small" />}
          {!operation.validation?.atelier && !operation.validation?.resp && <Typography color="text.secondary">Aucune validation.</Typography>}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fermer</Button>
      </DialogActions>
    </Dialog>
  );
}
