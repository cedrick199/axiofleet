// src/Components/Clients/FormulaireClientPro.jsx
import React, { useState, useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Tabs, Tab, Box, Grid, TextField, Button, Stack, Chip,
  Autocomplete, Typography, FormControl, InputLabel, Select, MenuItem, Divider, Switch, FormControlLabel
} from "@mui/material";
import SiteFormInline from "./SiteFormInline";
import SiteModel from "../../models/SiteModel";
import ClientModel from "../../models/ClientModel";
import SiteDialog from "./SiteDialog";

// Fonction utilitaire pour générer un code client unique
function generateCodeClient(nom, existants = []) {
  if (!nom) return "";
  const prefix = nom.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3).padEnd(3, "X");
  const reg = new RegExp(`^${prefix}(\\d{3})$`);
  const nums = existants
    .map(c => c.codeClient)
    .filter(code => typeof code === "string" && reg.test(code))
    .map(code => parseInt(code.match(reg)[1], 10));
  const maxNum = nums.length > 0 ? Math.max(...nums) : 0;
  return prefix + String(maxNum + 1).padStart(3, "0");
}

const STATUTS = ["Actif", "Inactif", "Prospect", "Résilié"];
const TYPES = ["Client", "Affrété", "Sous-traitant", "Commissionnaire", "Autre"];
const GROUPES = ["Primeur", "Frais", "Sec", "Logistique", "VIP"];
const DOC_TYPES = ["KBIS", "Assurance", "Contrat", "RGPD", "Autre"];
const SITE_ROLES = ["livraison", "chargement", "facturation", "dépôt", "plateforme", "autre"];

export default function FormulaireClientPro({ open, client, onSave, onCancel, existingClients = [] }) {
  const [tab, setTab] = useState(0);
  const [c, setC] = useState({ ...ClientModel, ...(client || {}) });
  const [siteDialog, setSiteDialog] = useState(false);

  useEffect(() => {
    setC({ ...ClientModel, ...(client || {}) });
  }, [client, open]);

  const handleInput = (field, value) => setC(cc => ({ ...cc, [field]: value }));
  const handleContactChange = (contacts) => handleInput("contacts", contacts);
  const handleSiteChange = (sites) => handleInput("sites", sites);

  // ----- GÉNÉRATION CODE CLIENT À LA SAUVEGARDE -----
  const handleSave = () => {
    let newCode = c.codeClient;
    if (!newCode || !newCode.trim()) {
      newCode = generateCodeClient(c.nom, existingClients);
    }
    // On injecte le code auto-généré si besoin
    onSave({ ...c, codeClient: newCode });
  };

  // ---- Onglet 1 : Identité société (complet, premium) ----
  const OngletIdentite = (
    <Grid container spacing={2} sx={{ pt: 2 }}>
      <Grid item xs={6}>
        <TextField label="Raison sociale *" value={c.nom || ""} onChange={e => handleInput("nom", e.target.value)} fullWidth required />
      </Grid>
      <Grid item xs={3}>
        <TextField label="Code client" value={c.codeClient || ""} onChange={e => handleInput("codeClient", e.target.value)} fullWidth />
      </Grid>
      <Grid item xs={3}>
        <FormControl fullWidth>
          <InputLabel>Statut</InputLabel>
          <Select value={c.statut || "Actif"} label="Statut" onChange={e => handleInput("statut", e.target.value)}>
            {STATUTS.map(s => <MenuItem value={s} key={s}>{s}</MenuItem>)}
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={3}>
        <FormControl fullWidth>
          <InputLabel>Type</InputLabel>
          <Select value={c.type || ""} label="Type" onChange={e => handleInput("type", e.target.value)}>
            {TYPES.map(t => <MenuItem value={t} key={t}>{t}</MenuItem>)}
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={3}>
        <TextField label="SIRET *" value={c.siret || ""} onChange={e => handleInput("siret", e.target.value.replace(/\D/g, ""))} fullWidth required />
      </Grid>
      <Grid item xs={3}>
        <TextField label="SIREN" value={c.siren || ""} onChange={e => handleInput("siren", e.target.value.replace(/\D/g, ""))} fullWidth />
      </Grid>
      <Grid item xs={3}>
        <TextField label="TVA Intra" value={c.tvaIntra || ""} onChange={e => handleInput("tvaIntra", e.target.value)} fullWidth />
      </Grid>
      <Grid item xs={3}>
        <Autocomplete
          multiple freeSolo options={GROUPES}
          value={c.groupes || []}
          onChange={(_, value) => handleInput("groupes", value)}
          renderTags={(value, getTagProps) => value.map((option, index) => <Chip label={option} {...getTagProps({ index })} />)}
          renderInput={params => <TextField {...params} label="Groupes" fullWidth />}
        />
      </Grid>
      <Grid item xs={3}>
        <Autocomplete
          multiple freeSolo options={[]}
          value={c.tags || []}
          onChange={(_, value) => handleInput("tags", value)}
          renderTags={(value, getTagProps) => value.map((option, index) => <Chip label={option} {...getTagProps({ index })} />)}
          renderInput={params => <TextField {...params} label="Tags" fullWidth />}
        />
      </Grid>
      <Grid item xs={6}>
        <TextField label="Origine (CRM/Prospect…)" value={c.origine || ""} onChange={e => handleInput("origine", e.target.value)} fullWidth />
      </Grid>
      <Grid item xs={3}>
        <TextField label="Date création" type="date" value={c.dateAjout || ""} onChange={e => handleInput("dateAjout", e.target.value)} fullWidth InputLabelProps={{ shrink: true }} />
      </Grid>
      <Grid item xs={3}>
        <TextField label="Pays" value={c.pays || "FR"} onChange={e => handleInput("pays", e.target.value)} fullWidth />
      </Grid>
      <Grid item xs={12}>
        <TextField label="Notes internes" value={c.notes || ""} onChange={e => handleInput("notes", e.target.value)} fullWidth multiline minRows={2} />
      </Grid>
    </Grid>
  );

  // ---- Onglet 2 : Contacts (principal + secondaires) ----
  const OngletContacts = (
    <Box sx={{ pt: 2 }}>
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <TextField label="Contact principal" value={c.contact || ""} onChange={e => handleInput("contact", e.target.value)} fullWidth />
        </Grid>
        <Grid item xs={3}>
          <TextField label="Téléphone" value={c.telephone || ""} onChange={e => handleInput("telephone", e.target.value)} fullWidth />
        </Grid>
        <Grid item xs={3}>
          <TextField label="E-mail" value={c.email || ""} onChange={e => handleInput("email", e.target.value)} fullWidth />
        </Grid>
        <Grid item xs={12}>
          <ContactsForm contacts={c.contacts || []} setContacts={handleContactChange} />
        </Grid>
      </Grid>
    </Box>
  );

  // ---- Onglet 3 : Sites (multi-rôles, premium) ----
  const OngletSites = (
    <Box sx={{ pt: 2 }}>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
        <Typography variant="subtitle1" sx={{ flex: 1 }}>Sites (multi-rôles) : livraison, chargement, facturation, dépôt, plateforme…</Typography>
        <Button size="small" variant="outlined" onClick={() => setSiteDialog(true)}>Ajouter un site</Button>
      </Stack>
      <SiteFormInline
        sites={c.sites || []}
        onChange={handleSiteChange}
        onEditSite={(site, idx) => {
          const arr = [...(c.sites || [])];
          arr[idx] = site;
          handleSiteChange(arr);
        }}
        onDeleteSite={idx => handleSiteChange((c.sites || []).filter((_, i) => i !== idx))}
      />
      {/* Dialog pour ajout site (multi-rôles) */}
      <SiteDialog open={siteDialog} onClose={() => setSiteDialog(false)} onSave={site => {
        handleSiteChange([...(c.sites || []), { ...site, id: Math.random().toString(36).substring(2, 9) }]);
        setSiteDialog(false);
      }} />
    </Box>
  );

  // ---- Onglet 4 : Facturation/Compta complète (banque, paiement, contrats) ----
  const OngletFacturation = (
    <Grid container spacing={2} sx={{ pt: 2 }}>
      <Grid item xs={6}>
        <TextField label="Adresse facturation" value={c.adresseFacturation || ""} onChange={e => handleInput("adresseFacturation", e.target.value)} fullWidth />
      </Grid>
      <Grid item xs={3}>
        <TextField label="Ville facturation" value={c.villeFacturation || ""} onChange={e => handleInput("villeFacturation", e.target.value)} fullWidth />
      </Grid>
      <Grid item xs={3}>
        <TextField label="Code postal facturation" value={c.codePostalFacturation || ""} onChange={e => handleInput("codePostalFacturation", e.target.value)} fullWidth />
      </Grid>
      <Grid item xs={6}>
        <TextField label="Infos facturation" value={c.infosFactu || ""} onChange={e => handleInput("infosFactu", e.target.value)} fullWidth />
      </Grid>
      <Grid item xs={6}>
        <TextField label="Conditions paiement" value={c.conditionsPaiement || ""} onChange={e => handleInput("conditionsPaiement", e.target.value)} fullWidth />
      </Grid>
      <Grid item xs={6}>
        <Autocomplete
          multiple freeSolo options={[]}
          value={c.tarifs || []}
          onChange={(_, value) => handleInput("tarifs", value)}
          renderTags={(value, getTagProps) => value.map((option, index) => <Chip label={option} {...getTagProps({ index })} />)}
          renderInput={params => <TextField {...params} label="Tarifs négociés" fullWidth />}
        />
      </Grid>
      <Grid item xs={6}>
        <Autocomplete
          multiple freeSolo options={[]}
          value={c.contrats || []}
          onChange={(_, value) => handleInput("contrats", value)}
          renderTags={(value, getTagProps) => value.map((option, index) => <Chip label={typeof option === "string" ? option : option.nom} {...getTagProps({ index })} />)}
          renderInput={params => <TextField {...params} label="Contrats/Cadres" fullWidth />}
        />
      </Grid>
      <Grid item xs={6}>
        <TextField label="IBAN" value={c.iban || ""} onChange={e => handleInput("iban", e.target.value)} fullWidth />
      </Grid>
      <Grid item xs={6}>
        <TextField label="BIC" value={c.bic || ""} onChange={e => handleInput("bic", e.target.value)} fullWidth />
      </Grid>
      <Grid item xs={6}>
        <TextField label="Référence facture" value={c.refFacture || ""} onChange={e => handleInput("refFacture", e.target.value)} fullWidth />
      </Grid>
      <Grid item xs={12}>
        <TextField label="Commentaires internes" value={c.remarques || ""} onChange={e => handleInput("remarques", e.target.value)} fullWidth multiline minRows={2} />
      </Grid>
    </Grid>
  );

  // ---- Onglet 5 : Documents & RGPD ----
  const OngletDocuments = (
    <Box sx={{ pt: 2 }}>
      <DocumentsForm docs={c.documents || []} setDocs={docs => handleInput("documents", docs)} />
      <Divider sx={{ my: 2 }} />
      <FormControlLabel
        control={<Switch checked={c.conformiteRGPD !== false} onChange={e => handleInput("conformiteRGPD", e.target.checked)} />}
        label="Conforme RGPD"
      />
    </Box>
  );

  // ---- Onglet 6 : Analytique/Historique (activité, incidents) ----
  const OngletAnalytique = (
    <Grid container spacing={2} sx={{ pt: 2 }}>
      <Grid item xs={4}>
        <TextField label="Dernière tournée" value={c.historique?.dernierPassage || ""} onChange={e => handleInput("historique", { ...c.historique, dernierPassage: e.target.value })} fullWidth />
      </Grid>
      <Grid item xs={4}>
        <TextField label="Volumes transportés (T)" value={c.historique?.volumes || ""} onChange={e => handleInput("historique", { ...c.historique, volumes: e.target.value })} fullWidth />
      </Grid>
      <Grid item xs={4}>
        <TextField label="Contentieux/Recouvrements" value={c.historique?.contentieux || ""} onChange={e => handleInput("historique", { ...c.historique, contentieux: e.target.value })} fullWidth />
      </Grid>
      <Grid item xs={12}>
        <Autocomplete
          multiple freeSolo options={[]}
          value={c.incidents || []}
          onChange={(_, value) => handleInput("incidents", value)}
          renderTags={(value, getTagProps) => value.map((option, index) => <Chip label={typeof option === "string" ? option : option.nom} {...getTagProps({ index })} />)}
          renderInput={params => <TextField {...params} label="Incidents/Litiges" fullWidth />}
        />
      </Grid>
    </Grid>
  );

  // ---- Onglet 7 : Intégrations/Connecteurs ----
  const OngletIntegrations = (
    <Grid container spacing={2} sx={{ pt: 2 }}>
      <Grid item xs={6}>
        <TextField label="ID Externe ERP/CRM" value={c.refExterne || ""} onChange={e => handleInput("refExterne", e.target.value)} fullWidth />
      </Grid>
      <Grid item xs={6}>
        <TextField label="ID API" value={c.idAPI || ""} onChange={e => handleInput("idAPI", e.target.value)} fullWidth />
      </Grid>
      <Grid item xs={12}>
        <TextField label="Connecteurs personnalisés" value={c.custom?.connecteurs || ""} onChange={e => handleInput("custom", { ...c.custom, connecteurs: e.target.value })} fullWidth />
      </Grid>
      <Grid item xs={6}>
        <TextField label="Score IA" value={c.score || ""} onChange={e => handleInput("score", e.target.value)} fullWidth />
      </Grid>
    </Grid>
  );

  // ---- Onglet 8 : Divers (custom fields, notes…) ----
  const OngletDivers = (
    <Grid container spacing={2} sx={{ pt: 2 }}>
      <Grid item xs={12}>
        <TextField
          label="Custom fields (JSON, IA, etc.)"
          value={c.custom ? JSON.stringify(c.custom, null, 2) : ""}
          onChange={e => handleInput("custom", JSON.parse(e.target.value || "{}"))}
          fullWidth multiline minRows={3}
        />
      </Grid>
      <Grid item xs={12}>
        <TextField label="Remarques internes" value={c.notes || ""} onChange={e => handleInput("notes", e.target.value)} fullWidth multiline minRows={2} />
      </Grid>
    </Grid>
  );

  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xl" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Formulaire client PRO</DialogTitle>
      <DialogContent dividers>
        <Tabs value={tab} onChange={(_, t) => setTab(t)} variant="scrollable" allowScrollButtonsMobile sx={{ mb: 2 }}>
          <Tab label="Identité" />
          <Tab label="Contacts" />
          <Tab label="Sites" />
          <Tab label="Facturation" />
          <Tab label="Docs & RGPD" />
          <Tab label="Analytique/Hist." />
          <Tab label="Intégrations" />
          <Tab label="Divers" />
        </Tabs>
        <Box sx={{ mt: 2 }}>
          {tab === 0 && OngletIdentite}
          {tab === 1 && OngletContacts}
          {tab === 2 && OngletSites}
          {tab === 3 && OngletFacturation}
          {tab === 4 && OngletDocuments}
          {tab === 5 && OngletAnalytique}
          {tab === 6 && OngletIntegrations}
          {tab === 7 && OngletDivers}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button variant="text" onClick={onCancel}>Annuler</Button>
        <Button variant="contained" onClick={handleSave}>Enregistrer</Button>
      </DialogActions>
    </Dialog>
  );
}

// -------- ContactsForm (inline, multi-contact) --------
function ContactsForm({ contacts, setContacts }) {
  const [edit, setEdit] = useState(null);
  const handleAdd = () => setEdit({ nom: "", role: "", tel: "", email: "" });
  const handleEdit = (c, idx) => setEdit({ ...c, idx });
  const handleDelete = idx => setContacts(contacts.filter((_, i) => i !== idx));
  const handleSave = () => {
    if (!edit.nom) return;
    if (edit.idx !== undefined) {
      const arr = [...contacts]; arr[edit.idx] = { ...edit }; delete arr[edit.idx].idx; setContacts(arr);
    } else {
      setContacts([...contacts, { ...edit }]);
    }
    setEdit(null);
  };
  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        <Typography variant="subtitle2" sx={{ flex: 1 }}>Contacts secondaires</Typography>
        <Button size="small" onClick={handleAdd}>Ajouter</Button>
      </Stack>
      {contacts.map((c, i) =>
        <Stack key={i} direction="row" spacing={2} alignItems="center" sx={{ mb: 0.5 }}>
          <Typography>{c.nom} {c.role && <span>({c.role})</span>}</Typography>
          <Typography color="text.secondary">{c.email}</Typography>
          <Typography color="text.secondary">{c.tel}</Typography>
          <Button size="small" onClick={() => handleEdit(c, i)}>Modifier</Button>
          <Button size="small" color="error" onClick={() => handleDelete(i)}>Supprimer</Button>
        </Stack>
      )}
      <Dialog open={!!edit} onClose={() => setEdit(null)}>
        <DialogTitle>Contact</DialogTitle>
        <DialogContent>
          <TextField label="Nom" value={edit?.nom || ""} onChange={e => setEdit(s => ({ ...s, nom: e.target.value }))} fullWidth sx={{ mb: 1 }} />
          <TextField label="Rôle" value={edit?.role || ""} onChange={e => setEdit(s => ({ ...s, role: e.target.value }))} fullWidth sx={{ mb: 1 }} />
          <TextField label="Téléphone" value={edit?.tel || ""} onChange={e => setEdit(s => ({ ...s, tel: e.target.value }))} fullWidth sx={{ mb: 1 }} />
          <TextField label="E-mail" value={edit?.email || ""} onChange={e => setEdit(s => ({ ...s, email: e.target.value }))} fullWidth />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEdit(null)}>Annuler</Button>
          <Button onClick={handleSave}>Enregistrer</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

// -------- DocumentsForm (inline) --------
function DocumentsForm({ docs, setDocs }) {
  const [edit, setEdit] = useState(null);
  const handleAdd = () => setEdit({ nom: "", type: "", expire: "", url: "" });
  const handleEdit = (d, idx) => setEdit({ ...d, idx });
  const handleDelete = idx => setDocs(docs.filter((_, i) => i !== idx));
  const handleSave = () => {
    if (!edit.nom) return;
    if (edit.idx !== undefined) {
      const arr = [...docs]; arr[edit.idx] = { ...edit }; delete arr[edit.idx].idx; setDocs(arr);
    } else {
      setDocs([...docs, { ...edit }]);
    }
    setEdit(null);
  };
  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        <Typography variant="subtitle2" sx={{ flex: 1 }}>Documents</Typography>
        <Button size="small" onClick={handleAdd}>Ajouter</Button>
      </Stack>
      {docs.map((d, i) =>
        <Stack key={i} direction="row" spacing={2} alignItems="center" sx={{ mb: 0.5 }}>
          <Typography>{d.nom} {d.type && <span>({d.type})</span>} {d.expire && <span>val. {d.expire}</span>}</Typography>
          <Button size="small" onClick={() => handleEdit(d, i)}>Modifier</Button>
          <Button size="small" color="error" onClick={() => handleDelete(i)}>Supprimer</Button>
        </Stack>
      )}
      <Dialog open={!!edit} onClose={() => setEdit(null)}>
        <DialogTitle>Document</DialogTitle>
        <DialogContent>
          <TextField label="Nom" value={edit?.nom || ""} onChange={e => setEdit(s => ({ ...s, nom: e.target.value }))} fullWidth sx={{ mb: 1 }} />
          <FormControl fullWidth sx={{ mb: 1 }}>
            <InputLabel>Type</InputLabel>
            <Select value={edit?.type || ""} label="Type" onChange={e => setEdit(s => ({ ...s, type: e.target.value }))}>
              {DOC_TYPES.map(t => <MenuItem value={t} key={t}>{t}</MenuItem>)}
            </Select>
          </FormControl>
          <TextField label="Date expiration" type="date" value={edit?.expire || ""} onChange={e => setEdit(s => ({ ...s, expire: e.target.value }))} fullWidth sx={{ mb: 1 }} InputLabelProps={{ shrink: true }} />
          <TextField label="URL" value={edit?.url || ""} onChange={e => setEdit(s => ({ ...s, url: e.target.value }))} fullWidth />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEdit(null)}>Annuler</Button>
          <Button onClick={handleSave}>Enregistrer</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
