// src/Components/Clients/SiteFormInline.jsx
import React, { useState } from "react";
import { Box, Stack, Typography, Chip, Button, Tooltip } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SiteDialog from "./SiteDialog"; // <- doit pointer sur le vrai dialog (et PAS FormulaireClient !)
import useNow from "../../hooks/useNow";

// Liste des rôles possibles pour affichage
const TYPE_LABELS = {
  facturation: "Facturation",
  livraison: "Livraison",
  chargement: "Chargement",
  dépôt: "Dépôt",
  plateforme: "Plateforme",
  autre: "Autre"
};

export default function SiteFormInline({ sites = [], onChange, onEditSite, onDeleteSite }) {
  const [editing, setEditing] = useState(null);
  const [editIdx, setEditIdx] = useState(null);

  const handleEdit = (site, idx) => {
    setEditing({ ...site });
    setEditIdx(idx);
  };
  const handleSave = (site) => {
    onEditSite(site, editIdx);
    setEditing(null); setEditIdx(null);
  };

  // Gère typeSite sous forme tableau ou chaîne
  const getRoles = (site) => {
    if (!site?.typeSite) return [];
    if (Array.isArray(site.typeSite)) return site.typeSite;
    // Accepte "livraison;chargement" ou "livraison,chargement"
    return String(site.typeSite)
      .replace(/,/g, ";")
      .split(";")
      .map(s => s.trim())
      .filter(Boolean);
  };

  return (
    <Box>
      {(!sites || sites.length === 0) && (
        <Typography color="text.secondary" sx={{ mb: 1 }}>Aucun site</Typography>
      )}
      <Stack spacing={1}>
        {sites.map((s, i) => (
          <Box key={s.id || i} sx={{
            p: 1.2, border: "1px solid #e5eaf2", borderRadius: 2, bgcolor: "#f8fafd",
            display: "flex", alignItems: "center", gap: 2, boxShadow: 1
          }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {s.nom || <span style={{ color: "#bbb" }}>[Sans nom]</span>}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 0.2, mb: 0.7 }}>
                {getRoles(s).map((role, idx) =>
                  <Chip
                    key={role + idx}
                    label={TYPE_LABELS[role] || role}
                    size="small"
                    color={
                      role === "facturation"
                        ? "primary"
                        : role === "livraison"
                        ? "success"
                        : role === "chargement"
                        ? "warning"
                        : "default"
                    }
                  />
                )}
              </Stack>
              <Typography color="text.secondary" variant="body2" sx={{ mb: 0.2 }}>
                {[s.adresse, s.cp, s.ville, s.pays].filter(Boolean).join(", ")}
              </Typography>
              {s.particularites && (
                <Typography color="primary" variant="caption">{s.particularites}</Typography>
              )}
            </Box>
            <Tooltip title="Modifier">
              <Button size="small" sx={{ minWidth: 32 }} onClick={() => handleEdit(s, i)}>
                <EditIcon fontSize="small" />
              </Button>
            </Tooltip>
            <Tooltip title="Supprimer">
              <Button size="small" color="error" sx={{ minWidth: 32 }} onClick={() => onDeleteSite(i)}>
                <DeleteIcon fontSize="small" />
              </Button>
            </Tooltip>
          </Box>
        ))}
      </Stack>
      {/* Dialog édition site */}
      {editing && (
        <SiteDialog
          open={!!editing}
          onClose={() => setEditing(null)}
          onSave={site => handleSave(site)}
          siteInit={editing}
        />
      )}
    </Box>
  );
}
