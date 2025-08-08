// src/Components/Clients/FicheClientPro.jsx
import React, { useState, useMemo } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  Tabs, Tab, Box, Stack, Grid, Typography, Chip, Divider, List, ListItem, ListItemText, ListItemIcon, Tooltip, IconButton, Avatar
} from "@mui/material";
import BusinessIcon from "@mui/icons-material/Business";
import PlaceIcon from "@mui/icons-material/Place";
import TagIcon from "@mui/icons-material/LocalOffer";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import HistoryIcon from "@mui/icons-material/History";
import PaymentIcon from "@mui/icons-material/Payment";
import ContactPhoneIcon from "@mui/icons-material/ContactPhone";
import InfoIcon from "@mui/icons-material/InfoOutlined";
import FileOpenIcon from "@mui/icons-material/FileOpen";
import GroupIcon from "@mui/icons-material/Groups";
import DescriptionIcon from "@mui/icons-material/Description";
import GavelIcon from "@mui/icons-material/Gavel";
import StarIcon from "@mui/icons-material/Star";
import IntegrationInstructionsIcon from "@mui/icons-material/IntegrationInstructions";

export default function FicheClientPro({ open, onClose, client }) {
  const [tab, setTab] = useState(0);
  const c = useMemo(() => ({
    ...client,
    sites: client?.sites || [],
    contacts: client?.contacts || [],
    documents: client?.documents || [],
    tags: client?.tags || [],
    groupes: client?.groupes || [],
    historique: client?.historique || {},
    contrats: client?.contrats || [],
    tarifs: client?.tarifs || [],
    incidents: client?.incidents || [],
    iban: client?.iban || "",
    bic: client?.bic || "",
    custom: client?.custom || {},
  }), [client]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xl" fullWidth>
      <DialogTitle sx={{ pb: 0 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar sx={{ bgcolor: "#1976d2", width: 48, height: 48 }}>
            <BusinessIcon sx={{ fontSize: 32 }} />
          </Avatar>
          <Box>
            <Typography variant="h4" fontWeight={800}>{c.nom || "(Client sans nom)"}</Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              {c.groupes.map((g, i) => (
                <Chip key={i} icon={<GroupIcon />} label={g} size="small" sx={{ fontWeight: 600 }} color="info" />
              ))}
              {c.tags.map((tag, i) => (
                <Chip key={i} label={tag} icon={<TagIcon />} size="small" color="success" />
              ))}
              {c.statut === "Actif"
                ? <Chip label="Actif" size="small" color="success" icon={<StarIcon />} />
                : <Chip label="Inactif" size="small" color="default" />}
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              <b>SIRET:</b> {c.siret || "-"} | <b>Type:</b> {c.type || "-"} | <b>Code:</b> {c.codeClient || "-"}
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>
      <DialogContent dividers sx={{ pt: 2 }}>
        <Tabs value={tab} onChange={(_, t) => setTab(t)} variant="scrollable" allowScrollButtonsMobile sx={{ mb: 3 }}>
          <Tab label="Identité" />
          <Tab label="Contacts" />
          <Tab label="Sites" />
          <Tab label="Facturation" />
          <Tab label="Docs & Conformité" />
          <Tab label="Analytique/Hist." />
          <Tab label="Intégrations" />
          <Tab label="Divers" />
        </Tabs>

        {/* IDENTITÉ */}
        {tab === 0 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <List dense>
                <ListItem><ListItemText primary="Raison sociale" secondary={c.nom || "-"} /></ListItem>
                <ListItem><ListItemText primary="Code client" secondary={c.codeClient || "-"} /></ListItem>
                <ListItem><ListItemText primary="SIRET" secondary={c.siret || "-"} /></ListItem>
                <ListItem><ListItemText primary="Type" secondary={c.type || "-"} /></ListItem>
                <ListItem><ListItemText primary="TVA Intra" secondary={c.tvaIntra || "-"} /></ListItem>
                <ListItem><ListItemText primary="Origine" secondary={c.origine || "-"} /></ListItem>
                <ListItem><ListItemText primary="Statut" secondary={c.statut || "-"} /></ListItem>
                <ListItem><ListItemText primary="Groupes" secondary={c.groupes.length ? c.groupes.join(", ") : "-"} /></ListItem>
                <ListItem><ListItemText primary="Tags" secondary={c.tags.length ? c.tags.join(", ") : "-"} /></ListItem>
                <ListItem><ListItemText primary="Date création" secondary={c.dateAjout || "-"} /></ListItem>
                <ListItem><ListItemText primary="ID externe ERP/GESCOM" secondary={c.refExterne || "-"} /></ListItem>
                <ListItem><ListItemText primary="Score IA" secondary={c.score || "-"} /></ListItem>
              </List>
            </Grid>
            <Grid item xs={12} md={6}>
              <List dense>
                <ListItem><ListItemText primary="Adresse facturation" secondary={c.adresseFacturation || "-"} /></ListItem>
                <ListItem><ListItemText primary="Ville facturation" secondary={c.villeFacturation || "-"} /></ListItem>
                <ListItem><ListItemText primary="CP facturation" secondary={c.codePostalFacturation || "-"} /></ListItem>
                <ListItem><ListItemText primary="Pays" secondary={c.pays || "FR"} /></ListItem>
                <ListItem><ListItemText primary="IBAN" secondary={c.iban || "-"} /></ListItem>
                <ListItem><ListItemText primary="BIC" secondary={c.bic || "-"} /></ListItem>
                <ListItem><ListItemText primary="Notes" secondary={c.notes || "-"} /></ListItem>
              </List>
            </Grid>
          </Grid>
        )}

        {/* CONTACTS */}
        {tab === 1 && (
          <Box>
            <Typography variant="h6" sx={{ mb: 1 }}>Contact principal</Typography>
            <List dense>
              <ListItem>
                <ListItemIcon><ContactPhoneIcon /></ListItemIcon>
                <ListItemText primary={c.contact || "-"} secondary={c.telephone || "-"} />
              </ListItem>
              <ListItem>
                <ListItemText primary="Email" secondary={c.email || "-"} />
              </ListItem>
            </List>
            {c.contacts.length > 0 && (
              <>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle1" sx={{ mb: 1 }}>Interlocuteurs secondaires</Typography>
                <List dense>
                  {c.contacts.map((ct, i) => (
                    <ListItem key={i}>
                      <Avatar sx={{ bgcolor: "#1976d2", mr: 1, width: 28, height: 28, fontSize: 14 }}>{ct.nom?.charAt(0)}</Avatar>
                      <ListItemText
                        primary={ct.nom + (ct.role ? ` (${ct.role})` : "")}
                        secondary={[
                          ct.email,
                          ct.tel ? `Tél: ${ct.tel}` : "",
                          ct.fonction ? `Fonction: ${ct.fonction}` : ""
                        ].filter(Boolean).join(" | ")}
                      />
                    </ListItem>
                  ))}
                </List>
              </>
            )}
          </Box>
        )}

        {/* SITES */}
        {tab === 2 && (
          <Grid container spacing={2}>
            {c.sites.map((site, i) => (
              <Grid item xs={12} md={6} key={i}>
                <Box sx={{
                  bgcolor: "#f7fafd",
                  borderRadius: 2,
                  p: 2,
                  mb: 2,
                  borderLeft: `6px solid ${site.typeSite === "facturation"
                    ? "#3999cf"
                    : site.typeSite === "livraison"
                      ? "#4caf50"
                      : "#ffa500"}`,
                  boxShadow: 2,
                }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <PlaceIcon
                      color={site.typeSite === "facturation"
                        ? "primary"
                        : site.typeSite === "livraison"
                          ? "success"
                          : "warning"
                      }
                    />
                    <Typography fontWeight="bold" variant="h6" sx={{ flex: 1 }}>
                      {site.nom || <span style={{ color: "#aaa" }}>[Nom site]</span>}
                    </Typography>
                    <Chip
                      size="small"
                      label={site.typeSite
                        ? site.typeSite.charAt(0).toUpperCase() + site.typeSite.slice(1)
                        : "Site"}
                      color={site.typeSite === "facturation"
                        ? "primary"
                        : site.typeSite === "livraison"
                          ? "success"
                          : "default"}
                    />
                  </Stack>
                  <Typography variant="body2" sx={{ mb: 0.5 }}>
                    {(site.adresse ? site.adresse : "") +
                      ((site.cp || site.ville) ? `, ${site.cp || ""} ${site.ville || ""}` : "")}
                    {(!site.adresse && !site.cp && !site.ville) && (
                      <span style={{ color: "#aaa" }}>[Adresse non renseignée]</span>
                    )}
                  </Typography>
                  {site.pays && <Typography variant="body2" sx={{ color: "#777" }}>Pays : {site.pays}</Typography>}
                  {/* Afficher le SIRET UNIQUEMENT si typeSite == "facturation" */}
                  {site.typeSite === "facturation" && (
                    <Typography variant="body2">SIRET : {site.siret || "-"}</Typography>
                  )}
                  {site.contactSite && (
                    <Typography variant="body2">
                      <b>Contact :</b> {site.contactSite}
                      {site.telSite && <> — <b>Tél:</b> {site.telSite}</>}
                      {site.emailSite && <> — <b>Email:</b> {site.emailSite}</>}
                    </Typography>
                  )}
                  {site.notes && <Typography variant="body2" color="primary">{site.notes}</Typography>}
                  {site.particularites && (
                    <Typography variant="body2" color="secondary">
                      Particularités : {site.particularites}
                    </Typography>
                  )}
                </Box>
              </Grid>
            ))}
            {(!c.sites || c.sites.length === 0) && (
              <Typography variant="body2" color="text.secondary" sx={{ ml: 3, mt: 2 }}>
                Aucun site renseigné.
              </Typography>
            )}
          </Grid>
        )}

        {/* FACTURATION */}
        {tab === 3 && (
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>Coordonnées et documents de facturation</Typography>
            <List dense>
              <ListItem>
                <ListItemIcon><PaymentIcon /></ListItemIcon>
                <ListItemText primary="Adresse facturation" secondary={c.adresseFacturation || "-"} />
              </ListItem>
              <ListItem>
                <ListItemText primary="Conditions de paiement" secondary={c.conditionsPaiement || "-"} />
              </ListItem>
              <ListItem>
                <ListItemText primary="IBAN" secondary={c.iban || "-"} />
              </ListItem>
              <ListItem>
                <ListItemText primary="BIC" secondary={c.bic || "-"} />
              </ListItem>
              <ListItem>
                <ListItemText primary="Infos facturation" secondary={c.infosFactu || "-"} />
              </ListItem>
              <ListItem>
                <ListItemText primary="Référence facture" secondary={c.refFacture || "-"} />
              </ListItem>
              <ListItem>
                <ListItemText primary="Tarifs négociés" secondary={c.tarifs.length ? c.tarifs.join(", ") : "-"} />
              </ListItem>
              <ListItem>
                <ListItemText primary="Contrats/Cadres" secondary={c.contrats.length ? c.contrats.map(ct => ct.nom).join(", ") : "-"} />
              </ListItem>
            </List>
          </Box>
        )}

        {/* DOCS & CONFORMITÉ */}
        {tab === 4 && (
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>Documents</Typography>
            <List dense>
              {c.documents.length ? c.documents.map((doc, i) => (
                <ListItem key={i}>
                  <ListItemIcon><AttachFileIcon /></ListItemIcon>
                  <ListItemText
                    primary={doc.nom}
                    secondary={doc.type ? `[${doc.type}] ${doc.expire ? `(jusqu'au ${doc.expire})` : ""}` : ""}
                  />
                  {doc.url && <Tooltip title="Voir / Télécharger"><IconButton href={doc.url} target="_blank"><FileOpenIcon /></IconButton></Tooltip>}
                </ListItem>
              )) : <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>Aucun document</Typography>}
            </List>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle1">RGPD : <b>{c.conformiteRGPD === false ? "NON" : "OUI"}</b></Typography>
            <Typography variant="subtitle1" sx={{ mt: 1 }}>Documents contractuels, conformité, attestations, Kbis, etc. à ajouter dans le module documentaire.</Typography>
          </Box>
        )}

        {/* ANALYTIQUE/HISTORIQUE */}
        {tab === 5 && (
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>Historique d’activité & analytique</Typography>
            <List dense>
              <ListItem>
                <ListItemIcon><HistoryIcon /></ListItemIcon>
                <ListItemText primary="Dernière tournée" secondary={c.historique.dernierPassage || "-"} />
              </ListItem>
              <ListItem>
                <ListItemText primary="Volumes transportés" secondary={c.historique.volumes ? `${c.historique.volumes} T` : "-"} />
              </ListItem>
              <ListItem>
                <ListItemText primary="Incidents/Litiges" secondary={c.incidents.length ? `${c.incidents.length} incident(s)` : "Aucun"} />
              </ListItem>
              <ListItem>
                <ListItemText primary="Commentaires" secondary={c.remarques || "-"} />
              </ListItem>
              <ListItem>
                <ListItemIcon><GavelIcon /></ListItemIcon>
                <ListItemText primary="Contentieux/Recouvrements" secondary={c.historique.contentieux || "-"} />
              </ListItem>
            </List>
          </Box>
        )}

        {/* INTÉGRATIONS */}
        {tab === 6 && (
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}><IntegrationInstructionsIcon sx={{ mb: -0.5, mr: 1 }} />Intégrations externes / connecteurs</Typography>
            <List dense>
              <ListItem>
                <ListItemIcon><InfoIcon /></ListItemIcon>
                <ListItemText primary="ID ERP/CRM" secondary={c.refExterne || "-"} />
              </ListItem>
              <ListItem>
                <ListItemIcon><InfoIcon /></ListItemIcon>
                <ListItemText primary="ID API" secondary={c.idAPI || "-"} />
              </ListItem>
              <ListItem>
                <ListItemIcon><InfoIcon /></ListItemIcon>
                <ListItemText primary="Connecteurs personnalisés" secondary={c.custom?.connecteurs || "-"} />
              </ListItem>
            </List>
          </Box>
        )}

        {/* DIVERS */}
        {tab === 7 && (
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>Données complémentaires</Typography>
            <List dense>
              <ListItem>
                <ListItemIcon><DescriptionIcon /></ListItemIcon>
                <ListItemText primary="Custom fields" secondary={Object.keys(c.custom).length ? JSON.stringify(c.custom, null, 2) : "-"} />
              </ListItem>
              <ListItem>
                <ListItemIcon><InfoIcon /></ListItemIcon>
                <ListItemText primary="Remarques internes" secondary={c.notes || "-"} />
              </ListItem>
            </List>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fermer</Button>
      </DialogActions>
    </Dialog>
  );
}
