import React, { useState, useEffect, useRef } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, MenuItem, Grid, FormControl, InputLabel, Select,
  Typography, Chip, Box, IconButton, Tooltip
} from "@mui/material";
import { UploadFile } from "@mui/icons-material";
import { parseISO, isAfter } from "date-fns";
import PropTypes from "prop-types";

// Liste exhaustive des types d’absences
const TYPES_ABSENCE_MAX = [
  { code: "CP",    label: "Congés payés" },
  { code: "RTT",   label: "Réduction temps de travail" },
  { code: "RC",    label: "Repos compensateur" },
  { code: "AT",    label: "Accident du travail" },
  { code: "AM",    label: "Arrêt maladie pro" },
  { code: "MAL",   label: "Maladie" },
  { code: "MAT",   label: "Congé maternité" },
  { code: "PAT",   label: "Congé paternité" },
  { code: "PE",    label: "Parental d’éducation" },
  { code: "CSS",   label: "Congé sans solde" },
  { code: "CSSP",  label: "Sans solde partiel" },
  { code: "FORM",  label: "Formation" },
  { code: "GREVE", label: "Grève" },
  { code: "EVF",   label: "Événement familial" },
  { code: "DVE",   label: "Décès proche" },
  { code: "ENF",   label: "Enfant malade" },
  { code: "JOURF", label: "Jour férié chômé" },
  { code: "MISSION", label: "Mission/détachement" },
  { code: "MOD",   label: "Modulation" },
  { code: "SERV",  label: "Service national" },
  { code: "TRANSF", label: "Transfert d'entreprise" },
  { code: "SANCTION", label: "Sanction disciplinaire" },
  { code: "ASTR",  label: "Astreinte" },
  { code: "GARD",  label: "Garde d'enfant" },
  { code: "COVID", label: "Covid (maladie, isolement, garde...)" },
  { code: "QUAR",  label: "Quarantaine sanitaire" },
  { code: "AUTRE", label: "Autre" }
];

const STATUTS = [
  { code: "BROUILLON", label: "Brouillon" },
  { code: "SOUMIS", label: "Soumis RH" },
  { code: "VALIDE_RH", label: "Validé RH" },
  { code: "REFUSE", label: "Refusé" },
  { code: "JUSTIFIE", label: "Justifié" },
  { code: "NON_JUSTIFIE", label: "Non justifié" }
];
FormulaireAbsence.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  onDelete: PropTypes.func,
  conducteurs: PropTypes.arrayOf(
    PropTypes.shape({
      code: PropTypes.string.isRequired,
      nom: PropTypes.string.isRequired,
      prenom: PropTypes.string,
      // Ajoute les autres champs si besoin
    })
  ),
  absence: PropTypes.object, // Tu pourrais être plus précis si tu veux
  mode: PropTypes.oneOf(["add", "edit"])
};
export default function FormulaireAbsence({
  open, onClose, onSave, onDelete,
  conducteurs = [], absence, mode = "add"
}) {
  // Local state
  const [a, setA] = useState(() =>
    absence
      ? { ...absence }
      : {
          conducteurCode: "",
          type: "CP",
          statut: "BROUILLON",
          dateDebut: "",
          dateFin: "",
          motif: "",
          commentaire: "",
          justificatifs: [],
          analytique: ""
        }
  );

  useEffect(() => {
    setA(absence ? { ...absence } : {
      conducteurCode: "", type: "CP", statut: "BROUILLON",
      dateDebut: "", dateFin: "", motif: "", commentaire: "",
      justificatifs: [], analytique: ""
    });
  }, [absence, open]);

  // Contrôles
  const dateError =
    a.dateDebut && a.dateFin && isAfter(parseISO(a.dateDebut), parseISO(a.dateFin))
      ? "Date début > date fin"
      : "";

  // Validation formulaire (hors PJ)
  const formOk =
    a.conducteurCode && a.type && a.dateDebut && a.dateFin && !dateError;

  // Gestion pièce jointe
  const fileInputRef = useRef();
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length) {
      const filesArr = Array.from(e.target.files).map(f => ({
        id: "PJ-" + Date.now() + "-" + Math.random().toString(36).slice(2),
        nom: f.name,
        type: f.type,
        url: URL.createObjectURL(f) // À adapter si API/back
      }));
      setA(abs => ({ ...abs, justificatifs: [...(abs.justificatifs || []), ...filesArr] }));
    }
  };
  const removePJ = (id) => setA(abs => ({
    ...abs,
    justificatifs: abs.justificatifs.filter(j => j.id !== id)
  }));

  const titre = mode === "edit" ? "Modifier une absence" : "Nouvelle absence";

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{titre}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {/* Conducteur */}
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required>
              <InputLabel>Conducteur</InputLabel>
              <Select
                label="Conducteur"
                value={a.conducteurCode}
                onChange={e => setA(abs => ({ ...abs, conducteurCode: e.target.value }))}
              >
                {conducteurs.map(c => (
                  <MenuItem key={c.code} value={c.code}>
                    {c.nom.toUpperCase()} {c.prenom}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          {/* Type absence */}
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required>
              <InputLabel>Type d&aposabsence</InputLabel>
              <Select
                label="Type d&aposabsence"
                value={a.type}
                onChange={e => setA(abs => ({ ...abs, type: e.target.value }))}
              >
                {TYPES_ABSENCE_MAX.map(opt => (
                  <MenuItem key={opt.code} value={opt.code}>{opt.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          {/* Statut */}
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required>
              <InputLabel>Statut</InputLabel>
              <Select
                label="Statut"
                value={a.statut}
                onChange={e => setA(abs => ({ ...abs, statut: e.target.value }))}
              >
                {STATUTS.map(s => (
                  <MenuItem key={s.code} value={s.code}>{s.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          {/* Dates */}
          <Grid item xs={12} sm={6}>
            <TextField
              label="Date début"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={a.dateDebut}
              onChange={e => setA(abs => ({ ...abs, dateDebut: e.target.value }))}
              required
              fullWidth
              error={!!dateError}
              helperText={dateError}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Date fin"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={a.dateFin}
              onChange={e => setA(abs => ({ ...abs, dateFin: e.target.value }))}
              required
              fullWidth
              error={!!dateError}
            />
          </Grid>
          {/* Motif */}
          <Grid item xs={12} sm={6}>
            <TextField
              label="Motif / référence"
              value={a.motif}
              onChange={e => setA(abs => ({ ...abs, motif: e.target.value }))}
              fullWidth
              required={["AT", "MAL", "AM", "GREVE", "CSS"].includes(a.type)}
            />
          </Grid>
          {/* Commentaire */}
          <Grid item xs={12} sm={6}>
            <TextField
              label="Commentaire RH / manager"
              value={a.commentaire}
              onChange={e => setA(abs => ({ ...abs, commentaire: e.target.value }))}
              fullWidth
              multiline minRows={2}
            />
          </Grid>
          {/* Pièces jointes */}
          <Grid item xs={12}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Pièces jointes (arrêt, justificatif, courrier, etc.)
              <Tooltip title="Joindre des fichiers PDF, JPEG, PNG…">
                <IconButton size="small" onClick={() => fileInputRef.current.click()}><UploadFile /></IconButton>
              </Tooltip>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                hidden
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
              />
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              {(a.justificatifs || []).map(pj => (
                <Chip
                  key={pj.id}
                  label={pj.nom}
                  onDelete={() => removePJ(pj.id)}
                  color="info"
                  sx={{ mb: 1 }}
                  component="a"
                  href={pj.url}
                  target="_blank"
                  clickable
                />
              ))}
            </Box>
          </Grid>
          {/* Analytique / centre de coût */}
          <Grid item xs={12} sm={6}>
            <TextField
              label="Centre analytique (optionnel)"
              value={a.analytique}
              onChange={e => setA(abs => ({ ...abs, analytique: e.target.value }))}
              fullWidth
              placeholder="Code analytique paie ou centre de coût"
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        {mode === "edit" && onDelete && (
          <Button color="error" onClick={onDelete}>Supprimer</Button>
        )}
        <Button
          variant="contained"
          onClick={() => formOk && onSave(a)}
          disabled={!formOk}
        >
          Enregistrer
        </Button>
      </DialogActions>
    </Dialog>
  );
}
