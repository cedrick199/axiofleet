// src/Components/Conducteurs/CompteursReglementairesConducteur.jsx
import React from "react";
import {
  Box, Typography, Table, TableBody, TableCell, TableRow
} from "@mui/material";
import {
  startOfWeek, endOfWeek, startOfMonth, endOfMonth, parseISO, isWithinInterval, differenceInCalendarDays
} from "date-fns";
import useNow from "../../hooks/useNow";
import PropTypes from "prop-types";

// Types d'absences à compter (non utilisé, mais prêt pour évolutions)
// const ABS_TYPES = [
//   { code: "CP", label: "Congés payés" },
//   { code: "RTT", label: "RTT" },
//   { code: "RC", label: "Repos compensateur" },
//   { code: "AT", label: "Accident travail" },
//   { code: "MAL", label: "Maladie" },
//   { code: "MOD", label: "Modulation" },
//   // Ajoute tout autre type ici
// ];

// Fonction utilitaire pour compter les jours d’absence d’un certain type
function countAbsDays(absences, conducteurCode, type) {
  return absences
    .filter(a => a.conducteurCode === conducteurCode && a.type === type)
    .reduce((tot, a) => {
      const d1 = parseISO(a.dateDebut);
      const d2 = parseISO(a.dateFin);
      return tot + (differenceInCalendarDays(d2, d1) + 1);
    }, 0);
}

// Additionne les heures travaillées sur une période
function sumHeures(planning, code, from, to) {
  return planning
    .filter(j => j.conducteurCode === code && isWithinInterval(parseISO(j.date), { start: from, end: to }))
    .reduce((tot, j) => tot + (j.heures || 0), 0);
}
CompteursReglementairesConducteur.propTypes = {
  conducteur: PropTypes.object.isRequired,
  planningJournalier: PropTypes.array,
  absences: PropTypes.array,
};
export default function CompteursReglementairesConducteur({ conducteur, planningJournalier = [], absences = [] }) {
  const now = useNow(); // <--- hook (jamais affiché)
  const debutSem = startOfWeek(now, { weekStartsOn: 1 });
  const finSem = endOfWeek(now, { weekStartsOn: 1 });
  const debutMois = startOfMonth(now);
  const finMois = endOfMonth(now);

  // Heures de travail
  const heuresSemaine = sumHeures(planningJournalier, conducteur.code, debutSem, finSem);
  const heuresMois = sumHeures(planningJournalier, conducteur.code, debutMois, finMois);
  const heuresAn = sumHeures(planningJournalier, conducteur.code, new Date(now.getFullYear(), 0, 1), new Date(now.getFullYear(), 11, 31));
  const semaineNorme = 35; // 35h
  const moisNorme = 151.67;
  const anNorme = 1607;

  // Modulation = total heures année - norme annuelle
  const modulation = heuresAn - anNorme;

  // CP acquis/pris/restants
  const moisTravailles = now.getMonth() + 1;
  const cpAcquis = moisTravailles * 2.5;
  const cpPris = countAbsDays(absences, conducteur.code, "CP");
  const cpRestants = cpAcquis - cpPris;

  // RTT, RC, AT, MODULATION...
  const rttPris = countAbsDays(absences, conducteur.code, "RTT");
  const rcPris = countAbsDays(absences, conducteur.code, "RC");
  const atPris = countAbsDays(absences, conducteur.code, "AT");
  const malPris = countAbsDays(absences, conducteur.code, "MAL");
  const modPris = countAbsDays(absences, conducteur.code, "MOD"); // Modulation déclarée comme absence

  // Prêt pour futurs calculs (non utilisés à ce stade)
  // const rttAcquis = 10; // À adapter selon entreprise/convention
  // const rcAcquis = 5;  // Idem
  // const atAcquis = 0;  // Sauf droits spéciaux
  // const malAcquis = 0; // Idem
  // const modAcquis = 0; // Idem

  return (
    <Box sx={{ my: 2, p: 2, bgcolor: "#f6f9ff", borderRadius: 2 }}>
      <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>⏱️ Compteurs réglementaires</Typography>
      <Table size="small">
        <TableBody>
          <TableRow>
            <TableCell>Semaine en cours</TableCell>
            <TableCell>{heuresSemaine.toFixed(2)} h</TableCell>
            <TableCell>({semaineNorme}h cible)</TableCell>
            <TableCell>Écart</TableCell>
            <TableCell>{(heuresSemaine - semaineNorme).toFixed(2)} h</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Mois en cours</TableCell>
            <TableCell>{heuresMois.toFixed(2)} h</TableCell>
            <TableCell>({moisNorme}h cible)</TableCell>
            <TableCell>Écart</TableCell>
            <TableCell>{(heuresMois - moisNorme).toFixed(2)} h</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Année civile</TableCell>
            <TableCell>{heuresAn.toFixed(2)} h</TableCell>
            <TableCell>({anNorme}h cible)</TableCell>
            <TableCell>Modulation</TableCell>
            <TableCell style={{ color: modulation > 0 ? "green" : modulation < 0 ? "orange" : "inherit" }}>
              {modulation.toFixed(2)} h
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell>CP acquis</TableCell>
            <TableCell>{cpAcquis} jours</TableCell>
            <TableCell></TableCell>
            <TableCell>CP pris</TableCell>
            <TableCell>{cpPris} jours</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>CP restants</TableCell>
            <TableCell>{cpRestants} jours</TableCell>
            <TableCell></TableCell>
            <TableCell>RTT pris</TableCell>
            <TableCell>{rttPris} jours</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>RC pris</TableCell>
            <TableCell>{rcPris} jours</TableCell>
            <TableCell></TableCell>
            <TableCell>AT pris</TableCell>
            <TableCell>{atPris} jours</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Maladie</TableCell>
            <TableCell>{malPris} jours</TableCell>
            <TableCell></TableCell>
            <TableCell>Modulation abs.</TableCell>
            <TableCell>{modPris} jours</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Box>
  );
}
