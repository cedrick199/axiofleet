// src/Components/Planning/VehiculeDraggableCard.jsx
import React from "react";
import { Card, Typography } from "@mui/material";
import { useDraggable } from "@dnd-kit/core";

export default function VehiculeDraggableCard({ vehicule }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `vehicule-${vehicule.immatriculation}`,
    data: {
      type: "vehicule",
      vehicule,
    },
  });

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    opacity: isDragging ? 0.5 : 1,
    marginBottom: 8,
    padding: 8,
    cursor: "grab",
    border: "1px solid #ccc",
    borderRadius: 4,
    backgroundColor: "#fff3e0",
  };

  return (
    <Card ref={setNodeRef} {...listeners} {...attributes} sx={style}>
      <Typography variant="subtitle2">{vehicule.immatriculation}</Typography>
      <Typography variant="caption" color="textSecondary">{vehicule.type}</Typography>
    </Card>
  );
}
