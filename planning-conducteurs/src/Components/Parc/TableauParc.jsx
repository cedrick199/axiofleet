import React, { useState, useEffect } from "react";
import {
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  IconButton, Tooltip, Button, TextField, Select, MenuItem, Chip, Badge, Typography, Dialog, DialogTitle, DialogContent, DialogActions
} from "@mui/material";
import { Add, Edit, Delete, Warning, Visibility, PictureAsPdf, FileUpload } from "@mui/icons-material";
import VehiculeModel from "../../models/VehiculeModel";
import FormulaireVehicule from "./FormulaireVehicule";
import FicheVehicule from "./FicheVehicule";
import ImportVehiculesDialog from "./ImportVehiculesDialog";
import { exportParcToExcel } from "../../utils/exportVehicules";
import {
  loadVehicules,
  insertVehiculeSupabase,
  updateVehiculeSupabase,
  deleteVehiculeSupabase,
  importVehiculesSupabase
} from "../../utils/vehiculesSupabase"; // chemin corrigé !

const getAlerteCritique = (vehicule) => {
  const now = new Date();
  let criticites = [];
  if (vehicule.dateFinAssurance && new Date(vehicule.dateFinAssurance) < now) {
    criticites.push("Assurance expirée");
  }
  if (vehicule.dateControleTechnique && new Date(vehicule.dateControleTechnique) < now) {
    criticites.push("CT expiré");
  }
  if (vehicule.dateProchaineEntretien && new Date(vehicule.dateProchaineEntretien) < now) {
    criticites.push("Entretien en retard");
  }
  if (vehicule.alertes && vehicule.alertes.length > 0) {
    vehicule.alertes.forEach((a) => {
      if (a.dateEcheance && new Date(a.dateEcheance) < now && a.criticite === "Haute") {
        criticites.push(a.libelle || "Alerte critique");
      }
    });
  }
  return criticites;
};

const filtresTypes = ["", "VL", "PL ≤7,5t", "PL >7,5t", "TRR", "SR", "Frigo", "Fourgon", "Tautliner", "Benne", "Citerne", "ADR", "Hayon", "Grue"];
const filtresEtats = ["", "Actif", "Réserve", "HS", "Vendu"];

export default function TableauParc({ organisation_id, operationsAtelier = [] }) {
  const [vehicules, setVehicules] = useState([]);
  const [filtreType, setFiltreType] = useState("");
  const [filtreEtat, setFiltreEtat] = useState("");
  const [recherche, setRecherche] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [vehiculeEdit, setVehiculeEdit] = useState(null);
  const [ficheOpen, setFicheOpen] = useState(false);
  const [vehiculeFiche, setVehiculeFiche] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [openImportDialog, setOpenImportDialog] = useState(false);

  useEffect(() => {
    if (organisation_id) {
      loadVehicules(organisation_id)
        .then(data => setVehicules(data))
        .catch(console.error);
    }
  }, [organisation_id]);

  // CRUD ultra propre : choix insert/update selon la présence du code véhicule (ou id Supabase si déjà utilisé dans ton modèle)
 const handleSaveVehicule = async (vehicule) => {
  try {
    if (!vehicule.id) {
      await insertVehiculeSupabase(vehicule, organisation_id);
    } else {
      await updateVehiculeSupabase(vehicule, organisation_id);
    }
    const updated = await loadVehicules(organisation_id);
    setVehicules(updated);
    setModalOpen(false);
    setVehiculeEdit(null);
  } catch (err) {
    alert("Erreur sauvegarde véhicule : " + err.message);
  }
};

  const handleDeleteVehicule = async () => {
    try {
      await deleteVehiculeSupabase(confirmDelete.immatriculation, organisation_id);
      const updated = await loadVehicules(organisation_id);
      setVehicules(updated);
      setConfirmDelete(null);
    } catch (err) {
      alert("Erreur suppression véhicule : " + err.message);
    }
  };

  const handleImportSuccess = async () => {
    const updated = await loadVehicules(organisation_id);
    setVehicules(updated);
    setOpenImportDialog(false);
  };

  const parcFiltre = vehicules.filter((v) => {
    let matchType = !filtreType || v.typeVehicule === filtreType;
    let matchEtat = !filtreEtat || v.statut === filtreEtat;
    let matchSearch =
      !recherche ||
      v.immatriculation?.toLowerCase().includes(recherche.toLowerCase()) ||
      v.codeVehicule?.toLowerCase().includes(recherche.toLowerCase()) ||
      v.marque?.toLowerCase().includes(recherche.toLowerCase());
    return matchType && matchEtat && matchSearch;
  });

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h4" gutterBottom>
        Parc véhicules – Axiofleet SaaS
      </Typography>
      <Box display="flex" gap={2} mb={2}>
        <TextField
          label="Recherche (immat/code/marque)"
          variant="outlined"
          size="small"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
        <Select
          value={filtreType}
          onChange={(e) => setFiltreType(e.target.value)}
          size="small"
          displayEmpty
        >
          {filtresTypes.map((t) => (
            <MenuItem key={t} value={t}>
              {t || "Tous types"}
            </MenuItem>
          ))}
        </Select>
        <Select
          value={filtreEtat}
          onChange={(e) => setFiltreEtat(e.target.value)}
          size="small"
          displayEmpty
        >
          {filtresEtats.map((e) => (
            <MenuItem key={e} value={e}>
              {e || "Tous états"}
            </MenuItem>
          ))}
        </Select>
        <Button variant="contained" startIcon={<Add />} onClick={() => {
          setVehiculeEdit({ ...VehiculeModel });
          setModalOpen(true);
        }}>
          Ajouter véhicule
        </Button>
        <Button variant="outlined" startIcon={<FileUpload />} onClick={() => setOpenImportDialog(true)}>
          Importer Excel
        </Button>
        <Button variant="outlined" startIcon={<PictureAsPdf />} onClick={async () => {
          await exportParcToExcel(organisation_id);
        }}>
          Exporter Excel
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Code</TableCell>
              <TableCell>Immatriculation</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Marque</TableCell>
              <TableCell>Modèle</TableCell>
              <TableCell>Date mise en circulation</TableCell>
              <TableCell>Statut</TableCell>
              <TableCell>Alertes</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {parcFiltre.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  <Typography variant="body2">Aucun véhicule trouvé.</Typography>
                </TableCell>
              </TableRow>
            )}
            {parcFiltre.map((vehicule) => {
              const alertes = getAlerteCritique(vehicule);
              return (
                <TableRow key={vehicule.immatriculation || vehicule.id} sx={{ bgcolor: alertes.length > 0 ? "#fff7f0" : undefined }}>
                  <TableCell>
                    <Chip label={vehicule.codeVehicule} size="small" />
                  </TableCell>
                  <TableCell>{vehicule.immatriculation}</TableCell>
                  <TableCell>{vehicule.typeVehicule}</TableCell>
                  <TableCell>{vehicule.marque}</TableCell>
                  <TableCell>{vehicule.modele}</TableCell>
                  <TableCell>
                    {vehicule.anneeMiseEnCirculation || ""}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={vehicule.statut}
                      color={vehicule.statut === "Actif" ? "success" : vehicule.statut === "HS" ? "error" : "default"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {alertes.length > 0 ? (
                      <Tooltip title={alertes.join(" / ")}>
                        <Badge color="error" variant="dot">
                          <Warning color="error" />
                        </Badge>
                      </Tooltip>
                    ) : (
                      <Chip label="RAS" size="small" color="success" />
                    )}
                  </TableCell>
                  <TableCell>
                    <Tooltip title="Voir fiche">
                      <IconButton
                        onClick={() => {
                          setVehiculeFiche(vehicule);
                          setFicheOpen(true);
                        }}
                        size="small"
                      >
                        <Visibility />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Modifier">
                      <IconButton
                        onClick={() => {
                          setVehiculeEdit({ ...vehicule });
                          setModalOpen(true);
                        }}
                        size="small"
                      >
                        <Edit />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Supprimer">
                      <IconButton
                        onClick={() => setConfirmDelete(vehicule)}
                        size="small"
                        color="error"
                      >
                        <Delete />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{vehiculeEdit && vehiculeEdit.immatriculation ? "Modifier véhicule" : "Ajouter véhicule"}</DialogTitle>
        <DialogContent>
          <FormulaireVehicule
            vehicule={vehiculeEdit}
            onSave={handleSaveVehicule}
            onCancel={() => setModalOpen(false)}
            organisation_id={organisation_id}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={ficheOpen} onClose={() => setFicheOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Fiche véhicule</DialogTitle>
        <DialogContent>
          <FicheVehicule
            vehicule={vehiculeFiche}
            onClose={() => setFicheOpen(false)}
            operationsAtelier={operationsAtelier}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirmDelete} onClose={() => setConfirmDelete(null)}>
        <DialogTitle>Supprimer ce véhicule ?</DialogTitle>
        <DialogContent>
          <Typography>
            Confirmer la suppression du véhicule <b>{confirmDelete?.codeVehicule}</b> – <b>{confirmDelete?.immatriculation}</b>
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(null)}>Annuler</Button>
          <Button color="error" onClick={handleDeleteVehicule}>
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>

      <ImportVehiculesDialog
        open={openImportDialog}
        onClose={() => setOpenImportDialog(false)}
        onImportSuccess={handleImportSuccess}
        organisation_id={organisation_id}
      />
    </Box>
  );
}
