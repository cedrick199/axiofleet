// src/Components/SnapshotManager.jsx
import React from "react";
import { Button, Stack, Alert } from "@mui/material";

export default function SnapshotManager({
  conducteurs, setConducteurs,
  absences, setAbsences,
  vehicules, setVehicules,
  tournees, setTournees,
  affectations, setAffectations,
  operationsAtelier, setOperationsAtelier,
  clients, setClients,
  sites, setSites,
  profilEntreprise, setProfilEntreprise,
}) {
  const [info, setInfo] = React.useState("");

  const saveSnapshot = () => {
    const snapshot = {
      conducteurs, absences, vehicules, tournees,
      affectations, operationsAtelier, clients, sites, profilEntreprise
    };
    localStorage.setItem("axiofleet_snapshot", JSON.stringify(snapshot));
    setInfo("💾 Sauvegarde globale réalisée !");
    setTimeout(() => setInfo(""), 2000);
  };

  const loadSnapshot = () => {
    const snap = localStorage.getItem("axiofleet_snapshot");
    if (!snap) return setInfo("⚠️ Aucune sauvegarde trouvée.");
    try {
      const obj = JSON.parse(snap);
      setConducteurs(obj.conducteurs || []);
      setAbsences(obj.absences || []);
      setVehicules(obj.vehicules || []);
      setTournees(obj.tournees || []);
      setAffectations(obj.affectations || {});
      setOperationsAtelier(obj.operationsAtelier || []);
      setClients(obj.clients || []);
      setSites(obj.sites || []);
      setProfilEntreprise(obj.profilEntreprise || {});
      setInfo("✅ Snapshot restauré !");
      setTimeout(() => setInfo(""), 2000);
    } catch (e) {
      setInfo("❌ Erreur lors du chargement du snapshot.");
    }
  };

  return (
    <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
      <Button variant="contained" color="primary" onClick={saveSnapshot}>Sauvegarder TMS</Button>
      <Button variant="outlined" color="secondary" onClick={loadSnapshot}>Restaurer TMS</Button>
      {info && <Alert severity={info.startsWith("✅") ? "success" : info.startsWith("⚠️") ? "warning" : "info"}>{info}</Alert>}
    </Stack>
  );
}
