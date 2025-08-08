// src/Components/Planning/PlanningSidebar.jsx
import React from "react";
import { Box, Typography, Divider } from "@mui/material";
import { useDraggable } from "@dnd-kit/core";
import TourneeDraggableCard from "./TourneeDraggableCard"; // 📦 composant carte visuelle
import useNow from "../../hooks/useNow"

/**
 * Composant principal : Affiche les tournées disponibles (non encore affectées)
 * Chaque tournée est draggable pour une affectation via drag & drop dans PlanningDay
 *
 * Props attendues :
 * - tournees : tableau d’objets tournée (codeTournee, heureDebut, heureFin, etc.)
 */
export default function PlanningSidebar({ tournees = [] }) {
  return (
    <Box
      sx={{
        width: 300,
        minWidth: 250,
        maxHeight: "calc(100vh - 100px)",
        overflowY: "auto",
        borderLeft: "2px solid #ddd",
        bgcolor: "#fafafa",
        px: 2,
        py: 1,
      }}
    >
      <Typography variant="h6" gutterBottom>
        Tournées disponibles
      </Typography>
      <Divider sx={{ mb: 1 }} />

      {tournees.length > 0 ? (
        tournees.map((tournee) => (
          <DraggableTourneeCard key={tournee?.codeTournee || `tournee-${Math.random()}`} tournee={tournee} />
        ))
      ) : (
        <Typography variant="body2" color="text.secondary">
          Aucune tournée disponible
        </Typography>
      )}
    </Box>
  );
}

/**
 * Composant interne :
 * Rend chaque tournée draggable avec DnD Kit
 */
function DraggableTourneeCard({ tournee }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `tournee-${tournee?.codeTournee || "unknown"}`,
    data: { tournee },
  });

  const style = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    opacity: isDragging ? 0.5 : 1,
    cursor: "grab",
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TourneeDraggableCard tournee={tournee} />
    </div>
  );
}
