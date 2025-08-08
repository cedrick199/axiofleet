// src/Components/Parc/TableauAtelier.jsx
import React from "react";
import useNow from "../../hooks/useNow"
import {
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, Typography
} from "@mui/material";
import dayjs from "dayjs";
import "dayjs/locale/fr";
dayjs.locale("fr");

// Fonction utilitaire pour format de date
const formatDate = (val) => (val ? dayjs(val).format("DD/MM/YYYY") : "");

export default function TableauAtelier({ operations = [] }) {
  if (!operations || operations.length === 0) {
    return (
      <Typography variant="body2" sx={{ mt: 2, fontStyle: "italic" }}>
        Aucune intervention enregistrée pour ce véhicule.
      </Typography>
    );
  }

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 1 }}>Interventions / Atelier</Typography>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Atelier</TableCell>
              <TableCell>Km</TableCell>
              <TableCell>Coût TTC</TableCell>
              <TableCell>Validation</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {operations.map((op, idx) => (
              <TableRow key={idx}>
                <TableCell>{formatDate(op.date)}</TableCell>
                <TableCell>{op.type}</TableCell>
                <TableCell>{op.description}</TableCell>
                <TableCell>{op.atelier}</TableCell>
                <TableCell>{op.km}</TableCell>
                <TableCell>{op.coutTTC || op.coutHT}</TableCell>
                <TableCell>
                  {op.validation?.atelier && (
                    <Chip label="Atelier" color="primary" size="small" sx={{ mr: 0.5 }} />
                  )}
                  {op.validation?.resp && (
                    <Chip label="Resp." color="success" size="small" />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
