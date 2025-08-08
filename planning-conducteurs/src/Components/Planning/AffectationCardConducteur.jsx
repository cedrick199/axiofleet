// src/Components/Planning/AffectationCardConducteur.jsx
import React from "react";
import { Card, Typography, IconButton, Tooltip } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

export default function AffectationCardConducteur({ conducteur, onDelete }) {
  return (
    <Card
      sx={{
        padding: 1,
        marginRight: 1,
        backgroundColor: "#c8e6c9",
        border: "1px solid #81c784",
        display: "flex",
        alignItems: "center",
        gap: 1,
        minWidth: 180,
      }}
    >
      <Typography variant="body2" sx={{ flex: 1 }}>
        👨‍✈️ {conducteur.nom} {conducteur.prenom}
      </Typography>
      <Tooltip title="Retirer conducteur">
        <IconButton size="small" onClick={onDelete}>
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Card>
  );
}
