import React, { useState } from "react";
import { Box, Tooltip, Badge, Typography, IconButton } from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import { useDroppable } from "@dnd-kit/core";
import { validateAffectation } from "./PlanningUtils";

/**
 * Props attendues :
 * - id : identifiant unique de la cellule (ex: "C123-2")
 * - conducteur : objet conducteur complet (ou null)
 * - vehicule   : objet véhicule (ou null)
 * - tournee    : objet tournée (ou null)
 * - date       : string au format ISO (YYYY-MM-DD)
 * - onAffectation : callback (conducteur, vehicule, tournee, date)
 * - affectation : { conducteur, vehicule, tournee } (optionnel)
 * - isEditable : booléen, indique si l’affectation manuelle est autorisée
 */
const PlanningCell = ({
  id,
  conducteur,
  vehicule,
  tournee,
  date,
  onAffectation,
  affectation,
  isEditable = true
}) => {
  const [error, setError] = useState(null);

  // Gestion du drop via @dnd-kit
  const { isOver, setNodeRef } = useDroppable({ id });

  // 🔎 Transformation du champ date en Date valide
  const dateObj = typeof date === "string" ? new Date(date) : null;

  // ✅ Vérifie si le conducteur est absent à cette date spécifique
  const isAbsent =
    !!conducteur?.absences?.some((abs) => {
      const debut = new Date(abs.dateDebut);
      const fin = new Date(abs.dateFin);
      return (
        dateObj &&
        debut <= dateObj &&
        fin >= dateObj
      );
    });

  const isDroppable = isEditable && !isAbsent;

  const handleAffectation = () => {
    if (!conducteur || !vehicule || !tournee) {
      setError("Affectation incomplète.");
      return;
    }

    const result = validateAffectation({ conducteur, vehicule, tournee, date });

    if (result.valid) {
      setError(null);
      if (onAffectation) onAffectation({ conducteur, vehicule, tournee, date });
    } else {
      setError(result.motif);
    }
  };

  const hasAffectation =
    !!affectation?.conducteur && !!affectation?.tournee && !!affectation?.vehicule;

  return (
    <Box
      ref={setNodeRef}
      sx={{
        p: 0.5,
        height: 64,
        minWidth: 120,
        border: "1px solid #ccc",
        borderRadius: 1,
        bgcolor: error
          ? "#fff5f5"
          : isAbsent
          ? "#ffecec"
          : isOver && isDroppable
          ? "#e0f7fa"
          : hasAffectation
          ? "#f4fff7"
          : "#fafafa",
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: isDroppable ? "pointer" : "not-allowed",
        opacity: isAbsent ? 0.6 : 1,
        transition: "background 0.2s"
      }}
      onClick={isDroppable ? handleAffectation : undefined}
    >
      {error ? (
        <Tooltip title={error} arrow>
          <Badge
            color="error"
            badgeContent={<WarningAmberIcon sx={{ fontSize: 20 }} />}
          >
            <Typography sx={{ color: "#c62828", fontSize: 14, fontWeight: 600 }}>
              Affectation impossible
            </Typography>
          </Badge>
        </Tooltip>
      ) : hasAffectation ? (
        <Tooltip
          title={
            <>
              <div>
                <b>Conducteur :</b> {affectation.conducteur.nom}{" "}
                {affectation.conducteur.prenom}
              </div>
              <div>
                <b>Véhicule :</b> {affectation.vehicule.immatriculation} (
                {affectation.vehicule.type})
              </div>
              <div>
                <b>Tournée :</b> {affectation.tournee.libelle}
              </div>
              <div>
                <b>Début :</b> {affectation.tournee.heureDebut}
              </div>
              <div>
                <b>Fin :</b> {affectation.tournee.heureFin}
              </div>
            </>
          }
          arrow
        >
          <Badge
            color="success"
            badgeContent={<CheckCircleIcon sx={{ fontSize: 20 }} />}
          >
            <Box>
              <Typography sx={{ fontWeight: 600, fontSize: 15 }}>
                {affectation.tournee.libelle}
              </Typography>
              <Typography sx={{ fontSize: 13, color: "#555" }}>
                {affectation.conducteur.nom} {affectation.conducteur.prenom}
              </Typography>
            </Box>
          </Badge>
        </Tooltip>
      ) : isAbsent ? (
        <Typography sx={{ fontSize: 13, color: "#c62828", fontWeight: 500 }}>
          Absent
        </Typography>
      ) : (
        <Box sx={{ textAlign: "center" }}>
          <Typography sx={{ fontSize: 13, color: "#bbb" }}>
            Aucune affectation
          </Typography>
          {isDroppable && (
            <IconButton color="primary" size="small" onClick={handleAffectation}>
              <PersonAddAlt1Icon />
            </IconButton>
          )}
        </Box>
      )}
    </Box>
  );
};

export default PlanningCell;
