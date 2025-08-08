import React, { useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, MenuItem, Typography, Box, Chip, Divider, Stack, Tabs, Tab, FormControlLabel, Checkbox
} from "@mui/material";
import { UploadFile } from "@mui/icons-material";

// --- LISTES DES TYPES D’INTERVENTION PAR THEME ---
const categories = [
  { key: "meca", label: "Mécanique" },
  { key: "pneu", label: "Pneumatiques" },
  { key: "frigo", label: "Frigorifique" },
  { key: "hayon", label: "Hayon" },
  { key: "regl", label: "Réglementaire" },
  { key: "divers", label: "Divers/Carrosserie" }
];

const typesMeca = [
  "Vidange moteur", "Vidange boîte", "Vidange pont", "Filtre à huile", "Filtre à gazole", "Filtre à air",
  "Réglage freins", "Remplacement garnitures/disques", "Plaquettes", "Amortisseurs", "Embrayage/boîte de vitesses", "Pont arrière",
  "Distribution", "Courroies", "Batterie", "Alternateur", "Démarreur", "Direction", "Roulements", "Suspensions",
  "Refroidissement (radiateur, LDR)", "Pompe à eau", "Éclairage", "Essuie-glace/lave-glace"
];

const typesPneu = [
  "Remplacement pneus", "Permutation", "Réparation pneu", "Contrôle pression", "Équilibrage", "Géométrie"
];

const typesFrigo = [
  "Contrôle ATP", "Contrôle étanchéité F-Gaz", "Maintenance compresseur", "Contrôle sonde", "Dégivrage", "Nettoyage évaporateur", "Réparation porte/joint", "Changement batterie frigo", "Révision annuelle", "Remplacement courroie"
];

const typesHayon = [
  "VGP hayon (6 mois)", "Contrôle sécurité", "Niveau huile", "Flexibles hydrauliques", "Réparation châssis/plateforme", "Entretien bras/articulations", "Remplacement commande/télécommande", "Graissage"
];

const typesRegl = [
  "Contrôle technique VL/PL", "CT complémentaire pollution", "Réglage tachygraphe", "Vérification limiteur vitesse", "Extincteurs", "ADR", "Réglage hauteur de caisse", "Chronotachygraphe (scellés)", "Pollution", "Vérification signalétique ADR"
];

const typesDivers = [
  "Carrosserie", "Peinture", "Pare-brise/vitrages", "Bâche/rideaux", "Serrures/portes", "Accessoires", "Nettoyage cuve ADR", "Divers"
];

// Champs spécifiques à certains types d'intervention
const specFields = {
  "Vidange moteur": [
    { label: "Type d'huile", key: "huileType", placeholder: "Ex : 10W40 synthèse" },
    { label: "Quantité d'huile (L)", key: "huileQte", type: "number" }
  ],
  "Remplacement pneus": [
    { label: "Dimension", key: "pneuDim", placeholder: "Ex : 315/80R22.5" },
    { label: "Marque", key: "pneuMarque" },
    { label: "Position(s)", key: "pneuPosition", placeholder: "Ex : AV D, AR G2" }
  ],
  "Contrôle ATP": [
    { label: "N° Certificat ATP", key: "atpNum" },
    { label: "Échéance ATP", key: "atpEcheance", type: "date" }
  ],
  "Contrôle étanchéité F-Gaz": [
    { label: "Date contrôle", key: "fgazDate", type: "date" },
    { label: "Fuite détectée", key: "fgazFuite", type: "checkbox" }
  ],
  "VGP hayon (6 mois)": [
    { label: "Date VGP", key: "vgpDate", type: "date" },
    { label: "N° rapport VGP", key: "vgpNum" }
  ],
  "Réglage tachygraphe": [
    { label: "Type tachy", key: "tachyType", placeholder: "Numérique / Analogique" },
    { label: "N° série", key: "tachyNum" }
  ],
  "Extincteurs": [
    { label: "Nombre vérifiés", key: "extincteurQte", type: "number" },
    { label: "Date vérif", key: "extincteurDate", type: "date" }
  ]
};

export default function FormulaireOperation({ open, onClose, onSave, vehicule }) {
  // Form global
  const defaultOperation = {
    date: "", category: "meca", type: "", description: "",
    spec: {}, // Les champs dynamiques par type
    km: "", coutHT: "", coutTTC: "", orNum: "",
    pieces: [], docs: [], immobilisation: { debut: "", fin: "", motif: "" },
    validation: { atelier: false, resp: false },
    notes: ""
  };
  const [form, setForm] = useState(defaultOperation);

  // Pièces détachées
  const [pieceNom, setPieceNom] = useState("");
  const [pieceRef, setPieceRef] = useState("");
  const [pieceQte, setPieceQte] = useState("");
  const [pieceFournisseur, setPieceFournisseur] = useState("");
  const [piecePrix, setPiecePrix] = useState("");

  // Onglet actif
  const [tab, setTab] = useState(0);

  // MAJ dynamique du formulaire selon onglet/type sélectionné
  const typesByCat = {
    meca: typesMeca, pneu: typesPneu, frigo: typesFrigo, hayon: typesHayon, regl: typesRegl, divers: typesDivers
  };

  // Reset à l'ouverture
  React.useEffect(() => {
    setForm(defaultOperation);
    setTab(0);
  }, [open]);

  // Gestion pièces détachées
  const addPiece = () => {
    if (!pieceNom) return;
    setForm(f => ({
      ...f,
      pieces: [
        ...(f.pieces || []),
        { nom: pieceNom, ref: pieceRef, qte: pieceQte, fournisseur: pieceFournisseur, prix: piecePrix }
      ]
    }));
    setPieceNom(""); setPieceRef(""); setPieceQte(""); setPieceFournisseur(""); setPiecePrix("");
  };

  const removePiece = (idx) => {
    setForm(f => ({
      ...f,
      pieces: (f.pieces || []).filter((_, i) => i !== idx)
    }));
  };

  // Upload fichiers
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    setForm(f => ({
      ...f,
      docs: [
        ...(f.docs || []),
        ...files.map(file => ({
          nom: file.name,
          url: URL.createObjectURL(file),
          type: file.type.includes("pdf") ? "facture" : "photo"
        }))
      ]
    }));
  };

  // Sauvegarde
  const handleSave = () => {
    onSave && onSave({
      ...form,
      codeVehicule: vehicule?.codeVehicule,
      immatriculation: vehicule?.immatriculation,
      marque: vehicule?.marque,
      modele: vehicule?.modele
    });
  };

  // Champs spécifiques dynamiques selon type
  const dynamicFields = (form.type && specFields[form.type]) ? specFields[form.type] : [];

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>Nouvelle intervention atelier</DialogTitle>
      <DialogContent>
        <Box mb={2}>
          <Typography variant="subtitle2">Véhicule concerné :</Typography>
          <Typography>
            {vehicule?.codeVehicule} — {vehicule?.immatriculation} ({vehicule?.marque} {vehicule?.modele})
          </Typography>
        </Box>
        <Divider sx={{ mb: 2 }} />
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto" sx={{ mb: 2 }}>
          {categories.map((cat, i) => (
            <Tab key={cat.key} label={cat.label} />
          ))}
        </Tabs>
        <Stack direction="row" spacing={3}>
          <Stack flex={1} spacing={2}>
            <TextField
              label="Date intervention"
              type="date"
              value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              select
              label="Type d'opération"
              value={form.type}
              onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
              sx={{ minWidth: 220 }}
            >
              {typesByCat[categories[tab].key].map(t => (
                <MenuItem key={t} value={t}>{t}</MenuItem>
              ))}
            </TextField>
            {dynamicFields.length > 0 && dynamicFields.map(field =>
              field.type === "checkbox" ? (
                <FormControlLabel
                  key={field.key}
                  control={
                    <Checkbox
                      checked={!!form.spec[field.key]}
                      onChange={e =>
                        setForm(f => ({ ...f, spec: { ...f.spec, [field.key]: e.target.checked } }))
                      }
                    />
                  }
                  label={field.label}
                />
              ) : (
                <TextField
                  key={field.key}
                  label={field.label}
                  value={form.spec[field.key] || ""}
                  onChange={e =>
                    setForm(f => ({ ...f, spec: { ...f.spec, [field.key]: e.target.value } }))
                  }
                  type={field.type || "text"}
                  placeholder={field.placeholder || ""}
                />
              )
            )}
            <TextField
              label="Description complète / Observations"
              value={form.description}
              multiline
              minRows={3}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
            <TextField
              label="Kilométrage"
              type="number"
              value={form.km}
              onChange={e => setForm(f => ({ ...f, km: e.target.value }))}
            />
            <TextField
              label="Coût TTC"
              type="number"
              value={form.coutTTC}
              onChange={e => setForm(f => ({ ...f, coutTTC: e.target.value }))}
            />
            <TextField
              label="Coût HT"
              type="number"
              value={form.coutHT}
              onChange={e => setForm(f => ({ ...f, coutHT: e.target.value }))}
            />
            <TextField
              label="OR / Bon de travail"
              value={form.orNum}
              onChange={e => setForm(f => ({ ...f, orNum: e.target.value }))}
            />
            <FormControlLabel control={
              <Checkbox checked={!!form.validation?.atelier}
                onChange={e => setForm(f => ({ ...f, validation: { ...f.validation, atelier: e.target.checked } }))} />}
              label="Validée atelier"
            />
            <FormControlLabel control={
              <Checkbox checked={!!form.validation?.resp}
                onChange={e => setForm(f => ({ ...f, validation: { ...f.validation, resp: e.target.checked } }))} />}
              label="Validée responsable flotte"
            />
          </Stack>
          <Stack flex={1} spacing={2}>
            <Typography variant="subtitle2">Pièces changées</Typography>
            <Box display="flex" gap={1} flexWrap="wrap">
              <TextField size="small" label="Nom" value={pieceNom} onChange={e => setPieceNom(e.target.value)} />
              <TextField size="small" label="Réf." value={pieceRef} onChange={e => setPieceRef(e.target.value)} />
              <TextField size="small" label="Qté" value={pieceQte} onChange={e => setPieceQte(e.target.value)} />
              <TextField size="small" label="Fournisseur" value={pieceFournisseur} onChange={e => setPieceFournisseur(e.target.value)} />
              <TextField size="small" label="Prix" value={piecePrix} onChange={e => setPiecePrix(e.target.value)} />
              <Button size="small" variant="outlined" onClick={addPiece}>Ajouter</Button>
            </Box>
            <Box>
              {(form.pieces || []).map((p, i) => (
                <Chip key={i} label={`${p.nom} (${p.qte})`} onDelete={() => removePiece(i)} sx={{ m: 0.2 }} />
              ))}
            </Box>
            <Typography variant="subtitle2" sx={{ mt: 2 }}>Documents</Typography>
            <Button variant="contained" component="label" size="small" startIcon={<UploadFile />}>
              Upload
              <input type="file" multiple hidden onChange={handleFileUpload} />
            </Button>
            <Box>{(form.docs || []).map((doc, i) => <Chip key={i} label={doc.nom} sx={{ m: 0.2 }} />)}</Box>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2">Immobilisation</Typography>
            <TextField size="small" label="Début" type="date" value={form.immobilisation?.debut || ""} onChange={e => setForm(f => ({ ...f, immobilisation: { ...f.immobilisation, debut: e.target.value } }))} InputLabelProps={{ shrink: true }} />
            <TextField size="small" label="Fin" type="date" value={form.immobilisation?.fin || ""} onChange={e => setForm(f => ({ ...f, immobilisation: { ...f.immobilisation, fin: e.target.value } }))} InputLabelProps={{ shrink: true }} />
            <TextField size="small" label="Motif" value={form.immobilisation?.motif || ""} onChange={e => setForm(f => ({ ...f, immobilisation: { ...f.immobilisation, motif: e.target.value } }))} />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        <Button onClick={handleSave} variant="contained">Enregistrer</Button>
      </DialogActions>
    </Dialog>
  );
}
