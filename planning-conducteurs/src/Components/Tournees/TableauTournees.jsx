// src/Components/Tournees/TableauTournees.jsx

import React, { useState, useEffect } from "react";
import {
  Box, Typography, Button, Table, TableHead, TableRow, TableCell, TableBody,
  IconButton, Paper, Dialog, Chip, Tooltip
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import FormulaireTournee from "./FormulaireTournee";
import FicheTournee from "./FicheTournee";
import { loadTournees, saveTournees } from "../../utils/localStorageTournees";
import useNow from "../../hooks/useNow"

// Pour affichage jours : compatibilité planning
const joursSemaine = ["L", "Ma", "Me", "J", "V", "S", "D"];
const joursLabels = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

export default function TableauTournees({ tournees, setTournees, clients, sites }) {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedTournee, setSelectedTournee] = useState(null);
  const [openFiche, setOpenFiche] = useState(false);
  const [ficheTournee, setFicheTournee] = useState(null);

  // Chargement initial des tournées (optionnel si géré par le parent)
  useEffect(() => {
    if (!tournees || tournees.length === 0) {
      setTournees(loadTournees());
    }
    // eslint-disable-next-line
  }, []);

  // Sauvegarde auto sur modif
  useEffect(() => {
    saveTournees(tournees);
  }, [tournees]);

  const handleAdd = () => {
    setSelectedTournee(null);
    setOpenDialog(true);
  };

  const handleEdit = (tournee) => {
    setSelectedTournee(tournee);
    setOpenDialog(true);
  };

  // Gestion CRUD avec unicité codeTournee
  const handleSaveTournee = (tournee) => {
    setTournees(prev => {
      const idx = prev.findIndex(t => t.codeTournee === tournee.codeTournee);
      if (idx !== -1) {
        const copie = [...prev];
        copie[idx] = tournee;
        return copie;
      }
      return [...prev, tournee];
    });
    setOpenDialog(false);
  };

  const handleDelete = (codeTournee) => {
    if (window.confirm("Supprimer définitivement cette tournée ?")) {
      setTournees(prev => prev.filter(t => t.codeTournee !== codeTournee));
    }
  };

  const handleShowFiche = (tournee) => {
    setFicheTournee(tournee);
    setOpenFiche(true);
  };

  // Helper pour afficher le nom du client
  const getNomClientById = (id) =>
    clients.find((c) => String(c.id) === String(id))?.nom || id;

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
        <Typography variant="h5">Base des tournées</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleAdd}
        >
          Nouvelle tournée
        </Button>
      </Box>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Code tournée</TableCell>
            <TableCell>Nom tournée</TableCell>
            <TableCell>Type</TableCell>
            <TableCell>Client</TableCell>
            <TableCell>Jours</TableCell>
            <TableCell>Début validité</TableCell>
            <TableCell>Fin validité</TableCell>
            <TableCell align="center">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {(!tournees || tournees.length === 0) && (
            <TableRow>
              <TableCell colSpan={8} align="center">
                <Typography variant="body2" color="text.secondary">
                  Aucune tournée enregistrée
                </Typography>
              </TableCell>
            </TableRow>
          )}
          {tournees.map((t) => (
            <TableRow key={t.codeTournee}>
              <TableCell>
                <Chip label={t.codeTournee} size="small" color="primary" />
              </TableCell>
              <TableCell>
                <Button
                  color="primary"
                  variant="text"
                  sx={{ textTransform: "none", fontWeight: 600 }}
                  onClick={() => handleShowFiche(t)}
                >
                  {t.nomTournee}
                </Button>
              </TableCell>
              <TableCell>{t.type}</TableCell>
              <TableCell>
                {getNomClientById(t.client)}
              </TableCell>
              <TableCell>
                {(t.jours || []).map(j => joursLabels[joursSemaine.indexOf(j)]).join(", ")}
              </TableCell>
              <TableCell>{t.dateDebut}</TableCell>
              <TableCell>{t.dateFin}</TableCell>
              <TableCell align="center">
                <Tooltip title="Consulter fiche">
                  <IconButton onClick={() => handleShowFiche(t)} color="info">
                    <InfoOutlinedIcon />
                  </IconButton>
                </Tooltip>
                <IconButton onClick={() => handleEdit(t)} color="primary">
                  <EditIcon />
                </IconButton>
                <IconButton onClick={() => handleDelete(t.codeTournee)} color="error">
                  <DeleteIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Formulaire création/édition */}
      <FormulaireTournee
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        tournee={selectedTournee}
        onSave={handleSaveTournee}
        clients={clients}
        sites={sites}
        tournees={tournees}
      />

      {/* Fiche tournée (lecture seule) */}
      <Dialog
        open={openFiche}
        onClose={() => setOpenFiche(false)}
        maxWidth="xl"
        fullWidth
        PaperProps={{ sx: { background: "#f8fafc" } }}
      >
        {ficheTournee && (
          <FicheTournee
            tournee={ficheTournee}
            clients={clients}
            sites={sites}
            onClose={() => setOpenFiche(false)}
          />
        )}
      </Dialog>
    </Paper>
  );
}
