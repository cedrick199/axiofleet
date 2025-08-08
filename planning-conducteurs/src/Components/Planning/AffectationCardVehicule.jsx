// src/Components/Planning/AffectationCardVehicule.jsx
import React from "react";
import { Card, Typography, IconButton, Tooltip } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

export default function AffectationCardVehicule({ vehicule, onDelete }) {
  return (
    <Card
      sx={{
        padding: 1,
        backgroundColor: "#ffe0b2",
        border: "1px solid #ffb74d",
        display: "flex",
        alignItems: "center",
        gap: 1,
        minWidth: 150,
      }}
    >
      <Typography variant="body2" sx={{ flex: 1 }}>
        🚚 {vehicule.immatriculation}
      </Typography>
      <Tooltip title="Retirer véhicule">
        <IconButton size="small" onClick={onDelete}>
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Card>
  );
}
