// src/Components/Conducteurs/FicheConducteur.jsx
import React, { useState } from "react";
import {
  Box, Paper, Typography, Tabs, Tab, Table, TableBody, TableCell, TableHead, TableRow, Divider,
  Button
} from "@mui/material";
import { parseISO } from "date-fns";
import PropTypes from "prop-types";

// Helpers robustes
const safeVal = v => v ?? "";
const safeArr = a => Array.isArray(a) ? a : [];

// --- Fonctions de normalisation
function normalizePermis(permis) {
  if (!permis) return [];
  if (Array.isArray(permis)) {
    return permis
      .map(p =>
        typeof p === "object"
          ? {
              type: p.type || "",
              numero: p.numero || "",
              dateValidite: p.dateValidite || "",
              fimoFco: p.fimoFco || "",
              adr: p.adr || ""
            }
          : null
      )
      .filter(Boolean);
  }
  if (typeof permis === "object") {
    return Object.keys(permis)
      .filter(k => permis[k])
      .map(type => ({ type, numero: "", dateValidite: "", fimoFco: "", adr: "" }));
  }
  return [];
}
function normalizeCompetences(competences) {
  if (!competences) return [];
  if (Array.isArray(competences)) {
    return competences
      .map(c =>
        typeof c === "object"
          ? { type: c.type || "", niveau: c.niveau || "" }
          : null
      )
      .filter(Boolean);
  }
  if (typeof competences === "object") {
    return Object.entries(competences).map(([type, niveau]) => ({ type, niveau }));
  }
  return [];
}

// === Utils absences pour compteurs dynamiques ===
const getAbsencesByType = (absences, code, type) =>
  safeArr(absences).filter(
    a =>
      a.conducteurCode === code &&
      a.type === type
  );

const sumAbsenceDays = (absences) => safeArr(absences).reduce((total, a) => {
  const start = typeof a?.dateDebut === "string" ? parseISO(a.dateDebut) : a?.dateDebut;
  const end = typeof a?.dateFin === "string" ? parseISO(a.dateFin) : a?.dateFin;
  if (!start || !end) return total;
  return total + (Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1);
}, 0);

FicheConducteur.propTypes = {
  conducteur: PropTypes.object.isRequired,
  absences: PropTypes.array,
  onClose: PropTypes.func.isRequired,
};

const TABS = [
  { label: "COMPTEURS" },
  { label: "IDENTITÉ" },
  { label: "DOCUMENTS" },
  { label: "INCIDENTS" },
  { label: "TÉLÉMATIQUE" },
  { label: "IA" }
];

export default function FicheConducteur({ conducteur = {}, absences = [], onClose }) {
  // Tous les hooks déclarés en haut
  const [tab, setTab] = useState(0);
  const permis = normalizePermis(conducteur.permis);
  const competences = normalizeCompetences(conducteur.competencesTournees);
  const [documents] = useState(safeArr(conducteur.documents));
  const [incidents] = useState(safeArr(conducteur.incidents));

  // Compteurs robustes même si tout est null
  const cpAbs = getAbsencesByType(absences, safeVal(conducteur.code), "CP");
  const cpPris = sumAbsenceDays(cpAbs);
  const rcAbs = getAbsencesByType(absences, safeVal(conducteur.code), "RC");
  const rcPris = sumAbsenceDays(rcAbs);
  const rttAbs = getAbsencesByType(absences, safeVal(conducteur.code), "RTT");
  const rttPris = sumAbsenceDays(rttAbs);
  const atAbs = getAbsencesByType(absences, safeVal(conducteur.code), "AT");
  const atPris = sumAbsenceDays(atAbs);
  const malAbs = getAbsencesByType(absences, safeVal(conducteur.code), "MAL");
  const malPris = sumAbsenceDays(malAbs);
  const modAbs = getAbsencesByType(absences, safeVal(conducteur.code), "MOD");
  const modPris = sumAbsenceDays(modAbs);

  const cpAcquis = conducteur.cpAcquis ?? 17.5;
  const cpRestants = cpAcquis - cpPris;

  const heuresSemaine = conducteur.heuresSemaine ?? 0;
  const heuresMois = conducteur.heuresMois ?? 0;
  const heuresAn = conducteur.heuresAn ?? 0;
  const cibleSemaine = 35;
  const cibleMois = 151.67;
  const cibleAn = 1607;

  const ecartSemaine = heuresSemaine - cibleSemaine;
  const ecartMois = heuresMois - cibleMois;
  const modulationAn = heuresAn - cibleAn;

  function renderTabContent() {
    switch (tab) {
      case 0:
        return (
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              <span role="img" aria-label="horloge">⏱️</span> Compteurs réglementaires
            </Typography>
            <Table size="small">
              <TableBody>
                <TableRow>
                  <TableCell>Semaine en cours</TableCell>
                  <TableCell>{heuresSemaine.toFixed(2)} h</TableCell>
                  <TableCell>({cibleSemaine}h cible)</TableCell>
                  <TableCell>Écart</TableCell>
                  <TableCell sx={{ color: ecartSemaine < 0 ? "orangered" : "inherit" }}>
                    {ecartSemaine.toFixed(2)} h
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Mois en cours</TableCell>
                  <TableCell>{heuresMois.toFixed(2)} h</TableCell>
                  <TableCell>({cibleMois}h cible)</TableCell>
                  <TableCell>Écart</TableCell>
                  <TableCell sx={{ color: ecartMois < 0 ? "orangered" : "inherit" }}>
                    {ecartMois.toFixed(2)} h
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Année civile</TableCell>
                  <TableCell>{heuresAn.toFixed(2)} h</TableCell>
                  <TableCell>({cibleAn}h cible)</TableCell>
                  <TableCell>Modulation</TableCell>
                  <TableCell sx={{ color: modulationAn < 0 ? "orange" : "inherit" }}>
                    {modulationAn.toFixed(2)} h
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>CP acquis</TableCell>
                  <TableCell>{cpAcquis} jours</TableCell>
                  <TableCell>CP pris</TableCell>
                  <TableCell>{cpPris} jours</TableCell>
                  <TableCell>CP restants</TableCell>
                  <TableCell>{cpRestants} jours</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>RC pris</TableCell>
                  <TableCell>{rcPris} jours</TableCell>
                  <TableCell>RTT pris</TableCell>
                  <TableCell>{rttPris} jours</TableCell>
                  <TableCell>AT pris</TableCell>
                  <TableCell>{atPris} jours</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Maladie</TableCell>
                  <TableCell>{malPris} jours</TableCell>
                  <TableCell>Modulation abs.</TableCell>
                  <TableCell>{modPris} jours</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Paper>
        );
      case 1:
        return (
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6">Identité</Typography>
            <Table size="small" sx={{ mt: 1 }}>
              <TableBody>
                <TableRow><TableCell>Nom</TableCell><TableCell>{safeVal(conducteur.nom)}</TableCell></TableRow>
                <TableRow><TableCell>Prénom</TableCell><TableCell>{safeVal(conducteur.prenom)}</TableCell></TableRow>
                <TableRow><TableCell>Date de naissance</TableCell><TableCell>{safeVal(conducteur.dateNaissance) || safeVal(conducteur.date_naissance) || ""}</TableCell></TableRow>
                <TableRow><TableCell>Statut</TableCell><TableCell>{safeVal(conducteur.statut)}</TableCell></TableRow>
                <TableRow><TableCell>Contrat</TableCell><TableCell>{safeVal(conducteur.typeContrat) || safeVal(conducteur.type_contrat) || ""}</TableCell></TableRow>
                <TableRow><TableCell>Date d&aposentrée</TableCell><TableCell>{safeVal(conducteur.dateEntree) || safeVal(conducteur.date_entree) || ""}</TableCell></TableRow>
                <TableRow><TableCell>Téléphone</TableCell><TableCell>{safeVal(conducteur.tel)}</TableCell></TableRow>
                <TableRow><TableCell>Mail</TableCell><TableCell>{safeVal(conducteur.email)}</TableCell></TableRow>
                <TableRow>
                  <TableCell>Adresse</TableCell>
                  <TableCell>
                    {[safeVal(conducteur.adresse), safeVal(conducteur.cp), safeVal(conducteur.ville)]
                      .filter(Boolean).join(', ')}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>Permis & qualifications</Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Type</TableCell>
                  <TableCell>Numéro</TableCell>
                  <TableCell>Validité</TableCell>
                  <TableCell>FIMO/FCO</TableCell>
                  <TableCell>ADR</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {permis.length > 0 ? permis.map((p, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{safeVal(p.type)}</TableCell>
                    <TableCell>{safeVal(p.numero)}</TableCell>
                    <TableCell>{safeVal(p.dateValidite)}</TableCell>
                    <TableCell>{safeVal(p.fimoFco)}</TableCell>
                    <TableCell>{safeVal(p.adr)}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ fontStyle: "italic" }}>
                      Aucun permis renseigné
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>Compétences (Niveau 0 à 4)</Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Type de tournée</TableCell>
                  <TableCell>Niveau</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {competences.length > 0 ? competences.map((c, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{safeVal(c.type)}</TableCell>
                    <TableCell>{safeVal(c.niveau)}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={2} align="center" sx={{ fontStyle: "italic" }}>
                      Aucune compétence renseignée
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Paper>
        );
      case 2:
        return (
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Documents & pièces jointes
            </Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Type</TableCell>
                  <TableCell>Date validité</TableCell>
                  <TableCell>Fichier</TableCell>
                  <TableCell>Aperçu</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {documents.length > 0 ? documents.map((doc, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{safeVal(doc.type)}</TableCell>
                    <TableCell>{safeVal(doc.dateValidite)}</TableCell>
                    <TableCell>{safeVal(doc.nomFichier)}</TableCell>
                    <TableCell>
                      {doc.fileType?.startsWith("image/") ? (
                        <img src={doc.contenu} alt={doc.nomFichier} width={40} />
                      ) : doc.fileType === "application/pdf" ? (
                        <a href={doc.contenu} target="_blank" rel="noopener noreferrer">PDF</a>
                      ) : "?"}
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ fontStyle: "italic" }}>
                      Aucun document ajouté.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Paper>
        );
      case 3:
        return (
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Incidents, sinistres & erreurs
            </Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Nature/type</TableCell>
                  <TableCell>Gravité</TableCell>
                  <TableCell>Montant (€)</TableCell>
                  <TableCell>Description</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {incidents.length > 0 ? incidents.map((i, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{safeVal(i.date)}</TableCell>
                    <TableCell>{safeVal(i.type)}</TableCell>
                    <TableCell>{safeVal(i.gravite)}</TableCell>
                    <TableCell>{safeVal(i.montant)}</TableCell>
                    <TableCell>{safeVal(i.description)}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ fontStyle: "italic" }}>
                      Aucun incident enregistré.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Paper>
        );
      case 4:
        return (
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6">Télématique (Webfleet, TX Connect…)</Typography>
            <Typography sx={{ mt: 2, fontStyle: "italic" }}>
              Module à intégrer (API TX Connect, Webfleet…)
            </Typography>
          </Paper>
        );
      case 5:
        return (
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6">IA & Analytique</Typography>
            <Typography sx={{ mt: 2, fontStyle: "italic" }}>
              (À venir: analyse prédictive, scoring conducteur…)
            </Typography>
          </Paper>
        );
      default:
        return null;
    }
  }

  return (
    <Box sx={{ mt: 3, mb: 3 }}>
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Fiche conducteur — {safeVal(conducteur.nom)} {safeVal(conducteur.prenom)}
          </Typography>
          <Button onClick={onClose} variant="outlined">FERMER</Button>
        </Box>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{ borderBottom: 1, borderColor: "divider", mb: 2, mt: 2 }}
        >
          {TABS.map((t) => <Tab key={t.label} label={t.label} sx={{ fontWeight: 500, minWidth: 120 }} />)}
        </Tabs>
        <Box sx={{ mt: 2 }}>{renderTabContent()}</Box>
      </Paper>
    </Box>
  );
}
