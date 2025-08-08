// src/Components/Tournees/PageTournees.jsx

import React, { useState } from "react";
import { Box, Typography, Button, Stack, Snackbar, Alert } from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DownloadIcon from "@mui/icons-material/Download";
import TableauTournees from "./TableauTournees";
import * as XLSX from "xlsx";
import ImportTourneesDialog from "./ImportTourneesDialog";
import useNow from "../../hooks/useNow"

/**
 * Ce composant ne fait que relayer les props métiers reçues du parent (App.js)
 */
export default function PageTournees({
  tournees,
  setTournees,
  clients,
  sites,
  parc,
  conducteurs
}) {
  const [snack, setSnack] = useState({ open: false, message: "", severity: "success" });
  const [openImport, setOpenImport] = useState(false);

  // EXPORT Excel
  const handleExport = () => {
    if (!tournees.length) {
      setSnack({ open: true, message: "Aucune tournée à exporter", severity: "info" });
      return;
    }
    const fields = [
      "codeTournee", "nomTournee", "type", "statut", "client", "contactClient", "siteDepart", "dateDebut", "jours", "heureDepart",
      "conducteurs", "typesVehiculeAutorises", "typesVehiculeInterdits", "typeMarchandise", "contraintes", "particularites", "consignes",
      "documents", "incidents", "kmPrevu", "tempsService", "rentabilite", "observations"
    ];
    const rows = tournees.map(t => {
      const r = {};
      for (const f of fields) {
        let v = t[f];
        if (Array.isArray(v)) v = v.join(", ");
        r[f] = v || "";
      }
      return r;
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Tournees");
    XLSX.writeFile(wb, "tournees.xlsx");
    setSnack({ open: true, message: "Export Excel généré", severity: "success" });
  };

  // IMPORT
  const handleImportTournees = (importedTournees) => {
    let merged = [...tournees];
    let importedCount = 0;
    for (const t of importedTournees) {
      const idx = merged.findIndex(tt => tt.codeTournee === t.codeTournee);
      if (idx !== -1) merged[idx] = t;
      else merged.push(t);
      importedCount++;
    }
    setTournees(merged);
    setSnack({ open: true, message: `${importedCount} tournée(s) importée(s)`, severity: "success" });
  };

  return (
    <Box sx={{ px: { xs: 1, md: 4 }, py: 2, maxWidth: 1600, mx: "auto" }}>
      <Stack direction="row" spacing={2} sx={{ mb: 2 }} alignItems="center">
        <Typography variant="h4" fontWeight={900} sx={{ flex: 1 }}>
          Gestion des tournées
        </Typography>
        <Button
          variant="outlined"
          startIcon={<UploadFileIcon />}
          onClick={() => setOpenImport(true)}
        >
          Importer (CSV/Excel/JSON)
        </Button>
        <Button
          variant="contained"
          color="primary"
          startIcon={<DownloadIcon />}
          onClick={handleExport}
        >
          Exporter Excel
        </Button>
      </Stack>
      <TableauTournees
        tournees={tournees}
        setTournees={setTournees}
        clients={clients}
        sites={sites}
        parc={parc}
        conducteurs={conducteurs}
      />
      <Snackbar
        open={snack.open}
        autoHideDuration={4000}
        onClose={() => setSnack({ ...snack, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={snack.severity} variant="filled">{snack.message}</Alert>
      </Snackbar>
      <ImportTourneesDialog
        open={openImport}
        onClose={() => setOpenImport(false)}
        onImport={handleImportTournees}
      />
    </Box>
  );
}
