import React, { useRef } from "react";
import {
  Box, Typography, Grid, Table, TableHead, TableRow, TableCell, TableBody,
  Paper, Chip, Divider, List, ListItem, ListItemText, Button
} from "@mui/material";
import PrintIcon from "@mui/icons-material/Print";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import useNow from "../../hooks/useNow"

// Jours harmonisés
const joursSemaine = ["L", "Ma", "Me", "J", "V", "S", "D"];
const joursLabels = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

const labelStatutTournee = (statut) => (
  <Chip
    label={statut}
    color={statut === "Active" ? "success" : statut === "Suspendue" ? "warning" : "default"}
    size="small"
    sx={{ fontWeight: 700 }}
  />
);

const labelCriticite = (criticite) => {
  if (!criticite) return null;
  return (
    <Chip
      label={criticite}
      color={criticite === "Haute" ? "error" : criticite === "Moyenne" ? "warning" : "default"}
      icon={criticite === "Haute" ? <WarningAmberIcon /> : null}
      size="small"
    />
  );
};

const getNomClientById = (clients, id) =>
  clients.find((c) => Number(c.id) === Number(id))?.nom || "—";

const getNomSiteById = (sites, id) =>
  sites.find((s) => Number(s.id) === Number(id))?.nom || "—";

const getAdresseSiteById = (sites, id) =>
  sites.find((s) => Number(s.id) === Number(id))?.adresse || "—";

const markerIcon = (idx) =>
  L.divIcon({
    className: "custom-marker",
    html: `<div style="background:#0059b2;color:#fff;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:1.1rem;border:3px solid #fff;box-shadow:0 2px 10px #0002;">${idx + 1}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -36],
  });

function FitMap({ positions }) {
  const map = useMap();
  React.useEffect(() => {
    if (!map || positions.length === 0) return;
    positions.length === 1
      ? map.setView(positions[0], 13)
      : map.fitBounds(L.latLngBounds(positions), { padding: [80, 80] });
  }, [map, JSON.stringify(positions)]);
  return null;
}

function MapTournee({ etapes, sites }) {
  const [route, setRoute] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  const positions = etapes
    .filter((e) => e.site)
    .map((e) => {
      const site = sites.find((s) => Number(s.id) === Number(e.site));
      return site ? site.coord : null;
    })
    .filter(Boolean);

  React.useEffect(() => {
    if (positions.length < 2) {
      setRoute([]);
      return;
    }
    setLoading(true);
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      positions.map(([lat, lon]) => `${lon},${lat}`).join(";") +
      `?overview=full&geometries=geojson`;

    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (data.routes?.[0]?.geometry) {
          setRoute(data.routes[0].geometry.coordinates.map(([lon, lat]) => [lat, lon]));
        } else {
          setRoute([]);
        }
      })
      .catch(() => setRoute([]))
      .finally(() => setLoading(false));
  }, [JSON.stringify(positions)]);

  return (
    <Box sx={{ width: "100%", my: 2, minHeight: 340, position: "relative" }}>
      <MapContainer
        center={positions[0] || [43.6, 1.44]}
        zoom={12}
        scrollWheelZoom
        style={{ height: 420, width: "100%", borderRadius: "16px" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <FitMap positions={positions} />
        {etapes.filter(e => e.site).map((e, idx) => {
          const site = sites.find(s => Number(s.id) === Number(e.site));
          if (!site) return null;
          return (
            <Marker key={idx} position={site.coord} icon={markerIcon(idx)}>
              <Popup>
                <b>Étape {idx + 1}</b><br />
                <b>Site :</b> {site.nom}<br />
                <b>Adresse :</b> {site.adresse}<br />
                <b>Heure prévue :</b> {e.heure || "—"}<br />
                <b>Consigne :</b> {e.consigne || "—"}
              </Popup>
            </Marker>
          );
        })}
        {route.length > 1 && (
          <Polyline positions={route} color="#1976d2" weight={7} opacity={0.92} />
        )}
      </MapContainer>
      {loading && (
        <Box sx={{
          position: "absolute", top: 24, left: 24, bgcolor: "#fff8", p: 1.5, borderRadius: 2,
          fontWeight: 600, color: "#1976d2", boxShadow: 1
        }}>
          Calcul de l’itinéraire…
        </Box>
      )}
    </Box>
  );
}

export default function FicheTournee({ tournee, clients, sites, onClose }) {
  const ficheRef = useRef();
  console.log("RENDER FICHE TOURNEE", {clients, sites, tournee});

  if (!tournee) return null;

  const {
    form = tournee,
    etapes = tournee.etapes || [],
    incidents = tournee.incidents || [],
    documents = tournee.documents || [],
    observations,
    conducteurs = tournee.conducteurs || [],
    jours = tournee.jours || []
  } = tournee;

  const analytic = {
    km: form.kmPrevu || "—",
    rentabilite: form.rentabilite || "—",
    tempsService: form.tempsService || "—"
  };

  const printFiche = () => window.print();

  return (
    <Box ref={ficheRef} sx={{
      p: { xs: 1, sm: 4 }, bgcolor: "#f8fafc", borderRadius: 4, boxShadow: 8, maxWidth: 1250, mx: "auto"
    }}>
      {/* HEADER */}
      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} md={8}>
          <Typography variant="h4" fontWeight={900}>FICHE TOURNÉE</Typography>
          <Typography variant="h6" color="primary">
            {form.nomTournee} <span style={{ fontWeight: 300 }}>({form.codeTournee})</span>
          </Typography>
          <Box sx={{ mt: 1, display: "flex", gap: 2 }}>
            {labelStatutTournee(form.statut)}
            <Typography>{form.dateDebut} au {form.dateFin}</Typography>
            {jours.length > 0 && (
              <Chip
                label={jours.map(j => joursLabels[joursSemaine.indexOf(j)]).join(", ")}
                size="small"
              />
            )}
          </Box>
        </Grid>
        <Grid item xs={12} md={4} textAlign={{ xs: "left", md: "right" }}>
          <Button variant="outlined" startIcon={<PrintIcon />} onClick={printFiche}>Imprimer</Button>
          {onClose && (
            <Button variant="contained" onClick={onClose} sx={{ ml: 2 }}>Fermer</Button>
          )}
        </Grid>
      </Grid>

      <Divider sx={{ my: 2 }} />

      {/* INFOS */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Typography><b>Client :</b> {getNomClientById(clients, form.client)}</Typography>
          <Typography><b>Type :</b> {form.type || "—"}</Typography>
          <Typography><b>Départ :</b> {form.heureDepart || "—"}</Typography>
          <Typography><b>Retour :</b> {form.heureRetour || "—"}</Typography>
          <Typography><b>Site départ :</b> {getNomSiteById(sites, form.siteDepart)}</Typography>
          <Typography><b>Site arrivée :</b> {getNomSiteById(sites, form.siteArrivee)}</Typography>
        </Grid>
        <Grid item xs={12} md={4}>
          <Typography><b>Contraintes :</b> {form.contraintes || "Aucune"}</Typography>
          <Typography><b>Particularités :</b> {form.particularites || "—"}</Typography>
          <Typography><b>Consignes :</b> {form.consignes || "Aucune"}</Typography>
        </Grid>
        <Grid item xs={12} md={4}>
          <Typography variant="h6">Analytique</Typography>
          <Typography><b>Km :</b> {analytic.km}</Typography>
          <Typography><b>Service :</b> {analytic.tempsService}</Typography>
          <Typography><b>Rentabilité :</b> {analytic.rentabilite} €</Typography>
        </Grid>
      </Grid>

      {/* CONDUCTEURS */}
      {conducteurs.length > 0 && (
        <>
          <Divider sx={{ my: 3 }} />
          <Typography variant="h6">Conducteurs affectés</Typography>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 1 }}>
            {conducteurs.map((c, i) =>
              <Chip key={i} label={c} color="primary" size="small" />
            )}
          </Box>
        </>
      )}

      {/* ÉTAPES */}
      <Divider sx={{ my: 3 }} />
      <Typography variant="h6">Tableau des étapes</Typography>
      <Paper sx={{ my: 2 }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: "#ecf2ff" }}>
            <TableRow>
              <TableCell>Ordre</TableCell>
              <TableCell>Client</TableCell>
              <TableCell>Site</TableCell>
              <TableCell>Adresse</TableCell>
              <TableCell>Heure</TableCell>
              <TableCell>Consigne</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {etapes.length === 0 ? (
              <TableRow><TableCell colSpan={6} align="center">Aucune étape</TableCell></TableRow>
            ) : (
              etapes.map((e, i) => (
                <TableRow key={i}>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell>{getNomClientById(clients, e.client)}</TableCell>
                  <TableCell>{getNomSiteById(sites, e.site)}</TableCell>
                  <TableCell>{getAdresseSiteById(sites, e.site)}</TableCell>
                  <TableCell>{e.heure || "—"}</TableCell>
                  <TableCell>{e.consigne || "—"}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>

      {/* MAP */}
      <Typography variant="h6">Itinéraire de la tournée</Typography>
      <MapTournee etapes={etapes} sites={sites} />

      {/* DOCUMENTS */}
      {documents.length > 0 && (
        <>
          <Divider sx={{ my: 3 }} />
          <Typography variant="h6">Documents associés</Typography>
          <List dense>
            {documents.map((doc, i) => (
              <ListItem key={i}>
                <ListItemText primary={doc.nom} secondary={`Ajouté le : ${doc.date || "?"}`} />
              </ListItem>
            ))}
          </List>
        </>
      )}

      {/* INCIDENTS */}
      {incidents.length > 0 && (
        <>
          <Divider sx={{ my: 3 }} />
          <Typography variant="h6">Incidents</Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Gravité</TableCell>
                <TableCell>Description</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {incidents.map((e, i) => (
                <TableRow key={i}>
                  <TableCell>{e.date || "—"}</TableCell>
                  <TableCell>{e.type || "—"}</TableCell>
                  <TableCell>{labelCriticite(e.gravite)}</TableCell>
                  <TableCell>{e.description || "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>
      )}

      {/* OBSERVATIONS */}
      <Divider sx={{ my: 3 }} />
      <Typography variant="h6">Observations / Notes exploitation</Typography>
      <Paper sx={{ p: 2, bgcolor: "#f5f5fa" }}>
        <Typography>{observations || "Aucune note enregistrée."}</Typography>
      </Paper>
    </Box>
  );
}

// Sécurité minimale
FicheTournee.defaultProps = {
  tournee: null,
  clients: [],
  sites: [],
  onClose: null
};
