// src/Components/Planning/WeekSelector.jsx

import React from "react";
import { Box, IconButton, Typography } from "@mui/material";
import { ArrowBack, ArrowForward } from "@mui/icons-material";
import { format, addWeeks, subWeeks, startOfWeek, endOfWeek } from "date-fns";
import { fr } from "date-fns/locale";
import useNow from "../../hooks/useNow"

export default function WeekSelector({ dateDebut, setDateDebut }) {
  const handlePrevious = () => setDateDebut(subWeeks(dateDebut, 1));
  const handleNext = () => setDateDebut(addWeeks(dateDebut, 1));

  const debut = startOfWeek(dateDebut, { weekStartsOn: 1 });
  const fin = endOfWeek(dateDebut, { weekStartsOn: 1 });
  const semaine = format(dateDebut, "I", { locale: fr });

  return (
    <Box display="flex" alignItems="center" mb={2}>
      <IconButton onClick={handlePrevious}><ArrowBack /></IconButton>
      <Typography variant="h6" sx={{ mx: 2 }}>
        Semaine {semaine} – du {format(debut, "dd/MM", { locale: fr })} au {format(fin, "dd/MM/yyyy", { locale: fr })}
      </Typography>
      <IconButton onClick={handleNext}><ArrowForward /></IconButton>
    </Box>
  );
}
