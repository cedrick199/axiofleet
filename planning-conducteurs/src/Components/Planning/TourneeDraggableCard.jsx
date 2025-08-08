import React from "react";
import {
  Box,
  Typography,
  Chip,
  Tooltip,
  Stack,
  Avatar,
  IconButton,
} from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import ElevatorIcon from "@mui/icons-material/Elevator";
import PersonIcon from "@mui/icons-material/Person";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import DoneIcon from "@mui/icons-material/Done";
import VisibilityIcon from "@mui/icons-material/Visibility";

/**
 * Composant visuel représentant une tournée draggable.
 * - Affiche les infos client, horaires, contraintes, véhicule associé, conducteurs compatibles.
 * - Utilisé dans la sidebar des tournées disponibles.
 *
 * Props :
 * - tournee : objet tournée complet
 * - vehicule : optionnel, si véhicule déjà affecté
 * - conducteursCompatibles : array (pour future IA ou filtrage)
 * - isDraggable : booléen (actif ou désactivé si déjà affectée)
 * - isAffectee : booléen (empêche le drag si true)
 * - dragAttributes, listeners, setNodeRef : fournis par useDraggable
 * - onVoirFiche : callback fiche tournée
 */
const TourneeDraggableCard = ({
  tournee,
  vehicule = null,
  conducteursCompatibles = [],
  isDraggable = false,
  isAffectee = false,
  dragAttributes = {},
  listeners = {},
  setNodeRef = () => {},
  onVoirFiche = null,
}) => {
  if (!tournee) return null;

  const {
    codeTournee,
    libelle = "—",
    client = "—",
    site = "—",
    heureDebut,
    heureFin,
    adr = false,
    frigo = false,
    hayon = false,
    typeVehicule = "PL",
    statut,
  } = tournee;

  const colorType = typeVehicule === "PL" ? "#1976d2" : "#2e7d32";

  const statutMap = {
    valide: {
      bg: "#d0f0c0",
      icon: <DoneIcon fontSize="small" />,
      label: "Valide",
    },
    partiel: {
      bg: "#fff3cd",
      icon: <WarningAmberIcon fontSize="small" />,
      label: "Incomplet",
    },
    bloque: {
      bg: "#f8d7da",
      icon: <WarningAmberIcon fontSize="small" />,
      label: "Bloquée",
    },
  };

  const statutSafe = statut || "valide";
  let statutBadge = statutMap[statutSafe];
  if (!statutBadge) {
    console.warn(`⚠️ Statut inconnu "${statut}" pour la tournée "${libelle}"`);
    statutBadge = statutMap["valide"];
  }

  return (
    <Tooltip
      title={
        <Box>
          <div><b>Tournée :</b> {libelle}</div>
          <div><b>Client :</b> {client}</div>
          <div><b>Site :</b> {site}</div>
          <div><b>Horaire :</b> {heureDebut} - {heureFin}</div>
          <div><b>Type véhicule :</b> {typeVehicule}</div>
          {adr && <div><b>ADR :</b> requis</div>}
          {frigo && <div><b>Frigo :</b> requis</div>}
          {hayon && <div><b>Hayon :</b> requis</div>}
          {vehicule && <div><b>Véhicule affecté :</b> {vehicule.immatriculation}</div>}
        </Box>
      }
      arrow
    >
      <Box
        ref={setNodeRef}
        {...listeners}
        {...dragAttributes}
        role="button"
        tabIndex={0}
        onClick={() => onVoirFiche?.(tournee)}
        sx={{
          bgcolor: "#fff",
          borderLeft: `6px solid ${colorType}`,
          border: "1px solid #e0e0e0",
          borderRadius: 1,
          p: 1.2,
          mb: 1.2,
          boxShadow: isAffectee ? 0 : 2,
          cursor: isDraggable && !isAffectee ? "grab" : "default",
          opacity: isAffectee ? 0.5 : 1,
          pointerEvents: isAffectee ? "none" : "auto",
          transition: "all 0.2s ease",
          "&:hover": {
            boxShadow: 4,
            bgcolor: "#f9f9f9",
          },
        }}
      >
        {/* En-tête */}
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="subtitle2" fontWeight={600}>
            {libelle}
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              avatar={<Avatar sx={{ bgcolor: "transparent" }}>{statutBadge.icon}</Avatar>}
              label={statutBadge.label}
              size="small"
              sx={{
                bgcolor: statutBadge.bg,
                fontSize: "0.75rem",
                height: 24,
              }}
            />
            {onVoirFiche && (
              <IconButton size="small" onClick={(e) => { e.stopPropagation(); onVoirFiche(tournee); }}>
                <VisibilityIcon fontSize="small" />
              </IconButton>
            )}
          </Stack>
        </Stack>

        {/* Client/Site */}
        <Typography variant="caption" color="textSecondary">
          {client} – {site}
        </Typography>

        {/* Contraintes & horaires */}
        <Stack direction="row" spacing={1} mt={0.5} flexWrap="wrap">
          <Chip
            icon={<AccessTimeIcon fontSize="small" />}
            label={heureDebut && heureFin ? `${heureDebut} → ${heureFin}` : "Horaire non défini"}
            size="small"
          />
          {adr && <Chip icon={<LocalFireDepartmentIcon />} label="ADR" size="small" color="error" />}
          {frigo && <Chip icon={<AcUnitIcon />} label="Frigo" size="small" color="info" />}
          {hayon && <Chip icon={<ElevatorIcon />} label="Hayon" size="small" color="warning" />}
        </Stack>

        {/* Véhicule affecté */}
        {vehicule && (
          <Typography
            variant="caption"
            sx={{ display: "flex", alignItems: "center", mt: 0.5 }}
          >
            <LocalShippingIcon sx={{ fontSize: 16, mr: 0.5 }} />
            {vehicule.immatriculation} ({vehicule.type})
          </Typography>
        )}

        {/* Compatibilité conducteur */}
        {conducteursCompatibles?.length > 0 && (
          <Typography
            variant="caption"
            color="success.main"
            sx={{ display: "flex", alignItems: "center", mt: 0.5 }}
          >
            <PersonIcon sx={{ fontSize: 16, mr: 0.5 }} />
            {conducteursCompatibles.length} conducteur(s) compatible(s)
          </Typography>
        )}
      </Box>
    </Tooltip>
  );
};

export default TourneeDraggableCard;
