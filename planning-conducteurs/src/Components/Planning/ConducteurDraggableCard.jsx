// src/Components/Planning/ConducteurDraggableCard.jsx
import React from "react";
import { useDraggable } from "@dnd-kit/core";
import {
  Paper,
  Typography,
  Box,
  IconButton,
  Tooltip
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import VisibilityIcon from "@mui/icons-material/Visibility";

/**
 * Carte draggable représentant un conducteur dans la vue Planning.
 * Utilise le système DnD Kit pour permettre le drag & drop.
 *
 * Props :
 * - conducteur : objet conducteur
 * - onVoirFiche : fonction callback pour afficher la fiche du conducteur
 */
export default function ConducteurDraggableCard({ conducteur, onVoirFiche }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `conducteur-${conducteur?.code}`,
  });

  if (!conducteur) return null;

  const style = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    transition: "transform 0.2s ease-in-out",
    opacity: isDragging ? 0.5 : 1,
    cursor: "grab",
    borderRadius: 2,
    boxShadow: isDragging ? 6 : 2,
    mb: 1,
  };

  return (
    <Paper
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      role="button"
      elevation={isDragging ? 6 : 2}
      sx={{
        ...style,
        backgroundColor: "#e3f2fd",
        borderLeft: `5px solid #2196f3`,
        px: 2,
        py: 1,
      }}
    >
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Box display="flex" alignItems="center" gap={1}>
          <PersonIcon color="primary" />
          <Box>
            <Typography variant="subtitle2" fontWeight="bold">
              {conducteur.nom} {conducteur.prenom}
            </Typography>
            {conducteur.code && (
              <Typography variant="caption" color="text.secondary">
                {conducteur.code}
              </Typography>
            )}
          </Box>
        </Box>

        <Tooltip title="Voir fiche conducteur">
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onVoirFiche?.(conducteur);
            }}
          >
            <VisibilityIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </Paper>
  );
}

