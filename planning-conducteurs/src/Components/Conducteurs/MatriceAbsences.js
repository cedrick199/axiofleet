// src/Components/Conducteurs/MatriceAbsences.js

import React, { useState, useEffect, useRef } from "react";
import {
  Box, Typography, Table, TableHead, TableBody, TableCell, TableRow,
  Paper, Select, MenuItem, FormControl, InputLabel, TextField, Tooltip
} from "@mui/material";
import { format, addDays, startOfYear, endOfYear, getWeek, isSunday, startOfMonth, endOfMonth, isSameMonth } from "date-fns";
import fr from "date-fns/locale/fr";
import { loadAbsences, saveAbsences } from "../../utils/localStorageAbsences";
import { getJoursFeries } from "../../utils/joursFeries";
import { getVacancesScolaires } from "../../utils/vacancesScolaires";
import FormulaireAbsence from "./FormulaireAbsence";
import PropTypes from "prop-types";
const ZONES = ["A", "B", "C"];
const PERIODES = [
  { code: "AN", label: "Année entière" },
  { code: "AUTOUR", label: "Autour d’aujourd’hui" },
  { code: "MOIS", label: "Un mois" },
  { code: "PERSO", label: "Plage personnalisée" }
];

// Palette métier par type d'absence
function getCouleurAbsence(type) {
  switch (type) {
    case "CP":        return "#43a047"; // Congés payés (vert)
    case "RTT":       return "#1976d2"; // RTT (bleu foncé)
    case "RC":        return "#0097a7"; // Repos compensateur (cyan)
    case "AT":        return "#e53935"; // Accident travail (rouge)
    case "MAL":       return "#fbc02d"; // Maladie (jaune)
    case "AM":        return "#e57373"; // Maladie pro (rose pâle)
    case "MAT":       return "#ce93d8"; // Maternité (violet)
    case "PAT":       return "#81d4fa"; // Paternité (bleu clair)
    case "FORM":      return "#7986cb"; // Formation (lavande)
    case "GREVE":     return "#ff8a65"; // Grève (orange)
    case "EVF":       return "#b39ddb"; // Evénement familial (parme)
    case "DVE":       return "#bcaaa4"; // Décès (taupe)
    case "ENF":       return "#aed581"; // Enfant malade (vert clair)
    case "JOURF":     return "#ffd600"; // Férié (jaune vif)
    case "MISSION":   return "#ffb300"; // Mission (or)
    case "MOD":       return "#8e24aa"; // Modulation (violet foncé)
    case "CSS":       return "#bdbdbd"; // Sans solde (gris)
    case "AUTRE":     return "#757575"; // Autre (gris foncé)
    default:          return "#2196f3"; // Bleu Axiofleet par défaut
  }
}

function generateDates(annee, periode, mois, debut, fin) {
  let start, end;
  if (periode === "AN") {
    start = startOfYear(new Date(annee, 0, 1));
    end = endOfYear(new Date(annee, 11, 31));
  } else if (periode === "AUTOUR") {
    const today = new Date();
    start = addDays(today, -15);
    end = addDays(today, 15);
  } else if (periode === "MOIS") {
    start = startOfMonth(new Date(annee, mois - 1, 1));
    end = endOfMonth(new Date(annee, mois - 1, 1));
  } else if (periode === "PERSO" && debut && fin) {
    start = new Date(debut);
    end = new Date(fin);
  } else {
    start = startOfYear(new Date(annee, 0, 1));
    end = endOfYear(new Date(annee, 11, 31));
  }
  const arr = [];
  let d = new Date(start);
  while (d <= end) {
    arr.push(new Date(d));
    d = addDays(d, 1);
  }
  if (periode === "MOIS") {
    return arr.filter(date => isSameMonth(date, start));
  }
  return arr;
}

// Compare les dates par chaîne yyyy-MM-dd pour TOUJOURS inclure le premier et dernier jour
function getAbsence(absences, conducteurCode, date) {
  const jour = format(date, "yyyy-MM-dd");
  return absences.find(a =>
    a.conducteurCode === conducteurCode &&
    jour >= a.dateDebut &&
    jour <= a.dateFin
  );
}
MatriceAbsences.propTypes = {
  conducteurs: PropTypes.array,
  // ajoute les autres props si besoin
};
export default function MatriceAbsences({ conducteurs = [] }) {
  const [annee, setAnnee] = useState(new Date().getFullYear());
  const [zone, setZone] = useState("C");
  const [periode, setPeriode] = useState("MOIS");
  const [mois, setMois] = useState(new Date().getMonth() + 1);
  const [dateDebut, setDateDebut] = useState(format(new Date(), "yyyy-MM-dd"));
  const [dateFin, setDateFin] = useState(format(addDays(new Date(), 15), "yyyy-MM-dd"));
  const [dates, setDates] = useState([]);
  const [vacances, setVacances] = useState([]);
  const [feries, setFeries] = useState([]);
  const [absences, setAbsences] = useState([]);
  const [modalAbs, setModalAbs] = useState({ open: false, conducteur: null, date: null, absence: null, mode: "add" });
  const scrollRef = useRef(null);

  // Persistance locale (API ready)
  useEffect(() => {
    const data = loadAbsences();
    if (Array.isArray(data)) setAbsences(data);
  }, []);
  useEffect(() => {
    saveAbsences(absences);
  }, [absences]);

  // Rafraîchit jours, vacances, fériés
  useEffect(() => {
    setDates(generateDates(annee, periode, mois, dateDebut, dateFin));
    setVacances(getVacancesScolaires(annee, `Zone ${zone}`));
    setFeries(getJoursFeries(annee));
  }, [annee, zone, periode, mois, dateDebut, dateFin]);

  // Helpers
  const estFerie = (date) =>
    feries.some(f => format(date, "yyyy-MM-dd") === f.date);

  const estVacances = (date) =>
    vacances.some(v =>
      date >= new Date(v.debut) && date <= new Date(v.fin)
    );

  // Clic cellule conducteur/jour = ouvre le formulaire absence
  const handleCellClick = (conducteur, date) => {
    const found = getAbsence(absences, conducteur.code, date);
    setModalAbs({
      open: true,
      conducteur,
      date,
      absence: found
        ? { ...found }
        : {
            conducteurCode: conducteur.code,
            type: "CP",
            dateDebut: format(date, "yyyy-MM-dd"),
            dateFin: format(date, "yyyy-MM-dd"),
            motif: "",
            commentaire: ""
          },
      mode: found ? "edit" : "add"
    });
  };

  // Enregistre une absence (ajout ou édition)
  const handleSaveAbsence = (a) => {
    if (modalAbs.mode === "add") {
      const nouv = { ...a, id: "ABS-" + Date.now() };
      setAbsences((abs) => [...abs, nouv]);
    } else if (modalAbs.mode === "edit" && modalAbs.absence) {
      setAbsences(abs =>
        abs.map(x => x.id === modalAbs.absence.id ? { ...a, id: modalAbs.absence.id } : x)
      );
    }
    setModalAbs({ open: false, conducteur: null, date: null, absence: null, mode: "add" });
  };

  // Supprime une absence
  const handleDeleteAbsence = () => {
    if (modalAbs.mode === "edit" && modalAbs.absence) {
      setAbsences(abs =>
        abs.filter(x => x.id !== modalAbs.absence.id)
      );
    }
    setModalAbs({ open: false, conducteur: null, date: null, absence: null, mode: "add" });
  };

  // Affichage de la barre Semaine (fusion de colonnes)
  function renderSemaineHeader() {
    const out = [];
    let lastWeek = null, weekSpan = 0;
    dates.forEach((date, idx) => {
      const week = getWeek(date, { locale: fr, weekStartsOn: 1 });
      if (week !== lastWeek) {
        weekSpan = dates.slice(idx).findIndex((d, i) =>
          i !== 0 && getWeek(d, { locale: fr, weekStartsOn: 1 }) !== week
        );
        if (weekSpan === -1) weekSpan = dates.length - idx;
        out.push(
          <TableCell
            key={`sem-${week}-${idx}`}
            align="center"
            colSpan={weekSpan}
            sx={{
              background: "#e0f7fa",
              borderLeft: "2px solid #90caf9",
              fontWeight: "bold",
              fontSize: "1.05em",
              p: 0.5,
            }}
          >{`S${week}`}</TableCell>
        );
        lastWeek = week;
      }
    });
    return out;
  }

  // Ligne des jours (dimanche gris > vacances bleu > rien), férié = date rouge
  function renderDatesRow() {
    return dates.map((date, idx) => (
      <TableCell
        key={`date-${idx}`}
        align="center"
        sx={{
          fontWeight: estFerie(date) ? "bold" : "normal",
          color: estFerie(date)
            ? "#d32f2f"
            : isSunday(date)
            ? "#757575"
            : "inherit",
          background: isSunday(date)
            ? "#f0f0f0"
            : estVacances(date)
            ? "#e1f5fe"
            : undefined,
          minWidth: 48,
          borderLeft: date.getDay() === 1 ? "1px solid #b0bec5" : undefined,
          fontSize: "0.99em"
        }}
      >
        {format(date, "dd/MM")}
      </TableCell>
    ));
  }

  // Lignes conducteur, badge couleur par type d'absence, code centré stylé (dimanche jamais badge)
  function renderConducteurRows() {
    return conducteurs.map((c, idx) => (
      <TableRow key={c.code}>
        <TableCell
          sx={{
            position: "sticky",
            left: 0,
            zIndex: 2,
            background: "#f9f9f9",
            fontWeight: "bold",
            minWidth: 130
          }}
        >
          {c.nom} {c.prenom}
        </TableCell>
        {dates.map((date, jdx) => {
          // Jamais d'absence ni badge le dimanche !
          if (isSunday(date)) {
            return (
              <TableCell
                key={`cell-${idx}-${jdx}`}
                sx={{
                  background: "#f0f0f0",
                  minWidth: 48,
                  cursor: "not-allowed",
                  p: 0
                }}
              />
            );
          }
          const abs = getAbsence(absences, c.code, date);
          return (
            <TableCell
              key={`cell-${idx}-${jdx}`}
              onClick={() => handleCellClick(c, date)}
              sx={{
                background: abs
                  ? getCouleurAbsence(abs.type)
                  : undefined, // plus de bande bleue sur cellules conducteur !
                minWidth: 48,
                cursor: "pointer",
                "&:hover": { background: "#bbdefb" },
                border: abs ? `1.5px solid ${getCouleurAbsence(abs.type)}` : undefined,
                p: 0
              }}
            >
              {abs && (
                <Tooltip
                  title={`${abs.type} (${abs.dateDebut} → ${abs.dateFin})${abs.motif ? " : " + abs.motif : ""}`}
                  arrow
                >
                  <Box
                    sx={{
                      width: "90%",
                      minWidth: 50,
                      maxWidth: 120,
                      height: 32,
                      lineHeight: "32px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1.09em",
                      fontWeight: 700,
                      color: "#fff",
                      background: getCouleurAbsence(abs.type) + "E6",
                      borderRadius: "12px",
                      border: `1.5px solid ${getCouleurAbsence(abs.type)}`,
                      boxShadow: "none",
                      letterSpacing: 1,
                      mx: "auto",
                      my: "2px",
                      transition: "all 0.18s",
                      textShadow: "0 1px 2px #0004",
                      cursor: "pointer",
                      "&:hover": {
                        background: getCouleurAbsence(abs.type) + "FF",
                        filter: "brightness(1.04) drop-shadow(0 1px 2px #3332)"
                      },
                      userSelect: "none"
                    }}
                  >
                    {abs.type}
                  </Box>
                </Tooltip>
              )}
            </TableCell>
          );
        })}
      </TableRow>
    ));
  }

  return (
    <Box p={2}>
      <Typography variant="h6" mb={2}>Matrice des absences</Typography>

      <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
        <FormControl size="small">
          <InputLabel>Année</InputLabel>
          <Select value={annee} label="Année" onChange={e => setAnnee(Number(e.target.value))}>
            {[2024, 2025, 2026].map(y => (
              <MenuItem key={y} value={y}>{y}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small">
          <InputLabel>Zone</InputLabel>
          <Select value={zone} label="Zone" onChange={e => setZone(e.target.value)}>
            {ZONES.map(z => (
              <MenuItem key={z} value={z}>{`Zone ${z}`}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small">
          <InputLabel>Période</InputLabel>
          <Select value={periode} label="Période" onChange={e => setPeriode(e.target.value)}>
            {PERIODES.map(p => (
              <MenuItem key={p.code} value={p.code}>{p.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        {periode === "MOIS" && (
          <FormControl size="small">
            <InputLabel>Mois</InputLabel>
            <Select value={mois} label="Mois" onChange={e => setMois(Number(e.target.value))}>
              {[...Array(12)].map((_, i) => (
                <MenuItem key={i + 1} value={i + 1}>
                  {format(new Date(2024, i, 1), "MMMM", { locale: fr })}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
        {periode === "PERSO" && (
          <>
            <TextField
              type="date"
              size="small"
              value={dateDebut}
              label="Début"
              onChange={e => setDateDebut(e.target.value)}
            />
            <TextField
              type="date"
              size="small"
              value={dateFin}
              label="Fin"
              onChange={e => setDateFin(e.target.value)}
            />
          </>
        )}
      </Box>

      <Box component={Paper} sx={{ overflowX: "auto", maxHeight: "540px" }} ref={scrollRef}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ position: "sticky", left: 0, zIndex: 4, background: "#fafafa" }}>
                Semaine
              </TableCell>
              {renderSemaineHeader()}
            </TableRow>
            <TableRow>
              <TableCell sx={{ position: "sticky", left: 0, zIndex: 4, background: "#fafafa" }}>
                Conducteur
              </TableCell>
              {renderDatesRow()}
            </TableRow>
          </TableHead>
          <TableBody>
            {renderConducteurRows()}
          </TableBody>
        </Table>
      </Box>

      <FormulaireAbsence
        open={modalAbs.open}
        onClose={() => setModalAbs({ open: false, conducteur: null, date: null, absence: null, mode: "add" })}
        onSave={handleSaveAbsence}
        conducteurs={conducteurs}
        absence={modalAbs.absence}
        onDelete={handleDeleteAbsence}
        mode={modalAbs.mode}
      />
    </Box>
  );
}
