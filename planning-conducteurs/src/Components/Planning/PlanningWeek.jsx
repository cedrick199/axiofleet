// src/Components/Planning/PlanningWeek.jsx

import React, { useState } from "react";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography
} from "@mui/material";
import { DndContext } from "@dnd-kit/core";
import { addDays, startOfWeek, format } from "date-fns";
import { fr } from "date-fns/locale";
import useNow from "../../hooks/useNow"
import PlanningCell from "./PlanningCell";
import WeekSelector from "./WeekSelector";
import { validateAffectation } from "./PlanningUtils";

// 📅 Liste des jours (pour l’en-tête horizontal du tableau)
const jours = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

const PlanningWeek = ({
  conducteurs,
  vehicules,
  tournees,
  affectations,
  onAffectation,
  onZoomJour
}) => {
  const [dateDebutSemaine, setDateDebutSemaine] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));

  /**
   * 🎯 Gère le drag & drop d'une tournée dans une cellule conducteur/jour
   */
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!active || !over) return;

    const tournee = active.data?.current?.tournee;
    if (!tournee) return;

    const dropZone = over.id;
    const [codeConducteur, idxJour] = dropZone.split("-");

    const conducteur = conducteurs.find(c => c.code === codeConducteur);
    const vehicule = vehicules.find(v => v.type === tournee.typeVehicule); // ⚠️ simplifié ici (choix du premier véhicule dispo de même type)

    const date = addDays(dateDebutSemaine, parseInt(idxJour, 10));

    const result = validateAffectation({ conducteur, vehicule, tournee, date });

    if (result.valid && onAffectation) {
      onAffectation({ conducteur, vehicule, tournee, date });
    } else {
      alert(result.motif || "Affectation invalide.");
    }
  };

  /**
   * 🔍 Clic sur un jour dans l’en-tête => ouverture PlanningDay
   */
  const handleClickJour = (date) => {
    onZoomJour?.(date);
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Planning hebdomadaire
        </Typography>

        <WeekSelector
          dateDebut={dateDebutSemaine}
          setDateDebut={setDateDebutSemaine}
        />

        <TableContainer component={Paper} elevation={2}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, bgcolor: "#f3f3f3" }}>
                  Conducteur
                </TableCell>

                {jours.map((jour, idx) => {
                  const date = addDays(dateDebutSemaine, idx);
                  return (
                    <TableCell
                      key={idx}
                      align="center"
                      sx={{
                        fontWeight: 700,
                        bgcolor: "#f3f3f3",
                        cursor: "pointer",
                        ":hover": { bgcolor: "#dbeafe" }
                      }}
                      onClick={() => handleClickJour(date)}
                    >
                      <Typography fontWeight={700}>{jour}</Typography>
                      <Typography variant="caption">
                        {format(date, "dd/MM", { locale: fr })}
                      </Typography>
                    </TableCell>
                  );
                })}
              </TableRow>
            </TableHead>

            <TableBody>
              {conducteurs.map((conducteur) => (
                <TableRow key={conducteur.code}>
                  <TableCell sx={{ fontWeight: 600 }}>
                    {conducteur.nom} {conducteur.prenom}
                  </TableCell>

                  {jours.map((_, idxJour) => {
                    const date = addDays(dateDebutSemaine, idxJour);
                    const cellId = `${conducteur.code}-${idxJour}`;
                    const affectation = affectations?.[conducteur.code]?.[idxJour] || null;

                    return (
                      <TableCell key={idxJour} sx={{ p: 0, minWidth: 120 }}>
                        <PlanningCell
                          id={cellId}
                          conducteur={conducteur}
                          vehicule={affectation?.vehicule || null}
                          tournee={affectation?.tournee || null}
                          date={date}
                          affectation={affectation}
                          onAffectation={onAffectation}
                          isEditable={true}
                        />
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </DndContext>
  );
};

export default PlanningWeek;
