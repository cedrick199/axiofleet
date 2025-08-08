// src/App.js
import React, { useState, useEffect } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import PremiumNavBar from "./Components/PremiumNavBar";
import PageConducteurs from "./Components/Conducteurs/PageConducteurs";
import MatriceAbsences from "./Components/Conducteurs/MatriceAbsences";
import PageTournees from "./Components/Tournees/PageTournees";
import TableauParc from "./Components/Parc/TableauParc";
import TableauAtelierPro from "./Components/Atelier/TableauAtelierPro";
import PlanningBoard from "./Components/Planning/PlanningBoard";
import PlanningDay from "./Components/Planning/PlanningDay";
import PageAccueilAxiofleet from "./Components/Home/PageAccueilAxiofleet";
import PageClients from "./Components/Clients/PageClients";
import PageOnboarding from "./Components/Onboarding/PageOnboarding";
import PageAuth from "./Components/Auth/PageAuth";
import ResetPassword from "./Components/Auth/ResetPassword";

// CRUD Véhicules Supabase + fallback
import {
  loadVehicules,
  insertVehiculeSupabase,
  updateVehiculeSupabase,
  deleteVehiculeSupabase,
} from "./utils/vehiculesSupabase";
import { mapVehiculeFromSupabase } from "./utils/mapVehiculeFromSupabase";
import { loadOperations, saveOperations } from "./utils/localStorageOperations";

// CRUD Conducteurs Supabase + fallback
import {
  loadConducteurs as loadConducteursSupabase,
  insertConducteur as insertConducteurSupabase,
  updateConducteur as updateConducteurSupabase,
  deleteConducteur as deleteConducteurSupabase,
  mapConducteurFromSupabase
} from "./utils/conducteursSupabase";

import { Button, Box, Snackbar, Alert, Paper } from "@mui/material";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { supabase } from "./utils/supabaseClient";

// --- CLÉS STOCKAGE & CONSTANTES ---
const STORAGE_KEY_COND = "conducteursDubzyTMS";
const STORAGE_KEY_ABS = "absencesDubzyTMS";
const STORAGE_KEY_PARC = "parcDubzyTMS";
const STORAGE_KEY_TOUR = "tourneesDubzyTMS";
const STORAGE_KEY_PLANNING = "planningDubzyTMS";
const STORAGE_KEY_CLIENTS = "clientsDubzyTMS";
const STORAGE_KEY_SITES = "sitesDubzyTMS";
const STORAGE_KEY_PROFIL = "profilEntrepriseAxiofleet";
const ORGANISATION_ID = "2e29129e-d388-4771-91d3-cb79b3041c0a";
const joursSemaine = [
  "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"
];
const getDateFromIndex = (index) => {
  if (typeof index !== "number" || isNaN(index) || index < 0 || index > 6) {
    return new Date();
  }
  const baseDate = new Date(2025, 6, 21);
  const date = new Date(baseDate);
  date.setDate(baseDate.getDate() + index);
  return date;
};
const formatDateISO = (date) => date.toISOString().split("T")[0];
const generateEmptyPlanning = (conducteurs, jours) => {
  const planning = {};
  conducteurs.forEach(c => {
    const codeConducteur = c.code_conducteur || c.code;
    planning[codeConducteur] = {};
    jours.forEach((_, idx) => {
      const dateStr = formatDateISO(getDateFromIndex(idx));
      planning[codeConducteur][dateStr] = null;
    });
  });
  return planning;
};

function useSupabaseResetRedirect() {
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes("type=recovery")) {
      const params = new URLSearchParams(hash.replace("#", "?"));
      const access_token = params.get("access_token");
      if (access_token) {
        navigate(`/reset-password?access_token=${access_token}`, { replace: true });
      } else {
        navigate("/reset-password", { replace: true });
      }
    }
  }, [navigate, location]);
}

export default function App() {
  // 1️⃣ TOUS LES HOOKS EN DÉBUT DE COMPOSANT
  const [session, setSession] = useState(null);
  const [conducteurs, setConducteurs] = useState([]);
  const [absences, setAbsences] = useState([]);
  const [vehicules, setVehicules] = useState([]);
  const [tournees, setTournees] = useState([]);
  const [affectations, setAffectations] = useState({});
  const [operationsAtelier, setOperationsAtelier] = useState(() => loadOperations());
  const [page, setPage] = useState("home");
  const [sousPage, setSousPage] = useState("base");
  const [jourSelectionne, setJourSelectionne] = useState(null);
  const [clients, setClients] = useState([]);
  const [sites, setSites] = useState([]);
  const [alertes] = useState([]);
  const [profilEntreprise, setProfilEntreprise] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PROFIL);
    return saved ? JSON.parse(saved) : {};
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [loadingParc, setLoadingParc] = useState(true);

  // PATCH REDIRECT RESET PASSWORD SUPABASE (gère tous les cas !)
  useSupabaseResetRedirect();

  // --- Gestion de la session Supabase ---
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setSession(session));
    return () => listener.subscription.unsubscribe();
  }, []);

  // --- CRUD Véhicules (Supabase + fallback) ---
  const handleSaveVehicule = async (vehicule) => {
    try {
      if (!vehicule.id && !vehicule.codeVehicule) {
        await insertVehiculeSupabase(vehicule, ORGANISATION_ID);
      } else {
        await updateVehiculeSupabase(vehicule, ORGANISATION_ID);
      }
      const updated = await loadVehicules(ORGANISATION_ID);
      setVehicules(updated.map(mapVehiculeFromSupabase));
      setSnackbar({ open: true, message: "Véhicule enregistré (cloud)", severity: "success" });
    } catch (err) {
      setSnackbar({ open: true, message: "Erreur cloud : " + err.message, severity: "error" });
    }
  };

  const handleDeleteVehicule = async (vehicule) => {
    try {
      await deleteVehiculeSupabase(vehicule.immatriculation, ORGANISATION_ID);
      const updated = await loadVehicules(ORGANISATION_ID);
      setVehicules(updated.map(mapVehiculeFromSupabase));
      setSnackbar({ open: true, message: "Véhicule supprimé", severity: "success" });
    } catch (err) {
      setSnackbar({ open: true, message: "Erreur suppression : " + err.message, severity: "error" });
    }
  };

  // --- Chargement véhicules depuis Supabase/Local ---
  useEffect(() => {
    async function fetchParc() {
      setLoadingParc(true);
      try {
        const data = await loadVehicules(ORGANISATION_ID);
        setVehicules(data.map(mapVehiculeFromSupabase));
      } catch (err) {
        const saved = localStorage.getItem(STORAGE_KEY_PARC);
        if (saved) setVehicules(JSON.parse(saved));
        setSnackbar({ open: true, message: "Erreur Supabase, mode local activé : " + err.message, severity: "warning" });
      } finally {
        setLoadingParc(false);
      }
    }
    fetchParc();
  }, []);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_PARC, JSON.stringify(vehicules)); }, [vehicules]);

  // --- CRUD Conducteurs (Supabase + fallback) ---
  useEffect(() => {
    async function fetchConducteurs() {
      try {
        const data = await loadConducteursSupabase(ORGANISATION_ID);
        setConducteurs(data.map(mapConducteurFromSupabase));
      } catch (err) {
        const saved = localStorage.getItem(STORAGE_KEY_COND);
        if (saved) setConducteurs(JSON.parse(saved));
        setSnackbar({ open: true, message: "Erreur Supabase, mode local activé : " + err.message, severity: "warning" });
      }
    }
    fetchConducteurs();
  }, []);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_COND, JSON.stringify(conducteurs)); }, [conducteurs]);

  // CRUD Sauvegarde/MAJ Conducteurs
  const handleSaveConducteur = async (conducteur) => {
    try {
      if (!conducteur.id && !conducteur.code_conducteur && !conducteur.code) {
        await insertConducteurSupabase(conducteur, ORGANISATION_ID);
      } else {
        await updateConducteurSupabase(conducteur, ORGANISATION_ID);
      }
      const updated = await loadConducteursSupabase(ORGANISATION_ID);
      setConducteurs(updated.map(mapConducteurFromSupabase));
      setSnackbar({ open: true, message: "Conducteur enregistré (cloud)", severity: "success" });
    } catch (err) {
      setSnackbar({ open: true, message: "Erreur cloud : " + err.message, severity: "error" });
    }
  };

  const handleDeleteConducteur = async (conducteur) => {
    try {
      await deleteConducteurSupabase(conducteur.code_conducteur || conducteur.code, ORGANISATION_ID);
      const updated = await loadConducteursSupabase(ORGANISATION_ID);
      setConducteurs(updated.map(mapConducteurFromSupabase));
      setSnackbar({ open: true, message: "Conducteur supprimé", severity: "success" });
    } catch (err) {
      setSnackbar({ open: true, message: "Erreur suppression : " + err.message, severity: "error" });
    }
  };

  // --- LocalStorage charges/init ---
  useEffect(() => {
    const savedAbs = localStorage.getItem(STORAGE_KEY_ABS);
    if (savedAbs) setAbsences(JSON.parse(savedAbs));
    const savedTour = localStorage.getItem(STORAGE_KEY_TOUR);
    if (savedTour) setTournees(JSON.parse(savedTour));
    const savedPlanning = localStorage.getItem(STORAGE_KEY_PLANNING);
    if (savedPlanning) setAffectations(JSON.parse(savedPlanning));
    const savedClients = localStorage.getItem(STORAGE_KEY_CLIENTS);
    if (savedClients) setClients(JSON.parse(savedClients));
    const savedSites = localStorage.getItem(STORAGE_KEY_SITES);
    if (savedSites) setSites(JSON.parse(savedSites));
  }, []);
  useEffect(() => {
    if (conducteurs.length > 0 && Object.keys(affectations).length === 0) {
      setAffectations(generateEmptyPlanning(conducteurs, joursSemaine));
    }
  }, [conducteurs]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_ABS, JSON.stringify(absences)); }, [absences]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_TOUR, JSON.stringify(tournees)); }, [tournees]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_PLANNING, JSON.stringify(affectations)); }, [affectations]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_CLIENTS, JSON.stringify(clients)); }, [clients]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_SITES, JSON.stringify(sites)); }, [sites]);
  useEffect(() => { saveOperations(operationsAtelier); }, [operationsAtelier]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_PROFIL, JSON.stringify(profilEntreprise)); }, [profilEntreprise]);

  // --- Export/Import snapshot ---
  const handleExportSnapshot = () => {
    const snapshot = {
      profilEntreprise, conducteurs, absences, vehicules, tournees, affectations, operationsAtelier, clients, sites
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `axiofleet-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSnackbar({ open: true, message: "Export du snapshot réussi !", severity: "success" });
  };
  const handleImportSnapshot = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = evt => {
      try {
        const data = JSON.parse(evt.target.result);
        if (typeof data !== "object") throw new Error("Format invalide !");
        setProfilEntreprise(data.profilEntreprise || {});
        setConducteurs(data.conducteurs || []);
        setAbsences(data.absences || []);
        setVehicules(data.vehicules || []);
        setTournees(data.tournees || []);
        setAffectations(data.affectations || {});
        setOperationsAtelier(data.operationsAtelier || []);
        setClients(data.clients || []);
        setSites(data.sites || []);
        setSnackbar({ open: true, message: "Import snapshot réussi !", severity: "success" });
      } catch (err) {
        setSnackbar({ open: true, message: "Erreur import snapshot : " + err.message, severity: "error" });
      }
    };
    reader.readAsText(file);
  };

  // --- Affectations / planning ---
  const handleAffectation = ({ conducteur, vehicule, tournee, date }) => {
    const cleDate = formatDateISO(date);
    const codeConducteur = conducteur.code_conducteur || conducteur.code;
    setAffectations(prev => ({
      ...prev,
      [codeConducteur]: {
        ...prev[codeConducteur],
        [cleDate]: { conducteur, vehicule, tournee },
      },
    }));
  };
  const handleZoomJour = (index) => {
    const date = getDateFromIndex(index);
    setJourSelectionne(date);
  };

  // === ROUTING PRINCIPAL ===
  return (
    <Routes>
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="*"
        element={
          !session ? (
            <PageAuth onLogin={() => window.location.reload()} />
          ) : (
            <div>
              {/* --- SNAPSHOT MANAGER --- */}
              <Box sx={{
                position: "fixed", left: "50%", bottom: 32, transform: "translateX(-50%)", zIndex: 2002,
                display: "flex", flexDirection: "row", gap: 2, pointerEvents: "none",
              }}>
                <Paper elevation={5} sx={{
                  display: "flex", flexDirection: "row", gap: 1, borderRadius: 3,
                  bgcolor: "rgba(16,24,35,0.98)", p: 1, boxShadow: "0 4px 24px #000b", pointerEvents: "auto"
                }}>
                  <Button
                    variant="contained" size="small" color="secondary" startIcon={<CloudDownloadIcon />}
                    sx={{
                      bgcolor: "#121C2E", color: "#21e6c1", borderRadius: 2, fontWeight: 600, letterSpacing: "0.04em",
                      px: 2, py: 0.6, minWidth: 90, boxShadow: 4, "&:hover": { bgcolor: "#17407B", color: "#fff" }
                    }}
                    onClick={handleExportSnapshot}
                  >Snapshot</Button>
                  <input
                    accept="application/json" id="import-snapshot" type="file" style={{ display: "none" }}
                    onChange={handleImportSnapshot}
                  />
                  <label htmlFor="import-snapshot">
                    <Button
                      component="span" variant="outlined" size="small" color="secondary" startIcon={<CloudUploadIcon />}
                      sx={{
                        bgcolor: "#02131d", color: "#32b0e0", borderRadius: 2, fontWeight: 600, letterSpacing: "0.04em",
                        px: 2, py: 0.6, minWidth: 90, boxShadow: 2, border: "1px solid #3be6cf",
                        "&:hover": { bgcolor: "#183D45", color: "#fff" }
                      }}
                    >Import</Button>
                  </label>
                </Paper>
              </Box>
              {/* --- ALERTES --- */}
              <Snackbar
                open={snackbar.open}
                autoHideDuration={2500}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: "top", horizontal: "center" }}
              >
                <Alert severity={snackbar.severity} sx={{ width: '100%' }}>
                  {snackbar.message}
                </Alert>
              </Snackbar>
              {/* --- NAVBAR --- */}
              <PremiumNavBar
                page={page}
                setPage={setPage}
                sousPage={sousPage}
                setSousPage={setSousPage}
              />
              {/* --- PAGES --- */}
              <main>
                {page === "home" && (
                  <PageAccueilAxiofleet
                    conducteurs={conducteurs}
                    vehicules={vehicules}
                    tournees={tournees}
                    absences={absences}
                    alertes={alertes}
                  />
                )}
                {page === "onboarding" && (
                  <PageOnboarding
                    profilEntreprise={profilEntreprise}
                    setProfilEntreprise={setProfilEntreprise}
                    onFinish={() => setPage("home")}
                  />
                )}
                {page === "conducteurs" && sousPage === "base" && (
                  <PageConducteurs
                    conducteurs={conducteurs}
                    setConducteurs={setConducteurs}
                    absences={absences}
                    setAbsences={setAbsences}
                    tournees={tournees}
                    setTournees={setTournees}
                    setSousPage={setSousPage}
                    onSaveConducteur={handleSaveConducteur}
                    onDeleteConducteur={handleDeleteConducteur}
                    organisation_id={ORGANISATION_ID}
                  />
                )}
                {page === "conducteurs" && sousPage === "absences" && (
                  <div style={{ padding: 16 }}>
                    <MatriceAbsences
                      conducteurs={conducteurs}
                      absences={absences}
                      setAbsences={setAbsences}
                      startDate={new Date(2025, 6, 1)}
                      endDate={new Date(2025, 6, 31)}
                    />
                  </div>
                )}
                {page === "exploitation" && sousPage === "planning" && jourSelectionne === null && (
                  <div style={{ padding: 0 }}>
                    <PlanningBoard
                      conducteurs={conducteurs}
                      vehicules={vehicules}
                      tournees={tournees}
                      affectations={affectations}
                      jours={joursSemaine}
                      onAffectation={handleAffectation}
                      onZoomJour={handleZoomJour}
                    />
                  </div>
                )}
                {page === "exploitation" && sousPage === "planning" && jourSelectionne !== null && (
                  <PlanningDay
                    dateSelectionnee={jourSelectionne}
                    jours={joursSemaine}
                    conducteurs={conducteurs}
                    vehicules={vehicules}
                    tournees={tournees}
                    affectations={affectations}
                    onAffectation={handleAffectation}
                    onRetour={() => setJourSelectionne(null)}
                  />
                )}
                {page === "exploitation" && sousPage === "tournees" && (
                  <PageTournees
                    tournees={tournees}
                    setTournees={setTournees}
                    clients={clients}
                    sites={sites}
                    setSites={setSites}
                    parc={vehicules}
                    conducteurs={conducteurs}
                  />
                )}
                {page === "exploitation" && sousPage === "conducteurs" && (
                  <PageConducteurs
                    conducteurs={conducteurs}
                    setConducteurs={setConducteurs}
                    absences={absences}
                    setAbsences={setAbsences}
                    tournees={tournees}
                    setTournees={setTournees}
                    setSousPage={setSousPage}
                    onSaveConducteur={handleSaveConducteur}
                    onDeleteConducteur={handleDeleteConducteur}
                    organisation_id={ORGANISATION_ID}
                  />
                )}
                {page === "parc" && sousPage === "vehicules" && (
                  <div style={{ padding: 32 }}>
                    <TableauParc
                      vehicules={vehicules}
                      setVehicules={setVehicules}
                      operationsAtelier={operationsAtelier}
                      loadingParc={loadingParc}
                      onSaveVehicule={handleSaveVehicule}
                      onDeleteVehicule={handleDeleteVehicule}
                      organisation_id={ORGANISATION_ID}
                    />
                  </div>
                )}
                {page === "atelier" && (
                  <div style={{ padding: 32 }}>
                    <TableauAtelierPro
                      vehicles={vehicules}
                      operations={operationsAtelier}
                      setOperations={setOperationsAtelier}
                    />
                  </div>
                )}
                {page === "clients" && (
                  <div style={{ padding: 32 }}>
                    <PageClients
                      clients={clients}
                      setClients={setClients}
                      sites={sites}
                      setSites={setSites}
                    />
                  </div>
                )}
                {page === "rentabilite" && (
                  <div style={{ padding: 32 }}>
                    <h2>Module Rentabilité</h2>
                    <p>(Module à développer prochainement)</p>
                  </div>
                )}
              </main>
            </div>
          )
        }
      />
    </Routes>
  );
}
