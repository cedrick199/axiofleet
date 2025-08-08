// src/Components/Conducteurs/FormulaireConducteur.jsx

import React, { useState, useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, MenuItem, Grid, Box, Tabs, Tab,
  FormControl, InputLabel, Select, IconButton, Table, TableBody, TableRow, TableCell, Typography, FormControlLabel, Checkbox
} from "@mui/material";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import DeleteIcon from "@mui/icons-material/Delete";
import { differenceInDays, parseISO } from "date-fns";
import generateCodeConducteur from "../../utils/generateCodeConducteur";
import mapConducteurToSupabase from "../../utils/mapConducteurToSupabase";
import PropTypes from "prop-types";

const TYPES_CONTRAT = ["CDI", "CDD", "Intérim", "Apprenti", "Stage"];
const STATUTS = ["Actif", "Inactif"];
const POSTES = ["Chauffeur VL", "Chauffeur PL", "Chauffeur SPL"];
const FORFAITS = ["35h", "Forfait jours", "Forfait heures"];
const PERMIS = [
  { code: "B", label: "Permis B" },
  { code: "C", label: "Permis C" },
  { code: "EC", label: "Permis EC" }
];
const NIVEAUX = [
  { value: 0, label: "0 - Ne connaît pas" },
  { value: 1, label: "1 - En formation" },
  { value: 2, label: "2 - Connaît" },
  { value: 3, label: "3 - Maîtrise" },
  { value: 4, label: "4 - Peut former" }
];

function capitalizeWords(str) {
  return str.replace(/\b\w/g, l => l.toUpperCase()).trim();
}
function formatPhone(phone) {
  return phone.replace(/[^0-9]/g, '').replace(/(.{2})/g, '$1 ').trim();
}
function formatEmail(email) {
  return email.trim().toLowerCase();
}
function isExpiring(dateStr) {
  if (!dateStr) return false;
  const d = parseISO(dateStr);
  return differenceInDays(d, new Date()) < 60;
}
function buildInitialConnaissancesTournees(tournees, conducteur) {
  const connaissances = {};
  (tournees || []).forEach(t => {
    const code = t.codeTournee;
    connaissances[code] = conducteur?.connaissancesTournees?.[code] ?? 0;
  });
  return connaissances;
}

FormulaireConducteur.propTypes = {
  conducteur: PropTypes.object,
  onSave: PropTypes.func,
  onCancel: PropTypes.func,
  tournees: PropTypes.array,
  existingCodes: PropTypes.array,
};

export default function FormulaireConducteur({
  conducteur,
  onSave,
  onCancel,
  tournees = [],
  existingCodes = []
}) {
  // Valeur initiale stricte, uniquement les champs Supabase
  const [c, setC] = useState(() =>
    conducteur
      ? {
          ...conducteur,
          formationsInternes: conducteur.formationsInternes || [],
          formations: conducteur.formations || {
            FIMO: { validite: "", fichier: null },
            FCO: { validite: "", fichier: null },
            ADR: { validite: "", fichier: null },
          },
          connaissancesTournees: conducteur.connaissancesTournees || buildInitialConnaissancesTournees(tournees, conducteur),
          permis: conducteur.permis || { B: false, C: false, EC: false },
          validitesPermis: conducteur.validitesPermis || { C: "", EC: "" },
          documents: conducteur.documents || []
        }
      : {
          code: "",
          nom: "", prenom: "", dateNaissance: "",
          adresse: "", cp: "", ville: "",
          tel: "", email: "",
          statut: "Actif", dateEntree: "", dateSortie: "",
          typeContrat: "CDI", forfait: "35h", poste: "Chauffeur VL",
          dateVisiteMedicale: "",
          numeroPermis: "",
          permis: { B: false, C: false, EC: false },
          validitesPermis: { C: "", EC: "" },
          formations: {
            FIMO: { validite: "", fichier: null },
            FCO: { validite: "", fichier: null },
            ADR: { validite: "", fichier: null },
          },
          formationsInternes: [],
          connaissancesTournees: buildInitialConnaissancesTournees(tournees, null),
          documents: []
        }
  );

  const [tab, setTab] = useState(0);
  const [hasGeneratedCode, setHasGeneratedCode] = useState(false);

  useEffect(() => {
    if (!c.code && c.nom && c.prenom && !hasGeneratedCode) {
      let codesRef = existingCodes;
      if (conducteur && conducteur.code) {
        codesRef = existingCodes.filter(cc => cc !== conducteur.code);
      }
      setC(prev => ({
        ...prev,
        code: generateCodeConducteur(prev.nom, prev.prenom, codesRef)
      }));
      setHasGeneratedCode(true);
    }
  }, [c.nom, c.prenom, c.code, hasGeneratedCode, existingCodes, conducteur]);

  // Handlers
  function handleFile(field, file) {
    setC(prev => ({
      ...prev,
      documents: [
        ...(prev.documents || []),
        { type: field, name: file?.name || "", file }
      ]
    }));
  }
  function handleFormationFile(name, file) {
    setC(prev => ({
      ...prev,
      documents: [
        ...(prev.documents || []),
        { type: `formation_${name}`, name: file?.name || "", file }
      ],
      formations: {
        ...prev.formations,
        [name]: { ...prev.formations[name], fichier: file }
      }
    }));
  }
  function handleField(field, value) {
    setC(prev => ({ ...prev, [field]: value }));
  }
  function handlePermis(code, checked) {
    setC(prev => ({
      ...prev,
      permis: { ...prev.permis, [code]: !!checked }
    }));
  }
  function handleValiditePermis(code, date) {
    setC(prev => ({
      ...prev,
      validitesPermis: { ...prev.validitesPermis, [code]: date }
    }));
  }
  function handleFormationDate(name, date) {
    setC(prev => ({
      ...prev,
      formations: {
        ...prev.formations,
        [name]: { ...prev.formations[name], validite: date }
      }
    }));
  }
  function setSkillTournee(codeTournee, niveau) {
    setC(prev => ({
      ...prev,
      connaissancesTournees: { ...prev.connaissancesTournees, [codeTournee]: niveau }
    }));
  }
  function addFormationInterne() {
    setC(prev => ({
      ...prev,
      formationsInternes: [
        ...(prev.formationsInternes || []),
        { intitule: "", date: "" }
      ]
    }));
  }
  function updateFormationInterne(idx, field, value) {
    setC(prev => ({
      ...prev,
      formationsInternes: (prev.formationsInternes || []).map((f, i) => i === idx ? { ...f, [field]: value } : f)
    }));
  }
  function removeFormationInterne(idx) {
    setC(prev => ({
      ...prev,
      formationsInternes: (prev.formationsInternes || []).filter((_, i) => i !== idx)
    }));
  }

  // Correction mapping : PAS d’alias, seul mapping strict Supabase
  function onSaveFinal() {
    onSave(mapConducteurToSupabase({
      ...c,
      // Ajoute les documents collectés (upload)
      documents: c.documents
    }));
  }

  // === Onglet Identité & Coordonnées ===
  const tabIdentite = (
    <Box sx={{ mt: 1 }}>
      <Box display="flex" gap={2} mb={2}>
        <TextField label="Code" value={c.code} disabled fullWidth sx={{ flex: 1 }} />
        <TextField label="Nom *" value={c.nom} onChange={e => handleField("nom", capitalizeWords(e.target.value))} required fullWidth sx={{ flex: 1 }} />
        <TextField label="Prénom *" value={c.prenom} onChange={e => handleField("prenom", capitalizeWords(e.target.value))} required fullWidth sx={{ flex: 1 }} />
      </Box>
      <Box display="flex" gap={2} mb={2}>
        <TextField
          label="Date de naissance"
          type="date"
          InputLabelProps={{ shrink: true }}
          value={c.dateNaissance || ""}
          onChange={e => handleField("dateNaissance", e.target.value)}
          fullWidth sx={{ flex: 1 }}
        />
        <TextField
          label="N° Sécurité Sociale"
          value={c.numero_secu || ""}
          onChange={e => handleField("numero_secu", e.target.value)}
          fullWidth sx={{ flex: 1 }}
        />
      </Box>
      <Box display="flex" gap={2} mb={2}>
        <TextField
          label="Adresse postale"
          value={c.adresse}
          onChange={e => handleField("adresse", capitalizeWords(e.target.value))}
          fullWidth sx={{ flex: 2 }}
        />
        <TextField
          label="Code postal"
          value={c.cp}
          onChange={e => handleField("cp", e.target.value)}
          fullWidth sx={{ flex: 1 }}
        />
        <TextField
          label="Ville"
          value={c.ville}
          onChange={e => handleField("ville", capitalizeWords(e.target.value))}
          fullWidth sx={{ flex: 1 }}
        />
      </Box>
      <Box display="flex" gap={2}>
        <TextField
          label="Téléphone"
          value={c.tel}
          onChange={e => handleField("tel", formatPhone(e.target.value))}
          fullWidth sx={{ flex: 1 }}
        />
        <TextField
          label="Email"
          value={c.email}
          onChange={e => handleField("email", formatEmail(e.target.value))}
          fullWidth sx={{ flex: 2 }}
        />
      </Box>
    </Box>
  );

  // === Onglet Contrat ===
  const tabContrat = (
    <Box sx={{ mt: 1 }}>
      <Grid container spacing={2}>
        <Grid item xs={3}>
          <FormControl fullWidth>
            <InputLabel>Statut *</InputLabel>
            <Select value={c.statut} onChange={e => handleField("statut", e.target.value)} required>
              {STATUTS.map(st => (
                <MenuItem key={st} value={st}>{st}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={3}>
          <TextField label="Date d'entrée *" type="date" InputLabelProps={{ shrink: true }} value={c.dateEntree || ""} onChange={e => handleField("dateEntree", e.target.value)} required fullWidth />
        </Grid>
        <Grid item xs={3}>
          <TextField label="Date de sortie" type="date" InputLabelProps={{ shrink: true }} value={c.dateSortie || ""} onChange={e => handleField("dateSortie", e.target.value)} fullWidth />
        </Grid>
        <Grid item xs={3}>
          <TextField label="Date dernière visite médicale" type="date" InputLabelProps={{ shrink: true }} value={c.dateVisiteMedicale || ""} onChange={e => handleField("dateVisiteMedicale", e.target.value)} fullWidth />
        </Grid>
        <Grid item xs={3}>
          <FormControl fullWidth>
            <InputLabel>Type de contrat</InputLabel>
            <Select value={c.typeContrat} onChange={e => handleField("typeContrat", e.target.value)}>
              {TYPES_CONTRAT.map(tc => (
                <MenuItem key={tc} value={tc}>{tc}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={3}>
          <FormControl fullWidth>
            <InputLabel>Forfait</InputLabel>
            <Select value={c.forfait} onChange={e => handleField("forfait", e.target.value)}>
              {FORFAITS.map(f => (
                <MenuItem key={f} value={f}>{f}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={3}>
          <FormControl fullWidth>
            <InputLabel>Poste *</InputLabel>
            <Select value={c.poste} onChange={e => handleField("poste", e.target.value)} required>
              {POSTES.map(p => (
                <MenuItem key={p} value={p}>{p}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        {/* Upload du contrat : géré via documents */}
        <Grid item xs={3}>
          <Button component="label" startIcon={<AttachFileIcon />} size="small">
            Upload Contrat
            <input type="file" accept="application/pdf" hidden onChange={e => handleFile("contrat", e.target.files[0])} />
          </Button>
        </Grid>
      </Grid>
    </Box>
  );

  // === Onglet Permis & Formations ===
  const tabPermis = (
    <Box>
      <Typography variant="subtitle1" sx={{ mt: 1 }}>Permis</Typography>
      <Grid container spacing={2}>
        <Grid item xs={4}>
          <TextField
            label="Numéro de permis"
            value={c.numeroPermis || ""}
            onChange={e => handleField("numeroPermis", e.target.value)}
            fullWidth
          />
        </Grid>
        {PERMIS.map((p) => (
          <React.Fragment key={p.code}>
            <Grid item xs={2}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={!!c.permis[p.code]}
                    onChange={e => handlePermis(p.code, e.target.checked)}
                  />
                }
                label={p.label}
              />
            </Grid>
            {p.code !== "B" && !!c.permis[p.code] && (
              <Grid item xs={3}>
                <TextField
                  label={`Validité ${p.code}`}
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={c.validitesPermis[p.code] || ""}
                  onChange={e => handleValiditePermis(p.code, e.target.value)}
                  error={!!c.validitesPermis[p.code] && isExpiring(c.validitesPermis[p.code])}
                  helperText={!!c.validitesPermis[p.code] && isExpiring(c.validitesPermis[p.code]) ? "À renouveler < 2 mois" : ""}
                  fullWidth
                />
              </Grid>
            )}
          </React.Fragment>
        ))}
        {/* Upload permis : géré via documents */}
        <Grid item xs={2}>
          <Button component="label" startIcon={<AttachFileIcon />} size="small">
            Upload Permis (recto)
            <input
              type="file"
              accept="image/*,application/pdf"
              hidden
              onChange={e => handleFile("permis_recto", e.target.files[0])}
            />
          </Button>
        </Grid>
        <Grid item xs={2}>
          <Button component="label" startIcon={<AttachFileIcon />} size="small">
            Upload Permis (verso)
            <input
              type="file"
              accept="image/*,application/pdf"
              hidden
              onChange={e => handleFile("permis_verso", e.target.files[0])}
            />
          </Button>
        </Grid>
      </Grid>

      <Typography variant="subtitle1" sx={{ mt: 3 }}>Formations</Typography>
      <Grid container spacing={2}>
        {["FIMO", "FCO", "ADR"].map(name => (
          <React.Fragment key={name}>
            <Grid item xs={3}>
              <TextField
                label={`Validité ${name}`}
                type="date"
                InputLabelProps={{ shrink: true }}
                value={c.formations?.[name]?.validite || ""}
                onChange={e => handleFormationDate(name, e.target.value)}
                error={!!c.formations?.[name]?.validite && isExpiring(c.formations[name].validite)}
                helperText={!!c.formations?.[name]?.validite && isExpiring(c.formations[name].validite) ? "À renouveler < 2 mois" : ""}
                fullWidth
              />
            </Grid>
            <Grid item xs={2}>
              <Button component="label" startIcon={<AttachFileIcon />} size="small">
                Upload {name}
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  hidden
                  onChange={e => handleFormationFile(name, e.target.files[0])}
                />
              </Button>
            </Grid>
          </React.Fragment>
        ))}
      </Grid>

      <Typography variant="subtitle1" sx={{ mt: 3 }}>Formations internes</Typography>
      <Table size="small">
        <TableBody>
          {(c.formationsInternes || []).map((f, idx) => (
            <TableRow key={idx}>
              <TableCell>
                <TextField label="Intitulé" value={f.intitule} onChange={e => updateFormationInterne(idx, "intitule", e.target.value)} />
              </TableCell>
              <TableCell>
                <TextField label="Date" type="date" InputLabelProps={{ shrink: true }} value={f.date} onChange={e => updateFormationInterne(idx, "date", e.target.value)} />
              </TableCell>
              <TableCell>
                <IconButton onClick={() => removeFormationInterne(idx)}><DeleteIcon fontSize="small" /></IconButton>
              </TableCell>
            </TableRow>
          ))}
          <TableRow>
            <TableCell colSpan={3}>
              <Button size="small" onClick={addFormationInterne}>Ajouter une formation</Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Box>
  );

  // === Onglet Compétences Tournées ===
  const tabTournees = (
    <Grid container spacing={2}>
      {(tournees || []).length === 0 ? (
        <Grid item xs={12}>
          <Typography sx={{ fontStyle: "italic", color: "orangered" }}>
            Aucun type de tournée défini dans le TMS !
          </Typography>
        </Grid>
      ) : (
        tournees.map(t => (
          <Grid item xs={12} sm={6} md={4} key={t.codeTournee}>
            <FormControl fullWidth>
              <InputLabel>{t.nomTournee}</InputLabel>
              <Select
                value={c.connaissancesTournees?.[t.codeTournee] ?? 0}
                label={t.nomTournee}
                onChange={e => setSkillTournee(t.codeTournee, Number(e.target.value))}
              >
                {NIVEAUX.map(niv => (
                  <MenuItem key={niv.value} value={niv.value}>{niv.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        ))
      )}
    </Grid>
  );

  return (
    <Dialog open fullWidth maxWidth="md">
      <DialogTitle>{conducteur ? "Modifier le conducteur" : "Ajouter un conducteur"}</DialogTitle>
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 2 }}
      >
        <Tab label="Identité & Coordonnées" />
        <Tab label="Contrat" />
        <Tab label="Permis & Formations" />
        <Tab label="Compétences Tournées" />
      </Tabs>
      <DialogContent>
        {tab === 0 && tabIdentite}
        {tab === 1 && tabContrat}
        {tab === 2 && tabPermis}
        {tab === 3 && tabTournees}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>Annuler</Button>
        <Button variant="contained" disabled={!(c.nom && c.prenom && c.statut && c.poste && c.dateEntree)} onClick={onSaveFinal}>Enregistrer</Button>
      </DialogActions>
    </Dialog>
  );
}
