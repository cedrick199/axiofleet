// src/Components/Conducteurs/PageConducteurs.jsx
import React, { useState, useEffect } from "react";
import FormulaireConducteur from "./FormulaireConducteur";
import FicheConducteur from "./FicheConducteur";
import ImportConducteursDialog from "./ImportConducteursDialog";
import {
  Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Toolbar, Typography,
  IconButton, Tooltip, Box, TextField, Menu, MenuItem, InputAdornment,
  Checkbox, ListItemText, Dialog, DialogTitle
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import {
  loadConducteurs as loadConducteursSupabase,
  insertConducteur,
  updateConducteur,
  deleteConducteur,
  importConducteurs as importConducteursSupabase,
  exportConducteurs,
  mapConducteurToSupabase
} from "../../utils/conducteursSupabase";
import generateCodeConducteur from "../../utils/generateCodeConducteur";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import EventNoteIcon from "@mui/icons-material/EventNote";
import FilterListIcon from "@mui/icons-material/FilterList";
import SearchIcon from "@mui/icons-material/Search";
import PropTypes from "prop-types";

const ORGANISATION_ID = "2e29129e-d388-4771-91d3-cb79b3041c0a";

// Mapping champs table/JS
const COLUMN_MAP = {
  code: ["code", "code_conducteur"],
  nom: ["nom"],
  prenom: ["prenom", "prénom"],
  poste: ["poste"],
  statut: ["statut"],
  typeContrat: ["typeContrat", "type_contrat", "typecontrat"],
  dateEntree: ["dateEntree", "date_entree", "dateentree"],
  tel: ["tel", "telephone"],
  email: ["email", "mail"]
};

const COLUMNS = [
  { field: "code", label: "Code", sortable: true, filterable: false },
  { field: "nom", label: "Nom", sortable: true, filterable: false },
  { field: "prenom", label: "Prénom", sortable: false, filterable: false },
  { field: "poste", label: "Poste", sortable: true, filterable: true },
  { field: "statut", label: "Statut", sortable: true, filterable: true },
  { field: "typeContrat", label: "Contrat", sortable: true, filterable: true },
  { field: "dateEntree", label: "Date entrée", sortable: true, filterable: true },
  { field: "tel", label: "Tél", sortable: false, filterable: false },
  { field: "email", label: "Mail", sortable: false, filterable: false }
];

// Utilitaire pour lire un champ conducteur (multi-alias)
function getConducteurValue(c, field) {
  const keys = COLUMN_MAP[field] || [field];
  for (const k of keys) {
    if (c && c[k]) return c[k];
  }
  return "";
}

PageConducteurs.propTypes = {
  absences: PropTypes.array,
  setAbsences: PropTypes.func,
  tournees: PropTypes.array,
  setSousPage: PropTypes.func,
};

export default function PageConducteurs({
  absences = [],
  setAbsences,
  tournees = [],
  setSousPage
}) {
  const [conducteurs, setConducteurs] = useState([]);
  const [openForm, setOpenForm] = useState(false);
  const [conducteurToEdit, setConducteurToEdit] = useState(null);
  const [conducteurFiche, setConducteurFiche] = useState(null);
  const [openImportDialog, setOpenImportDialog] = useState(false);

  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [search, setSearch] = useState("");
  const [anchorEls, setAnchorEls] = useState({});
  const [filters, setFilters] = useState({});

  // Chargement initial Supabase
  useEffect(() => {
    async function fetchConducteurs() {
      try {
        const data = await loadConducteursSupabase(ORGANISATION_ID);
        setConducteurs(Array.isArray(data) ? data : []);
      } catch (err) {
        setConducteurs([]);
        alert("Erreur critique : échec de la connexion Supabase. Vérifiez votre configuration.");
      }
    }
    fetchConducteurs();
    // eslint-disable-next-line
  }, []);

  // Ajout / Modification d'un conducteur individuel
  const handleSave = async (c) => {
    const code = c.code_conducteur || c.code || generateCodeConducteur(
      c.nom,
      c.prenom,
      conducteurs
        .filter(co => co.code_conducteur || co.code)
        .map(co => co.code_conducteur || co.code)
    );
    const conducteurPatched = { ...c, code_conducteur: code, code };

    try {
      if (conducteurToEdit) {
        await updateConducteur(conducteurPatched, ORGANISATION_ID);
      } else {
        await insertConducteur(conducteurPatched, ORGANISATION_ID);
      }
      const updated = await loadConducteursSupabase(ORGANISATION_ID);
      setConducteurs(Array.isArray(updated) ? updated : []);
    } catch (err) {
      alert("Erreur Supabase : modification non réalisée !");
      console.error("Erreur Supabase modification:", err, conducteurPatched);
    }
    setOpenForm(false);
    setConducteurToEdit(null);
  };

  // Suppression conducteur
  const handleDelete = async (code) => {
    if (!window.confirm("Supprimer ce conducteur ?")) return;
    try {
      await deleteConducteur(code, ORGANISATION_ID);
      const updated = await loadConducteursSupabase(ORGANISATION_ID);
      setConducteurs(Array.isArray(updated) ? updated : []);
    } catch (err) {
      alert("Erreur Supabase : suppression non réalisée !");
      console.error("Erreur Supabase suppression:", err, code);
    }
  };

  // Export JSON
  const handleExport = async () => {
    try {
      const blob = await exportConducteurs(ORGANISATION_ID);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "conducteursDubzyTMS.json";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert("Erreur export JSON Supabase.");
      console.error("Erreur exportConducteurs:", err);
    }
  };

  // Import JSON
  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = evt => {
      try {
        const rawData = JSON.parse(evt.target.result);
        let codes = conducteurs
          .filter(co => co.code_conducteur || co.code)
          .map(co => co.code_conducteur || co.code);
        const data = Array.isArray(rawData)
          ? rawData.map((c) => {
              const code = c.code_conducteur || c.code || generateCodeConducteur(c.nom, c.prenom, codes);
              codes.push(code);
              return { ...mapConducteurToSupabase(c), code_conducteur: code, code };
            })
          : [];
        handleImportSuccess(data);
      } catch (err) {
        alert("Erreur de lecture du fichier importé !");
        console.error("Erreur parsing import JSON:", err);
      }
    };
    reader.readAsText(file);
  };

  // Import EXCEL/CSV/JSON (mapping IA)
  const handleImportSuccess = async (newConducteurs) => {
    if (!newConducteurs || !Array.isArray(newConducteurs) || !newConducteurs.length) {
      alert("Aucune donnée reçue pour l'import ! Vérifiez votre mapping.");
      setOpenImportDialog(false);
      return;
    }

    let codes = conducteurs
      .filter(co => co.code_conducteur || co.code)
      .map(co => co.code_conducteur || co.code);
    const conducteursPatched = newConducteurs.map((c) => {
      const code = c.code_conducteur || c.code || generateCodeConducteur(c.nom, c.prenom, codes);
      codes.push(code);
      return { ...c, code_conducteur: code, code };
    });

    try {
      const result = await importConducteursSupabase(conducteursPatched, ORGANISATION_ID);
      if (result && result.error) {
        alert("Erreur Supabase : import non réalisé !\n" + (result.error.message || result.error.details));
        throw result.error;
      }
      const updated = await loadConducteursSupabase(ORGANISATION_ID);
      setConducteurs(Array.isArray(updated) ? updated : []);
      alert("Import terminé !");
    } catch (err) {
      alert("Erreur Supabase : import non réalisé !");
      console.error("Erreur Supabase import:", err, conducteursPatched);
    }
    setOpenImportDialog(false);
  };

  // Actions annexes
  const handleIncidentAdd = (code, incident) => {
    setConducteurs(conducteurs =>
      conducteurs.map(c =>
        (c.code_conducteur || c.code) === code
          ? { ...c, incidents: [...(c.incidents || []), incident] }
          : c
      )
    );
  };

  const handleExportPDF = (c) => {
    alert(`Fonction Export PDF à intégrer pour ${c.nom} ${c.prenom}`);
  };

  const handleMatriceAbsences = () => {
    if (typeof setSousPage === "function") setSousPage("absences");
  };

  // ---- Filtres "Excel-like"
  const handleOpenFilter = (field, event) => {
    setAnchorEls(prev => ({ ...prev, [field]: event.currentTarget }));
  };
  const handleCloseFilter = (field) => {
    setAnchorEls(prev => ({ ...prev, [field]: null }));
  };
  const handleSort = (field, order) => {
    setSortField(field);
    setSortOrder(order);
    handleCloseFilter(field);
  };
  const handleClearSort = (field) => {
    setSortField(null);
    setSortOrder("asc");
    handleCloseFilter(field);
  };
  const getUniqueValues = (field) => {
    const values = (conducteurs || []).map(c => getConducteurValue(c, field)).filter(Boolean);
    return Array.from(new Set(values)).sort();
  };
  const handleToggleFilterValue = (field, value) => {
    setFilters(prev => {
      const selected = prev[field] || [];
      let next;
      if (selected.includes(value)) {
        next = selected.filter(v => v !== value);
      } else {
        next = [...selected, value];
      }
      return { ...prev, [field]: next };
    });
  };
  const handleSelectAllFilter = (field, values) => {
    setFilters(prev => ({ ...prev, [field]: values }));
  };
  const handleDeselectAllFilter = (field) => {
    setFilters(prev => ({ ...prev, [field]: [] }));
  };

  // Filtrage et recherche
  let displayedConducteurs = Array.isArray(conducteurs) ? [...conducteurs] : [];
  for (let field in filters) {
    const selected = filters[field];
    if (selected && selected.length > 0) {
      displayedConducteurs = displayedConducteurs.filter(c => selected.includes(getConducteurValue(c, field)));
    }
  }
  if (search) {
    const lower = search.toLowerCase();
    displayedConducteurs = displayedConducteurs.filter(c =>
      COLUMNS.some(col => (getConducteurValue(c, col.field) || "").toString().toLowerCase().includes(lower))
    );
  }
  if (sortField) {
    displayedConducteurs.sort((a, b) => {
      const aVal = (getConducteurValue(a, sortField) || "").toString().toLowerCase();
      const bVal = (getConducteurValue(b, sortField) || "").toString().toLowerCase();
      if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
      if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }

  return (
    <div style={{ padding: 32 }}>
      <Toolbar sx={{ gap: 2, flexWrap: "wrap" }}>
        <Typography variant="h5" sx={{ flexGrow: 1, minWidth: 220 }}>
          Base Conducteurs
        </Typography>
        <TextField
          size="small"
          placeholder="Recherche globale..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          sx={{ minWidth: 220, mr: 2 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: search && (
              <IconButton size="small" onClick={() => setSearch("")}><DeleteIcon fontSize="small" /></IconButton>
            ),
          }}
        />
        <Button
          variant="contained"
          onClick={() => { setOpenForm(true); setConducteurToEdit(null); }}
          sx={{ mr: 2 }}
        >
          Ajouter un conducteur
        </Button>
        <Button
          variant="outlined"
          onClick={handleExport}
          sx={{ mr: 2 }}
        >
          Export JSON
        </Button>
        <Button variant="outlined" component="label" sx={{ mr: 2 }}>
          Import JSON
          <input type="file" accept=".json" hidden onChange={handleImport} />
        </Button>
        <Button
          variant="outlined"
          startIcon={<FileUploadIcon />}
          onClick={() => setOpenImportDialog(true)}
          sx={{ mr: 2 }}
        >
          Importer Excel
        </Button>
        <Button
          variant="contained"
          color="info"
          startIcon={<EventNoteIcon />}
          onClick={handleMatriceAbsences}
        >
          Matrice Absences
        </Button>
      </Toolbar>

      <TableContainer component={Paper} sx={{ mt: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              {COLUMNS.map(col => (
                <TableCell key={col.field}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <b>{col.label}</b>
                    {col.field === "nom" && col.sortable && (
                      <>
                        <IconButton
                          size="small"
                          onClick={e => handleOpenFilter(col.field, e)}
                          sx={{ p: 0.5 }}
                        >
                          <FilterListIcon
                            fontSize="small"
                            color={sortField === col.field ? "primary" : "inherit"}
                          />
                        </IconButton>
                        <Menu
                          anchorEl={anchorEls[col.field]}
                          open={Boolean(anchorEls[col.field])}
                          onClose={() => handleCloseFilter(col.field)}
                        >
                          <MenuItem
                            onClick={() => handleSort(col.field, "asc")}
                            selected={sortField === col.field && sortOrder === "asc"}
                          >
                            Trier A → Z
                          </MenuItem>
                          <MenuItem
                            onClick={() => handleSort(col.field, "desc")}
                            selected={sortField === col.field && sortOrder === "desc"}
                          >
                            Trier Z → A
                          </MenuItem>
                          <MenuItem
                            onClick={() => handleClearSort(col.field)}
                            selected={sortField !== col.field}
                          >
                            Aucun tri
                          </MenuItem>
                        </Menu>
                      </>
                    )}
                    {col.filterable && (
                      <>
                        <IconButton
                          size="small"
                          onClick={e => handleOpenFilter(col.field, e)}
                          sx={{ p: 0.5 }}
                        >
                          <FilterListIcon
                            fontSize="small"
                            color={
                              (filters[col.field] && filters[col.field].length > 0) ||
                              sortField === col.field
                                ? "primary"
                                : "inherit"
                            }
                          />
                        </IconButton>
                        <Menu
                          anchorEl={anchorEls[col.field]}
                          open={Boolean(anchorEls[col.field])}
                          onClose={() => handleCloseFilter(col.field)}
                          slotProps={{ paper: { style: { maxHeight: 320, minWidth: 220 } } }}
                        >
                          <MenuItem
                            dense
                            onClick={() =>
                              filters[col.field] && filters[col.field].length === getUniqueValues(col.field).length
                                ? handleDeselectAllFilter(col.field)
                                : handleSelectAllFilter(col.field, getUniqueValues(col.field))
                            }
                          >
                            <Checkbox
                              size="small"
                              checked={
                                filters[col.field] &&
                                filters[col.field].length === getUniqueValues(col.field).length
                              }
                              indeterminate={
                                filters[col.field] &&
                                filters[col.field].length > 0 &&
                                filters[col.field].length < getUniqueValues(col.field).length
                              }
                              tabIndex={-1}
                              disableRipple
                            />
                            <ListItemText primary="(Tout cocher/décocher)" />
                          </MenuItem>
                          {getUniqueValues(col.field).map(val => (
                            <MenuItem
                              key={val}
                              dense
                              onClick={() => handleToggleFilterValue(col.field, val)}
                            >
                              <Checkbox
                                size="small"
                                checked={
                                  filters[col.field] && filters[col.field].includes(val)
                                }
                                tabIndex={-1}
                                disableRipple
                              />
                              <ListItemText primary={val} />
                            </MenuItem>
                          ))}
                        </Menu>
                      </>
                    )}
                  </Box>
                </TableCell>
              ))}
              <TableCell align="center"><b>Actions</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {displayedConducteurs.length > 0 ? displayedConducteurs.map(c => (
              <TableRow key={getConducteurValue(c, "code")}>
                {COLUMNS.map(col => (
                  <TableCell key={col.field}>{getConducteurValue(c, col.field)}</TableCell>
                ))}
                <TableCell align="center">
                  <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                    <Tooltip title="Voir fiche">
                      <span>
                        <IconButton size="small" color="primary" onClick={() => setConducteurFiche(c)}>
                          <VisibilityIcon />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title="Modifier">
                      <span>
                        <IconButton size="small" color="info" onClick={() => { setOpenForm(true); setConducteurToEdit(c); }}>
                          <EditIcon />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title="Supprimer">
                      <span>
                        <IconButton size="small" color="error" onClick={() => handleDelete(getConducteurValue(c, "code"))}>
                          <DeleteIcon />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title="Exporter PDF">
                      <span>
                        <IconButton size="small" color="secondary" onClick={() => handleExportPDF(c)}>
                          <PictureAsPdfIcon />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={COLUMNS.length + 1} align="center">
                  Aucun conducteur enregistré
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {openForm && (
        <FormulaireConducteur
          conducteur={conducteurToEdit}
          onSave={handleSave}
          onCancel={() => { setOpenForm(false); setConducteurToEdit(null); }}
          tournees={tournees}
          existingCodes={conducteurs.map(c => getConducteurValue(c, "code"))}
        />
      )}

      {/* --- Dialog MUI pour FicheConducteur --- */}
      <Dialog
        open={!!conducteurFiche}
        onClose={() => setConducteurFiche(null)}
        fullWidth
        maxWidth="md"
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pb: 1 }}>
          Fiche Conducteur
          <IconButton onClick={() => setConducteurFiche(null)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <div style={{ padding: 24, paddingTop: 0 }}>
          {conducteurFiche && (
            <FicheConducteur
              conducteur={conducteurFiche}
              onClose={() => setConducteurFiche(null)}
              onIncidentAdd={handleIncidentAdd}
              absences={absences}
              setAbsences={setAbsences}
            />
          )}
        </div>
      </Dialog>

      <ImportConducteursDialog
        open={openImportDialog}
        onClose={() => setOpenImportDialog(false)}
        onImport={handleImportSuccess}
        organisation_id={ORGANISATION_ID}
      />
    </div>
  );
}
