// src/Components/Clients/ImportClientsDialog.jsx
import React, { useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Stack, Table, TableHead, TableRow, TableCell, TableBody, Chip, Alert, LinearProgress
} from "@mui/material";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import SiteDialog from "./SiteDialog";

// --- Générateur de code client unique (à utiliser UNIQUEMENT à la validation import) ---
function generateCodeClient(nom, usedCodes = []) {
  if (!nom) return "";
  const prefix = nom.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3).padEnd(3, "X");
  const reg = new RegExp(`^${prefix}(\\d{3})$`);
  const nums = usedCodes
    .filter(code => typeof code === "string" && reg.test(code))
    .map(code => parseInt(code.match(reg)[1], 10));
  const maxNum = nums.length > 0 ? Math.max(...nums) : 0;
  return prefix + String(maxNum + 1).padStart(3, "0");
}

const ALL_FIELDS = [
  "codeClient", "nom", "type", "statut", "siret", "siren", "tvaIntra", "groupes", "contact", "telephone", "email",
  "adresseFacturation", "villeFacturation", "codePostalFacturation", "notes", "conditionsPaiement", "infosFactu",
  "iban", "bic", "refExterne", "refFacture", "custom",
  // sites (pour mapping)
  "site_type", "site_nom", "site_code", "site_siret", "site_adresse", "site_cp", "site_ville", "site_pays",
  "site_contactSite", "site_telSite", "site_emailSite", "site_lat", "site_lon", "site_notes", "site_particularites",
  "site_id_tournee", "site_reference",
  // Types spécialisés pour mapping large
  "site_nomLivraison", "site_adresseLivraison", "site_cpLivraison", "site_villeLivraison", "site_telLivraison", "site_emailLivraison",
  "site_nomDepot", "site_adresseDepot", "site_cpDepot", "site_villeDepot",
  "site_nomPlateforme", "site_adressePlateforme", "site_cpPlateforme", "site_villePlateforme",
  // Pour détection booléenne auto
  "site_livraison", "site_chargement", "site_facturation", "site_plateforme"
];

// ----------- Normalisation des SITES multi-rôles ---------
function normalizeSite(site, row = {}) {
  let typeSite = site.typeSite || site.site_type || "";
  let types = [];
  if (typeSite) {
    types = typeSite
      .split(/[;,/|]/)
      .map(t => t.trim().toLowerCase())
      .filter(Boolean);
  }
  const boolKeys = [
    { key: "site_livraison", label: "livraison" },
    { key: "site_chargement", label: "chargement" },
    { key: "site_facturation", label: "facturation" },
    { key: "site_plateforme", label: "plateforme" }
  ];
  boolKeys.forEach(({ key, label }) => {
    if (
      row[key] &&
      (
        row[key] === true ||
        row[key] === 1 ||
        row[key] === "1" ||
        row[key]?.toString().toLowerCase() === "oui" ||
        row[key]?.toString().toLowerCase() === "x" ||
        row[key]?.toString().toLowerCase() === "yes" ||
        row[key]?.toString().toLowerCase() === "true"
      )
    ) {
      if (!types.includes(label)) types.push(label);
    }
  });
  if (types.length === 0) types = ["livraison"];
  return {
    nom: site.nom || site.site_nom || site.site_nomLivraison || site.site_nomDepot || site.site_nomPlateforme || "",
    codeSite: site.codeSite || site.site_code || "",
    typeSite: types.join(";"),
    adresse: site.adresse || site.site_adresse || site.site_adresseLivraison || site.site_adresseDepot || site.site_adressePlateforme || "",
    cp: site.cp || site.site_cp || site.site_cpLivraison || site.site_cpDepot || site.site_cpPlateforme || "",
    ville: site.ville || site.site_ville || site.site_villeLivraison || site.site_villeDepot || site.site_villePlateforme || "",
    pays: site.pays || site.site_pays || "FR",
    siret: site.siret || site.site_siret || "",
    contactSite: site.contactSite || site.site_contactSite || "",
    telSite: site.telSite || site.site_telSite || site.site_telLivraison || "",
    emailSite: site.emailSite || site.site_emailSite || site.site_emailLivraison || "",
    lat: site.lat || site.site_lat || "",
    lon: site.lon || site.site_lon || "",
    notes: site.notes || site.site_notes || "",
    particularites: site.particularites || site.site_particularites || "",
  };
}

function suggestField(column) {
  const lower = column.toLowerCase();
  return ALL_FIELDS.find((f) => lower === f.toLowerCase() || lower.includes(f.toLowerCase())) || "";
}

export default function ImportClientsDialog({ open, onClose, onImport, existingClients = [] }) {
  const [imported, setImported] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [mapping, setMapping] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFile = async (e) => {
    setError("");
    setImported([]);
    setHeaders([]);
    setMapping({});
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true);

    let data = [];
    try {
      if (file.name.endsWith(".csv")) {
        const text = await file.text();
        data = Papa.parse(text, { header: true, skipEmptyLines: false }).data;
      } else if (file.name.endsWith(".xlsx") || file.name.endsWith(".xls")) {
        const wb = XLSX.read(await file.arrayBuffer(), { type: "buffer" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        data = XLSX.utils.sheet_to_json(ws, { defval: "" });
      } else if (file.name.endsWith(".json")) {
        data = JSON.parse(await file.text());
      } else {
        setError("Format non supporté. Utilise CSV, Excel ou JSON.");
        setLoading(false);
        return;
      }
    } catch (e) {
      setError("Erreur de lecture du fichier.");
      setLoading(false);
      return;
    }
    if (!data.length) {
      setError("Aucune donnée trouvée.");
      setLoading(false);
      return;
    }
    const cols = Object.keys(data[0]);
    setHeaders(cols);
    const autoMap = {};
    cols.forEach((col) => {
      autoMap[col] = suggestField(col);
    });
    setMapping(autoMap);
    setImported(data);
    setLoading(false);
  };

  const handleMappingChange = (col, val) => {
    setMapping((prev) => ({ ...prev, [col]: val }));
  };

  function findColByField(field) {
    return Object.keys(mapping).find((col) => mapping[col] === field);
  }

  // --- Mapping et normalisation des SITES multi-rôles ---
  const transformRows = () => {
    const clientMap = {};
    for (const row of imported) {
      const codeClientCol = findColByField("codeClient");
      const siretCol = findColByField("siret");
      const nomCol = findColByField("nom");
      const key =
        (codeClientCol && row[codeClientCol]) ||
        (siretCol && row[siretCol]) ||
        (nomCol && row[nomCol]) ||
        "";
      if (!key) continue;
      if (!clientMap[key]) {
        clientMap[key] = {
          codeClient: codeClientCol && row[codeClientCol] ? row[codeClientCol] : "",
          sites: [],
        };
        headers.forEach((col) => {
          const f = mapping[col];
          if (f && !f.startsWith("site_")) {
            clientMap[key][f] = row[col];
          }
        });
      }
      // Extraction brute du site
      const site = {};
      let hasSiteData = false;
      headers.forEach((col) => {
        const f = mapping[col];
        if (f && f.startsWith("site_")) {
          hasSiteData = true;
          site[f.replace("site_", "")] = row[col];
        }
      });
      if (hasSiteData) {
        clientMap[key].sites = clientMap[key].sites || [];
        clientMap[key].sites.push(normalizeSite(site, row));
      }
    }
    return Object.values(clientMap);
  };

  // --- Génération de code client unique AU DERNIER MOMENT, juste avant import ---
  const handleImport = () => {
    if (!headers.length) return;
    const clients = transformRows();
    if (clients.length === 0) {
      setError("Rien à importer.");
      return;
    }
    // Récupérer tous les codes déjà utilisés (base + import)
    let usedCodes = (existingClients || []).map(c => c.codeClient).filter(Boolean);
    clients.forEach(client => {
      // Générer code seulement si vide ou collision
      if (!client.codeClient || usedCodes.includes(client.codeClient)) {
        client.codeClient = generateCodeClient(client.nom || "", usedCodes);
      }
      usedCodes.push(client.codeClient);
    });
    onImport && onImport(clients, `(import structuré : ${clients.length} clients injectés)`);
    onClose();
  };

  const handleClose = () => {
    setImported([]); setHeaders([]); setMapping({});
    setError(""); setLoading(false); onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xl" fullWidth>
      <DialogTitle>Importer des clients (Excel, CSV, JSON)</DialogTitle>
      <DialogContent>
        <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
          <Button variant="contained" component="label" disabled={loading}>
            Sélectionner un fichier
            <input
              type="file"
              accept=".csv,.xlsx,.xls,.json"
              hidden
              onChange={handleFile}
            />
          </Button>
          {loading && <LinearProgress sx={{ flex: 1, my: "auto" }} />}
        </Stack>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {imported.length > 0 && (
          <>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              <b>{imported.length}</b> ligne(s) détectée(s) dans le fichier.<br />
              <small>
                <i>Vérifie l’aperçu et le mapping ci-dessous avant d’importer.<br />
                  <b>Chaque colonne</b> est affichée individuellement. Aucune fusion, aucun regroupement caché.</i>
              </small>
            </Typography>
            <Table size="small" sx={{ mb: 2 }}>
              <TableHead>
                <TableRow>
                  {headers.map((col) => (
                    <TableCell key={col}>
                      <Stack spacing={0.5}>
                        <b>{col}</b>
                        <Chip
                          size="small"
                          color={mapping[col] ? "primary" : "default"}
                          label={mapping[col] || "Ignoré"}
                          sx={{ minWidth: 80 }}
                        />
                        <select
                          style={{ width: "100%" }}
                          value={mapping[col] || ""}
                          onChange={(e) => handleMappingChange(col, e.target.value)}
                        >
                          <option value="">Ignorer</option>
                          {ALL_FIELDS.map((f) => (
                            <option value={f} key={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                      </Stack>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {imported.slice(0, 5).map((row, i) => (
                  <TableRow key={i}>
                    {headers.map((col) => (
                      <TableCell key={col}>
                        {Array.isArray(row[col])
                          ? row[col].join(", ")
                          : String(row[col] ?? "")}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Alert severity="info" sx={{ mb: 2 }}>
              <b>Info :</b> Toutes les colonnes sont mappables, structure compatible TMS, sites regroupés par client.<br />
              Pour chaque client, tous les sites (multi-rôles) sont importés dans le champ <b>sites[]</b>.<br />
              <b>Astuce :</b> Si un site coche plusieurs rôles (livraison, chargement, facturation...), cochez les colonnes booléennes correspondantes ou listez les rôles dans le type de site (ex : "livraison;chargement").
            </Alert>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Annuler</Button>
        <Button
          onClick={handleImport}
          variant="contained"
          disabled={!imported.length}
        >
          Importer
        </Button>
      </DialogActions>
    </Dialog>
  );
}
