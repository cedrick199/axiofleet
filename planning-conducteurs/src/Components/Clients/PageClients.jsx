// src/Components/Clients/PageClients.jsx
import React, { useState, useEffect } from "react";
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  Button, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Tooltip, Chip, Stack, Alert, Badge
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { loadClients, saveClients } from "../../utils/localStorageClients";
import ClientModel from "../../models/ClientModel";
import FicheClient from "./FicheClient";
import FormulaireClient from "./FormulaireClient";
import ImportClientsDialog from "./ImportClientsDialog";
import SiteDialog from "./SiteDialog";
import useNow from "../../hooks/useNow";

// TODO: Si tu relies le CA à un module rentabilité/facturation, ici c’est mocké pour l’exemple :
function getChiffreAffaires(client) {
  return client.caMoisEnCours || "-";
}
function getDerniereTournee(client) {
  return client.historique?.dernierPassage || "-";
}
function getIncidentsActifs(client) {
  return client.incidents?.filter(inc => !inc.resolu).length || 0;
}
function getSolde(client) {
  return client.soldeImpaye ?? "-";
}

export default function PageClients() {
  const [clients, setClients] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editClient, setEditClient] = useState(null);
  const [openImport, setOpenImport] = useState(false);
  const [ficheClient, setFicheClient] = useState(null);
  const [alert, setAlert] = useState(null);

  // Initialisation au premier montage uniquement
  useEffect(() => {
    setClients(loadClients());
  }, []);

  // Sauvegarde à chaque modification
  useEffect(() => {
    saveClients(clients);
  }, [clients]);

  const handleAdd = () => {
    setEditClient({ ...ClientModel, id: Math.random().toString(36).substring(2, 10), dateAjout: new Date().toISOString() });
    setOpenDialog(true);
  };
  const handleEdit = (client) => {
    setEditClient({ ...ClientModel, ...client });
    setOpenDialog(true);
  };
  const handleDelete = (id) => {
    if (window.confirm("Supprimer ce client ?")) {
      setClients(cs => cs.filter(c => c.id !== id));
      setAlert({ type: "success", msg: "Client supprimé." });
    }
  };
  const handleDialogClose = () => {
    setOpenDialog(false);
    setEditClient(null);
  };
  const handleSaveClient = (client) => {
    if (!client.nom?.trim()) return setAlert({ type: "error", msg: "Raison sociale obligatoire !" });
    if (!client.id) client.id = Math.random().toString(36).substring(2, 10);
    setClients(cs => {
      const exist = cs.findIndex(c => c.id === client.id);
      if (exist > -1) {
        const updated = [...cs];
        updated[exist] = { ...ClientModel, ...client };
        return updated;
      } else {
        return [...cs, { ...ClientModel, ...client }];
      }
    });
    setAlert({ type: "success", msg: "Client enregistré." });
    handleDialogClose();
  };

  // ————— Affichage ultra synthétique des sites (Livraisons, Dépôts, Facturation)
  function sitesSynthese(sites = []) {
    if (!sites.length) return "-";
    const nbLiv = sites.filter(s => s.typeSite === "livraison").length;
    const nbDep = sites.filter(s => s.typeSite === "dépôt").length;
    const nbFac = sites.filter(s => s.typeSite === "facturation").length;
    return `${nbLiv || 0} livraison${nbLiv > 1 ? "s" : ""}${nbDep ? `, ${nbDep} dépôt${nbDep > 1 ? "s" : ""}` : ""}${nbFac ? `, ${nbFac} facturation` : ""}`;
  }

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Typography variant="h5" sx={{ flex: 1, fontWeight: 700 }}>
          Base Clients & Sites
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd}>Nouveau client</Button>
        <Button variant="outlined" sx={{ ml: 2 }} onClick={() => setOpenImport(true)}>
          Importer (CSV/Excel/JSON)
        </Button>
      </Box>
      {alert && (
        <Alert severity={alert.type} sx={{ mb: 2 }} onClose={() => setAlert(null)}>{alert.msg}</Alert>
      )}
      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: 8 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: "#fafbfc" }}>
              <TableCell sx={{ fontWeight: 700 }}>Client</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Statut</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Contact principal</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Sites</TableCell>
              <TableCell sx={{ fontWeight: 700, minWidth: 120 }}>CA Mois (€)</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Dern. tournée</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Incidents</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Solde impayé</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {clients.map((client, idx) => (
              <TableRow key={client.id || idx} hover>
                <TableCell>
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 700, color: "#1976d2", cursor: "pointer", textDecoration: "underline",
                      "&:hover": { color: "#1565c0" }
                    }}
                    onClick={() => setFicheClient(client)}
                  >
                    {client.nom}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={client.statut || "Actif"}
                    color={client.statut === "Actif" ? "success" : client.statut === "Prospect" ? "warning" : "default"}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Stack>
                    <Typography>{client.contact || "-"}</Typography>
                    <Typography variant="caption" color="text.secondary">{client.telephone}</Typography>
                  </Stack>
                </TableCell>
                <TableCell>
                  <Typography>
                    {sitesSynthese(client.sites)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography sx={{ fontWeight: 600, color: "#3999cf" }}>
                    {getChiffreAffaires(client)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography>
                    {getDerniereTournee(client)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Badge color="error" badgeContent={getIncidentsActifs(client)} invisible={!getIncidentsActifs(client)}>
                    <span style={{ minWidth: 14, display: "inline-block" }}>{getIncidentsActifs(client) ? "" : "0"}</span>
                  </Badge>
                </TableCell>
                <TableCell>
                  <Typography sx={{ color: (getSolde(client) > 0 ? "#d32f2f" : "#388e3c"), fontWeight: 700 }}>
                    {getSolde(client) === "-" ? "-" : `${getSolde(client)} €`}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Tooltip title="Consulter fiche">
                    <IconButton onClick={() => setFicheClient(client)}>
                      <VisibilityIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Éditer">
                    <IconButton onClick={() => handleEdit(client)}>
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Supprimer">
                    <IconButton onClick={() => handleDelete(client.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {clients.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} align="center">Aucun client enregistré</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleDialogClose} maxWidth="md" fullWidth>
        <DialogTitle>{editClient?.id ? "Modifier le client" : "Créer un client"}</DialogTitle>
        <DialogContent>
          <FormulaireClient
            open={openDialog}
            client={editClient}
            onChange={setEditClient}
            onSave={handleSaveClient}
            onCancel={handleDialogClose}
          />
        </DialogContent>
      </Dialog>
      <ImportClientsDialog
        open={openImport}
        onClose={() => setOpenImport(false)}
        onImport={(imported, log) => {
          setClients([...clients, ...imported]);
          setAlert({ type: "success", msg: `Import terminé : ${imported.length} clients traités. ${log}` });
          setOpenImport(false);
        }}
      />
      {ficheClient && (
        <FicheClient
          client={ficheClient}
          open={!!ficheClient}
          onClose={() => setFicheClient(null)}
        />
      )}
    </Box>
  );
}
