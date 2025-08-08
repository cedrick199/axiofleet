// src/Components/Planning/PlanningBoard.jsx

import React from "react";
import { Box, Typography } from "@mui/material";
import PlanningWeek from "./PlanningWeek";
import PlanningSidebar from "./PlanningSidebar";

/**
 * PlanningBoard.jsx
 * Regroupe la grille hebdomadaire (PlanningWeek)
 * et la sidebar des tournées disponibles (PlanningSidebar)
 */
export default function PlanningBoard({
  conducteurs,
  vehicules,
  tournees,
  affectations,
  jours,
  onAffectation,
  onZoomJour // ✅ nouveau callback pour cliquer sur un jour
}) {
  // 🔍 Tournées non encore affectées (ex: à droite)
  const getTourneesNonAffectees = () => {
    const affectees = Object.values(affectations || {}).flatMap(obj =>
      Object.values(obj || {}).map(a => a?.tournee?.codeTournee)
    );
    return tournees.filter(t => !affectees.includes(t.codeTournee));
  };

  return (
    <Box sx={{ display: "flex", height: "calc(100vh - 100px)" }}>
      {/* 🧭 Partie centrale : planning semaine */}
      <Box sx={{ flexGrow: 1, p: 2, overflow: "auto" }}>
        <Typography variant="h5" sx={{ mb: 2 }}>
          Planning Conducteur – Vue Semaine
        </Typography>

        <PlanningWeek
          conducteurs={conducteurs}
          vehicules={vehicules}
          tournees={tournees}
          affectations={affectations}
          jours={jours}
          onAffectation={onAffectation}
          onZoomJour={onZoomJour} // ✅ passage à PlanningWeek
        />
      </Box>

      {/* 📋 Colonne droite : tournées disponibles */}
      <PlanningSidebar tournees={getTourneesNonAffectees()} />
    </Box>
  );
}
