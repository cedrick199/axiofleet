// src/Components/Atelier/TableauAtelierPro.jsx
import React, { useState } from "react";
import useNow from "../../hooks/useNow";
import {
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  IconButton, Tooltip, Button, Stack, MenuItem, Select, Typography, TextField
} from "@mui/material";
import { Add, Visibility } from "@mui/icons-material";
import FormulaireOperation from "./FormulaireOperation";
import FicheOperation from "./FicheOperation";
import dayjs from "dayjs";

export default function TableauAtelierPro({ vehicles = [], operations = [], setOperations }) {
  // Hook usenow pour la date/heure (non affichée)
  useNow();

  const [openForm, setOpenForm] = useState(false);
  const [openFiche, setOpenFiche] = useState(false);
  const [selectedOperation, setSelectedOperation] = useState(null);
  const [selectedVehicule, setSelectedVehicule] = useState(""); // codeVehicule
  const [vehSearch, setVehSearch] = useState(""); // recherche immat/code/marque

  // --- Filtrage véhicules Parc ---
  const vehiculesFiltres = vehicles.filter(v =>
    (!vehSearch ||
      (v.immatriculation && v.immatriculation.toLowerCase().includes(vehSearch.toLowerCase())) ||
      (v.codeVehicule && v.codeVehicule.toLowerCase().includes(vehSearch.toLowerCase())) ||
      (v.marque && v.marque.toLowerCase().includes(vehSearch.toLowerCase())) ||
      (v.modele && v.modele.toLowerCase().includes(vehSearch.toLowerCase()))
    )
  );

  // --- Filtrage des opérations selon véhicule sélectionné ---
  const filteredOps = selectedVehicule
    ? operations.filter(op => op.codeVehicule === selectedVehicule)
    : operations;

  const findVehicule = (codeVehicule) => vehicles.find(v => v.codeVehicule === codeVehicule);

  const handleAdd = () => setOpenForm(true);

  const handleSave = (newOp) => {
    setOperations([...(operations || []), newOp]);
    setOpenForm(false);
  };

  const handleVoir = (op) => {
    setSelectedOperation(op);
    setOpenFiche(true);
  };

  const formatDate = val => val ? dayjs(val).format("DD/MM/YYYY") : "";

  return (
    <Box>
      {/* Header filtre véhicules */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Typography fontWeight="bold">Opérations atelier</Typography>
          {/* Recherche véhicule */}
          <TextField
            size="small"
            label="Recherche véhicule"
            value={vehSearch}
            onChange={e => setVehSearch(e.target.value)}
            placeholder="Immat, code, marque…"
            sx={{ minWidth: 150 }}
          />
          {/* Liste déroulante véhicules Parc */}
          <Select
            size="small"
            value={selectedVehicule}
            onChange={e => setSelectedVehicule(e.target.value)}
            displayEmpty
            sx={{ minWidth: 220, bgcolor: "#f5f7fa" }}
          >
            <MenuItem value="">Tous véhicules</MenuItem>
            {vehiculesFiltres.map((v) => (
              <MenuItem key={v.codeVehicule} value={v.codeVehicule}>
                {v.immatriculation} ({v.codeVehicule} — {v.marque} {v.modele})
              </MenuItem>
            ))}
          </Select>
        </Stack>
        <Button startIcon={<Add />} size="small" variant="contained" onClick={handleAdd}>Ajouter</Button>
      </Box>
      {/* Tableau des opérations */}
      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Véhicule</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Voir</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredOps.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <em>Aucune opération trouvée</em>
                </TableCell>
              </TableRow>
            )}
            {filteredOps.map((op, idx) => {
              const v = findVehicule(op.codeVehicule) || {};
              return (
                <TableRow key={idx}>
                  <TableCell>{formatDate(op.date)}</TableCell>
                  <TableCell>
                    {v.immatriculation || op.immatriculation || "?"} <br />
                    <span style={{ fontSize: 11, color: "#789" }}>
                      {v.codeVehicule || op.codeVehicule || "?"} — {v.marque || ""} {v.modele || ""}
                    </span>
                  </TableCell>
                  <TableCell>{op.type || "—"}</TableCell>
                  <TableCell style={{ maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {op.description}
                  </TableCell>
                  <TableCell>
                    <Tooltip title="Voir fiche intervention">
                      <IconButton size="small" onClick={() => handleVoir(op)}><Visibility /></IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Formulaire ajout intervention */}
      <FormulaireOperation
        open={openForm}
        onClose={() => setOpenForm(false)}
        onSave={handleSave}
        vehicles={vehicles}
        vehicule={vehicles.find(v => v.codeVehicule === selectedVehicule)}
      />

      {/* Fiche lecture seule intervention */}
      <FicheOperation
        open={openFiche}
        onClose={() => setOpenFiche(false)}
        operation={selectedOperation}
      />
    </Box>
  );
}
