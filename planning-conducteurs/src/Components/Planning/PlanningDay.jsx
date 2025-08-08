import React from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Grid,
  Button,
  Tooltip,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { format } from "date-fns";
import useNow from "../../hooks/useNow"

/**
 * PlanningDay.jsx
 * Vue verticale : une ligne par tournée, ressources à droite (conducteurs et véhicules disponibles)
 */
export default function PlanningDay({
  dateIndex, // ✅ on reçoit bien une Date ici
  jours,
  conducteurs,
  vehicules,
  tournees,
  affectations,
  onAffectation,
  onRetour,
}) {
  // 🔐 Sécurisation de la date
  const dateSelectionnee =
    dateIndex instanceof Date && !isNaN(dateIndex) ? dateIndex : new Date();
  const dateStr = dateSelectionnee.toISOString().split("T")[0];

  // 🎯 Filtrage des tournées programmées ce jour
  const tourneesJour = tournees.filter((t) => {
    const jour = dateSelectionnee.getDay(); // 0 à 6
    return t.jours?.includes(jour);
  });

  // ✅ Conducteurs disponibles
  const conducteursDispo = conducteurs.filter((c) => {
    const aff = affectations[c.code]?.[dateStr];
    return !aff;
  });

  // ✅ Véhicules disponibles
  const vehiculesDispo = vehicules.filter((v) => {
    const dejaPris = Object.values(affectations).some((jours) =>
      Object.values(jours).some(
        (a) =>
          a?.vehicule?.immatriculation === v.immatriculation &&
          a?.date === dateStr
      )
    );
    return !dejaPris;
  });

  const handleAffectation = (tournee, conducteur, vehicule) => {
    onAffectation({
      conducteur,
      vehicule,
      tournee,
      date: dateSelectionnee,
    });
  };

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <IconButton onClick={onRetour}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" sx={{ ml: 2 }}>
          Affectation du {format(dateSelectionnee, "EEEE d MMMM yyyy")}
        </Typography>
      </Box>

      {tourneesJour.length === 0 ? (
        <Typography variant="body1">
          Aucune tournée prévue pour ce jour.
        </Typography>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Tournée</TableCell>
                <TableCell>Conducteurs disponibles</TableCell>
                <TableCell>Véhicules disponibles</TableCell>
                <TableCell>Action rapide</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tourneesJour.map((t) => (
                <TableRow key={t.codeTournee}>
                  <TableCell>{t.nom}</TableCell>

                  <TableCell>
                    <Grid container spacing={1}>
                      {conducteursDispo.map((c) => (
                        <Grid item key={c.code}>
                          <Tooltip title={`Permis : ${c.permis?.join(", ")}`}>
                            <Button size="small" variant="outlined">
                              {c.nom}
                            </Button>
                          </Tooltip>
                        </Grid>
                      ))}
                    </Grid>
                  </TableCell>

                  <TableCell>
                    <Grid container spacing={1}>
                      {vehiculesDispo.map((v) => (
                        <Grid item key={v.immatriculation}>
                          <Tooltip title={v.type}>
                            <Button size="small" variant="outlined">
                              {v.immatriculation}
                            </Button>
                          </Tooltip>
                        </Grid>
                      ))}
                    </Grid>
                  </TableCell>

                  <TableCell>
                    {conducteursDispo[0] && vehiculesDispo[0] && (
                      <Button
                        variant="contained"
                        onClick={() =>
                          handleAffectation(
                            t,
                            conducteursDispo[0],
                            vehiculesDispo[0]
                          )
                        }
                      >
                        Assigner 1er dispo
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
