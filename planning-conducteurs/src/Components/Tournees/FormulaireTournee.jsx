import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  Tabs, Tab, Box, Grid, TextField, MenuItem, FormControlLabel, Checkbox, Typography,
  Table, TableHead, TableRow, TableCell, TableBody, IconButton, Tooltip
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Jours métier
const joursSemaine = ["L", "Ma", "Me", "J", "V", "S", "D"];
const joursLabels = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

// Génération code tournée premium (A01...A09, B01...)
function generateTourneeCode(tournees) {
  let lettre = "A";
  let num = 1;
  let code = "";
  const used = tournees ? tournees.map(t => t.codeTournee) : [];
  while (true) {
    code = `${lettre}${num.toString().padStart(2, "0")}`;
    if (!used.includes(code)) break;
    num++;
    if (num > 9) { lettre = String.fromCharCode(lettre.charCodeAt(0) + 1); num = 1; }
  }
  return code;
}

// Carte
function FitMap({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (!map) return;
    if (positions.length === 0) return;
    if (positions.length === 1) map.setView(positions[0], 13);
    else map.fitBounds(L.latLngBounds(positions), { padding: [70, 70] });
  }, [map, JSON.stringify(positions)]);
  return null;
}
function MapItineraire({ etapes, sites, onKmComputed }) {
  const [route, setRoute] = useState([]);
  const [loading, setLoading] = useState(false);
  const positions = etapes
    .filter(e => e.site)
    .map(e => {
      const site = sites.find(s => String(s.id) === String(e.site));
      return site ? site.coord : null;
    })
    .filter(Boolean);

  useEffect(() => {
    if (positions.length < 2) {
      setRoute([]);
      onKmComputed && onKmComputed("");
      return;
    }
    setLoading(true);
    const url = `https://router.project-osrm.org/route/v1/driving/` +
      positions.map(([lat, lon]) => `${lon},${lat}`).join(";") +
      `?overview=full&geometries=geojson`;
    fetch(url)
      .then(r => r.json())
      .then(data => {
        if (data.routes && data.routes[0] && data.routes[0].geometry) {
          setRoute(data.routes[0].geometry.coordinates.map(([lon, lat]) => [lat, lon]));
          if (onKmComputed) onKmComputed((data.routes[0].distance / 1000).toFixed(1));
        } else {
          setRoute([]);
          if (onKmComputed) onKmComputed("");
        }
      })
      .catch(() => {
        setRoute([]);
        onKmComputed && onKmComputed("");
      })
      .finally(() => setLoading(false));
  }, [JSON.stringify(positions)]);

  const markerIcon = (idx) =>
    L.divIcon({
      className: "custom-marker",
      html: `<div style="
        background: #0059b2;
        color: #fff;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        font-size: 1.1rem;
        border: 3px solid #fff;
        box-shadow: 0 2px 10px #0002;
      ">${idx + 1}</div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 34],
      popupAnchor: [0, -36]
    });

  return (
    <Box sx={{ width: "100%", position: "relative" }}>
      <MapContainer
        center={positions[0] || [43.6045, 1.444]}
        zoom={12}
        style={{ height: 540, width: "100%", minHeight: 300, borderRadius: "12px" }}
        scrollWheelZoom={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap'
        />
        <FitMap positions={positions} />
        {etapes.filter(e => e.site).map((e, idx) => {
          const site = sites.find(s => String(s.id) === String(e.site));
          if (!site) return null;
          return (
            <Marker position={site.coord} key={idx} icon={markerIcon(idx)}>
              <Popup>
                <b>Étape {idx + 1}</b><br />
                <b>Client :</b> {e.client}<br />
                <b>Site :</b> {site.nom}<br />
                <b>Adresse :</b> {site.adresse}<br />
                <b>Heure prévue :</b> {e.heure || "—"}<br />
                <b>Consigne :</b> {e.consigne || "—"}
              </Popup>
            </Marker>
          );
        })}
        {route.length > 1 && (
          <Polyline positions={route} color="#1976d2" weight={7} opacity={0.93} />
        )}
      </MapContainer>
      {loading &&
        <Box sx={{
          position: "absolute", top: 16, left: 16, bgcolor: "#fff8", p: 1.5, borderRadius: 2, zIndex: 10,
          fontWeight: 600, color: "#1976d2", boxShadow: 1
        }}>
          Calcul de l’itinéraire…
        </Box>
      }
    </Box>
  );
}

export default function FormulaireTournee({
  open,
  onClose,
  tournee,
  onSave,
  clients = [],
  sites = [],
  tournees = [],
  conducteurs = [],
  parc = []
}) {
  const defaultForm = {
    codeTournee: "",
    nomTournee: "",
    type: "",
    statut: "Active",
    client: "",
    contactClient: "",
    siteDepart: "",
    dateDebut: "",
    jours: [],
    heureDepart: "",
    conducteurs: [],
    typesVehiculeAutorises: [],
    typesVehiculeInterdits: [],
    typeMarchandise: "",
    chargementAssiste: false,
    contraintes: "",
    particularites: "",
    consignes: "",
    documents: [],
    incidents: [],
    etapes: [],
    kmPrevu: "",
    tempsService: "",
    rentabilite: "",
    observations: ""
  };

  const [form, setForm] = useState(defaultForm);
  const [etapes, setEtapes] = useState([]);
  const [docs, setDocs] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [tab, setTab] = useState(0);

  // Liste dynamique des types de véhicules présents dans le parc
  const typesVehiculeParc = Array.from(new Set(parc.map(v => v.type))).sort();

  // PATCH ANTI-BOUCLE INFINIE : callback mémorisé, ne set que si besoin
  const handleKmComputed = useCallback(
    (km) => {
      setForm(f => (f.kmPrevu !== km ? { ...f, kmPrevu: km } : f));
    },
    []
  );

  // PATCH ouverture/chargement fiche
  const lastLoadedId = useRef(null);
  useEffect(() => {
    const tourneeId = tournee ? tournee.id || tournee.codeTournee : null;
    if (!open) return;
    if (tourneeId !== lastLoadedId.current || !open) {
      if (tournee) {
        setForm(tournee);
        setEtapes(tournee.etapes || []);
        setDocs(tournee.documents || []);
        setIncidents(tournee.incidents || []);
      } else {
        setForm({ ...defaultForm, codeTournee: generateTourneeCode(tournees) });
        setEtapes([]);
        setDocs([]);
        setIncidents([]);
      }
      setTab(0);
      lastLoadedId.current = tourneeId;
    }
    // eslint-disable-next-line
  }, [open, tournee, tournees]);

  const handleTab = (event, newValue) => setTab(newValue);

  // Onglet 1 : IDENTIFICATION
  function IdentificationTab() {
    const handleChange = e => {
      const { name, value, type, checked } = e.target;
      setForm(f => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    };
    const handleJourToggle = (jour) => {
      setForm(f => ({
        ...f,
        jours: f.jours.includes(jour)
          ? f.jours.filter(j => j !== jour)
          : [...f.jours, jour]
      }));
    };
    return (
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <TextField label="Code tournée" name="codeTournee" value={form.codeTournee} disabled fullWidth />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField label="Nom tournée" name="nomTournee" value={form.nomTournee} onChange={handleChange} required fullWidth />
        </Grid>
        <Grid item xs={12} md={2}>
          <TextField select label="Type" name="type" value={form.type} onChange={handleChange} fullWidth>
            {["Distribution", "Ramasse", "Mixte", "Navette", "Débord", "Spéciale"].map(t => (
              <MenuItem key={t} value={t}>{t}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={12} md={6}>
          <Typography variant="body2" sx={{ minWidth: 120 }}>Jours :</Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {joursSemaine.map((j, i) => (
              <FormControlLabel
                key={j + i}
                control={
                  <Checkbox
                    checked={form.jours.includes(j)}
                    onChange={() => handleJourToggle(j)}
                  />
                }
                label={joursLabels[i]}
              />
            ))}
          </Box>
        </Grid>
        <Grid item xs={6} md={3}>
          <TextField label="Heure départ" name="heureDepart" type="time" value={form.heureDepart} onChange={handleChange} fullWidth />
        </Grid>
        <Grid item xs={12} md={3}>
          <TextField select label="Statut" name="statut" value={form.statut} onChange={handleChange} fullWidth>
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Suspendue">Suspendue</MenuItem>
            <MenuItem value="Archivée">Archivée</MenuItem>
          </TextField>
        </Grid>
        <Grid item xs={12} md={3}>
          <TextField label="Début validité" name="dateDebut" type="date" value={form.dateDebut} onChange={handleChange} fullWidth InputLabelProps={{ shrink: true }} />
        </Grid>
      </Grid>
    );
  }

  // Onglet 2 : CLIENTS / SITES
  function ClientsSitesTab() {
    const handleChange = e => {
      const { name, value } = e.target;
      setForm(f => ({ ...f, [name]: value }));
    };
    const handleAddEtape = () => {
      setEtapes(arr => [
        ...arr,
        { ordre: arr.length + 1, client: "", site: "", heure: "", consigne: "" }
      ]);
    };
    const handleEtapeChange = (i, key, val) => {
      setEtapes(arr => arr.map((e, idx) => idx === i ? { ...e, [key]: val } : e));
    };
    const handleRemoveEtape = (i) => {
      setEtapes(arr => arr.filter((_, idx) => idx !== i));
    };
    const handleDragEnd = (result) => {
      if (!result.destination) return;
      const items = Array.from(etapes);
      const [reordered] = items.splice(result.source.index, 1);
      items.splice(result.destination.index, 0, reordered);
      setEtapes(items.map((e, idx) => ({ ...e, ordre: idx + 1 })));
    };
    // PATCH: PAS de redéclaration ici, utiliser handleKmComputed du parent !

    return (
      <>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField select label="Client" name="client" value={form.client} onChange={handleChange} fullWidth>
              {clients && clients.map(c => (
                <MenuItem key={c.id} value={c.id}>{c.nom}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField label="Contact client" name="contactClient" value={form.contactClient} onChange={handleChange} fullWidth />
          </Grid>
          <Grid item xs={6} md={2}>
            <TextField select label="Site départ" name="siteDepart" value={form.siteDepart} onChange={handleChange} fullWidth>
              {sites && sites.map(s => (
                <MenuItem key={s.id} value={s.id}>{s.nom}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={12}>
            <Typography variant="h6" sx={{ mt: 2 }}>Étapes de la tournée</Typography>
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="etapes-table">
                {(provided) => (
                  <Table size="small" ref={provided.innerRef} {...provided.droppableProps}>
                    <TableHead>
                      <TableRow>
                        <TableCell>Ordre</TableCell>
                        <TableCell>Client</TableCell>
                        <TableCell>Site</TableCell>
                        <TableCell>Heure prévue</TableCell>
                        <TableCell>Consigne</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {etapes.map((e, i) => (
                        <Draggable key={i} draggableId={String(i)} index={i}>
                          {(provided, snapshot) => (
                            <TableRow
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{
                                ...provided.draggableProps.style,
                                background: snapshot.isDragging ? "#ecf4fa" : undefined
                              }}
                            >
                              <TableCell>{i + 1}</TableCell>
                              <TableCell>
                                <TextField
                                  select
                                  value={e.client}
                                  onChange={evt => handleEtapeChange(i, "client", evt.target.value)}
                                  size="small"
                                  fullWidth
                                >
                                  {clients && clients.map(c => (
                                    <MenuItem key={c.id} value={c.id}>{c.nom}</MenuItem>
                                  ))}
                                </TextField>
                              </TableCell>
                              <TableCell>
                                <TextField
                                  select
                                  value={e.site}
                                  onChange={evt => handleEtapeChange(i, "site", evt.target.value)}
                                  size="small"
                                  fullWidth
                                >
                                  {sites && sites.map(s => (
                                    <MenuItem key={s.id} value={s.id}>{s.nom}</MenuItem>
                                  ))}
                                </TextField>
                              </TableCell>
                              <TableCell>
                                <TextField type="time" value={e.heure} onChange={evt => handleEtapeChange(i, "heure", evt.target.value)} size="small" fullWidth />
                              </TableCell>
                              <TableCell>
                                <TextField value={e.consigne} onChange={evt => handleEtapeChange(i, "consigne", evt.target.value)} size="small" fullWidth />
                              </TableCell>
                              <TableCell align="right">
                                <IconButton size="small" onClick={() => handleRemoveEtape(i)}><DeleteIcon fontSize="small" /></IconButton>
                              </TableCell>
                            </TableRow>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          <Button size="small" startIcon={<AddIcon />} onClick={handleAddEtape}>Ajouter une étape</Button>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                )}
              </Droppable>
            </DragDropContext>
          </Grid>
        </Grid>
        <Box sx={{
          width: "100%",
          display: "flex",
          justifyContent: "center",
          mt: 4
        }}>
          <Box sx={{
            width: "100%",
            maxWidth: "1400px",
            borderRadius: 3,
            boxShadow: "0 2px 24px #0002",
            overflow: "hidden",
            bgcolor: "#fff"
          }}>
            <Typography variant="h6" sx={{ mb: 1, pl: 2, pt: 2 }}>Carte de la tournée</Typography>
            <MapItineraire etapes={etapes} sites={sites} onKmComputed={handleKmComputed} />
          </Box>
        </Box>
      </>
    );
  }

  // Onglet 3 : VEHICULES / CONDUCTEURS
  function VehiculesConducteursTab() {
    const handleMultiSelectTypeVehicule = (field, val) => {
      setForm(f => ({
        ...f,
        [field]: f[field].includes(val)
          ? f[field].filter(v => v !== val)
          : [...f[field], val]
      }));
    };
    const handleConducteurChange = (event) => {
      setForm(f => ({ ...f, conducteurs: event.target.value }));
    };
    return (
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>
            Types de véhicules <b>autorisés</b> :
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {typesVehiculeParc.map((tv) => (
              <FormControlLabel
                key={"auth_" + tv}
                control={
                  <Checkbox
                    checked={form.typesVehiculeAutorises.includes(tv)}
                    onChange={() => handleMultiSelectTypeVehicule("typesVehiculeAutorises", tv)}
                  />
                }
                label={tv}
              />
            ))}
          </Box>
        </Grid>
        <Grid item xs={12} md={6}>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>
            Types de véhicules <b>interdits</b> :
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {typesVehiculeParc.map((tv) => (
              <FormControlLabel
                key={"interdit_" + tv}
                control={
                  <Checkbox
                    checked={form.typesVehiculeInterdits.includes(tv)}
                    onChange={() => handleMultiSelectTypeVehicule("typesVehiculeInterdits", tv)}
                  />
                }
                label={tv}
              />
            ))}
          </Box>
        </Grid>
        <Grid item xs={12} md={12}>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>Conducteurs affectés :</Typography>
          <TextField
            select
            label="Affecter conducteur(s)"
            value={form.conducteurs}
            onChange={handleConducteurChange}
            fullWidth
            SelectProps={{ multiple: true }}
          >
            {conducteurs && conducteurs.map((c) => (
              <MenuItem key={c.code} value={c.code}>{c.nom} {c.prenom} ({c.code})</MenuItem>
            ))}
          </TextField>
        </Grid>
      </Grid>
    );
  }

  // Onglet 4 : CONTRAINTES / DOCUMENTS
  function ContraintesDocsTab() {
    const handleChange = e => {
      const { name, value, type, checked } = e.target;
      setForm(f => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    };
    const handleAddDoc = (e) => {
      const file = e.target.files[0];
      if (file) setDocs(arr => [...arr, { nom: file.name, date: new Date().toLocaleDateString() }]);
    };
    const handleDeleteDoc = (i) => {
      setDocs(arr => arr.filter((_, idx) => idx !== i));
    };
    return (
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <TextField label="Type de marchandise" name="typeMarchandise" value={form.typeMarchandise} onChange={handleChange} fullWidth placeholder="Ex : palettes, ADR…" />
        </Grid>
        <Grid item xs={12} md={4}>
          <TextField label="Contraintes horaires" name="contraintes" value={form.contraintes} onChange={handleChange} fullWidth />
        </Grid>
        <Grid item xs={12} md={4}>
          <TextField label="Particularités" name="particularites" value={form.particularites} onChange={handleChange} fullWidth />
        </Grid>
        <Grid item xs={12} md={3}>
          <FormControlLabel
            control={<Checkbox checked={form.chargementAssiste} onChange={handleChange} name="chargementAssiste" />}
            label="Chargement assisté"
          />
        </Grid>
        <Grid item xs={12} md={9}>
          <TextField label="Consignes spécifiques" name="consignes" value={form.consignes} onChange={handleChange} fullWidth multiline minRows={2} />
        </Grid>
        <Grid item xs={12} md={12}>
          <Typography variant="h6" sx={{ mt: 2 }}>Documents de tournée</Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Button variant="outlined" component="label" startIcon={<UploadFileIcon />}>
              Ajouter un document
              <input type="file" hidden onChange={handleAddDoc} />
            </Button>
          </Box>
          <ul>
            {docs.map((d, i) => (
              <li key={i}>
                {d.nom} ({d.date})
                <IconButton size="small" onClick={() => handleDeleteDoc(i)}><DeleteIcon fontSize="small" /></IconButton>
              </li>
            ))}
          </ul>
        </Grid>
      </Grid>
    );
  }

  // Onglet 5 : INCIDENTS & ANALYTIQUE
  function IncidentsAnalyticsTab() {
    const handleAddIncident = () => {
      setIncidents(arr => [...arr, { date: "", type: "", gravite: "", description: "" }]);
    };
    const handleIncidentChange = (i, key, val) => {
      setIncidents(arr => arr.map((e, idx) => idx === i ? { ...e, [key]: val } : e));
    };
    const handleRemoveIncident = (i) => {
      setIncidents(arr => arr.filter((_, idx) => idx !== i));
    };
    const handleAI = () => {
      alert("Fonction IA à connecter ici (optimisation, affectations, etc.)");
    };
    return (
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Typography variant="h6" sx={{ mt: 2 }}>Historique incidents</Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Gravité</TableCell>
                <TableCell>Description</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {incidents.map((e, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <TextField type="date" value={e.date} onChange={evt => handleIncidentChange(i, "date", evt.target.value)} size="small" />
                  </TableCell>
                  <TableCell>
                    <TextField value={e.type} onChange={evt => handleIncidentChange(i, "type", evt.target.value)} size="small" />
                  </TableCell>
                  <TableCell>
                    <TextField value={e.gravite} onChange={evt => handleIncidentChange(i, "gravite", evt.target.value)} size="small" />
                  </TableCell>
                  <TableCell>
                    <TextField value={e.description} onChange={evt => handleIncidentChange(i, "description", evt.target.value)} size="small" />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => handleRemoveIncident(i)}><DeleteIcon fontSize="small" /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <Button size="small" startIcon={<AddIcon />} onClick={handleAddIncident}>Ajouter incident</Button>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Grid>
        <Grid item xs={12} md={6}>
          <Typography variant="h6" sx={{ mt: 2 }}>Analytique & Intelligence</Typography>
          <Grid container spacing={1}>
            <Grid item xs={6} md={4}>
              <TextField label="Km prévisionnel" name="kmPrevu" value={form.kmPrevu} onChange={e => setForm(f => ({ ...f, kmPrevu: e.target.value }))} fullWidth />
            </Grid>
            <Grid item xs={6} md={4}>
              <TextField label="Temps de service (h)" name="tempsService" value={form.tempsService} onChange={e => setForm(f => ({ ...f, tempsService: e.target.value }))} fullWidth />
            </Grid>
            <Grid item xs={6} md={4}>
              <TextField label="Rentabilité estimée (€)" name="rentabilite" value={form.rentabilite} onChange={e => setForm(f => ({ ...f, rentabilite: e.target.value }))} fullWidth />
            </Grid>
            <Grid item xs={12} md={12}>
              <Tooltip title="Générer/optimiser par IA la tournée, l'affectation ou le planning">
                <Button variant="outlined" color="secondary" onClick={handleAI} startIcon={<InfoOutlinedIcon />}>
                  Optimiser IA
                </Button>
              </Tooltip>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    );
  }

  // ----- Soumission -----
  const handleSubmit = () => {
    if (!form.nomTournee?.trim()) {
      alert("Le nom de la tournée est obligatoire.");
      return;
    }
    if (!form.client || !form.siteDepart || !form.dateDebut) {
      alert("Tous les champs principaux sont obligatoires !");
      return;
    }
    onSave({
      ...form,
      codeTournee: form.codeTournee,
      etapes,
      documents: docs,
      incidents,
      jours: form.jours,
      kmPrevu: form.kmPrevu || "",
      id: form.codeTournee
    });
    onClose();
  };

  // ----- RENDU PRINCIPAL -----
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xl" fullWidth>
      <DialogTitle>Fiche Tournée – Gestion avancée</DialogTitle>
      <Tabs value={tab} onChange={handleTab} variant="scrollable" scrollButtons="auto">
        <Tab label="IDENTIFICATION" />
        <Tab label="CLIENTS / SITES" />
        <Tab label="VÉHICULES / CONDUCTEURS" />
        <Tab label="CONTRAINTES / DOCUMENTS" />
        <Tab label="INCIDENTS & ANALYTIQUE" />
      </Tabs>
      <DialogContent>
        <Box sx={{ mt: 2 }}>
          {tab === 0 && <IdentificationTab />}
          {tab === 1 && <ClientsSitesTab />}
          {tab === 2 && <VehiculesConducteursTab />}
          {tab === 3 && <ContraintesDocsTab />}
          {tab === 4 && <IncidentsAnalyticsTab />}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        <Button variant="contained" onClick={handleSubmit}>
          {tournee ? "Enregistrer" : "Créer"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
