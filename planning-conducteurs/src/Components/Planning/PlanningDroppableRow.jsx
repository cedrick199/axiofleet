import React from "react";
import {
  TableRow,
  TableCell,
  IconButton,
  Chip,
  Box,
  Slide
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { useDroppable } from "@dnd-kit/core";
import AffectationCardConducteur from "./AffectationCardConducteur";
import AffectationCardVehicule from "./AffectationCardVehicule";

/**
 * Props :
 * - tournee : objet tournée complet
 * - affectation : { conducteur, vehicule }
 * - dateISO ou dateIndex : jour concerné
 * - onRemoveConducteur : (codeTournee, date) => void
 * - onRemoveVehicule : (codeTournee, date) => void
 */
export default function PlanningDroppableRow({
  tournee,
  affectation,
  dateISO,
  dateIndex,
  onRemoveConducteur,
  onRemoveVehicule
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: tournee?.codeTournee || tournee?.id || "tournee-unknown"
  });

  // Compatibilité ascendante : fallback si dateISO manquant
  const jour = dateISO || dateIndex;

  return (
    <TableRow
      ref={setNodeRef}
      style={{
        backgroundColor: isOver ? "#f0f4ff" : "transparent",
        transition: "background-color 0.3s ease"
      }}
    >
      <TableCell>{tournee?.codeTournee || "—"}</TableCell>
      <TableCell>{tournee?.heureDebut || "—"}</TableCell>
      <TableCell>{tournee?.heureFin || "—"}</TableCell>

      {/* 🧍‍♂️ Conducteur */}
      <TableCell>
        <Box display="flex" alignItems="center" gap={1}>
          {affectation?.conducteur ? (
            <>
              <Slide direction="right" in={!!affectation?.conducteur} mountOnEnter unmountOnExit timeout={300}>
                <AffectationCardConducteur conducteur={affectation.conducteur} />
              </Slide>
              <IconButton
                onClick={() => onRemoveConducteur && onRemoveConducteur(tournee.codeTournee, jour)}
                size="small"
                aria-label="Supprimer conducteur"
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </>
          ) : (
            <Chip label="Aucun" size="small" />
          )}
        </Box>
      </TableCell>

      {/* 🚚 Véhicule */}
      <TableCell>
        <Box display="flex" alignItems="center" gap={1}>
          {affectation?.vehicule ? (
            <>
              <Slide direction="left" in={!!affectation?.vehicule} mountOnEnter unmountOnExit timeout={300}>
                <AffectationCardVehicule vehicule={affectation.vehicule} />
              </Slide>
              <IconButton
                onClick={() => onRemoveVehicule && onRemoveVehicule(tournee.codeTournee, jour)}
                size="small"
                aria-label="Supprimer véhicule"
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </>
          ) : (
            <Chip label="Aucun" size="small" />
          )}
        </Box>
      </TableCell>
    </TableRow>
  );
}

