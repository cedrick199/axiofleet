import React, { useEffect, useState } from "react";
import { Box, Typography, Chip, CircularProgress, Link, List, ListItem, Alert } from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import InfoIcon from "@mui/icons-material/Info";
import useNow from "../../hooks/useNow"

// Source : Flux RSS FranceRoutes (transport routier FR) ou autre flux RSS transport
const RSS_URL = "https://www.franceroutes.fr/feed/";

export default function WidgetActuTRM() {
  const [actus, setActus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Utilisation d'une passerelle RSS2JSON gratuite (limité à 10 requêtes/min) :
    const url = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(RSS_URL)}`;

    async function fetchActus() {
      setLoading(true);
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error("Erreur lors du chargement du flux TRM");
        const data = await res.json();
        if (data.status === "ok" && data.items) {
          setActus(data.items.slice(0, 5));
          setError("");
        } else {
          setError("Aucune actualité trouvée.");
        }
      } catch (e) {
        setError("Impossible de charger les actualités TRM.");
      }
      setLoading(false);
    }
    fetchActus();
    const interval = setInterval(fetchActus, 1800000); // Refresh toutes les 30 min
    return () => clearInterval(interval);
  }, []);

  return (
    <Box
      sx={{
        bgcolor: "#181e28",
        color: "#fff",
        p: 2,
        borderRadius: 3,
        boxShadow: 4,
        minWidth: 340,
        maxWidth: 460,
        mb: 2,
      }}
    >
      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1, display: "flex", alignItems: "center" }}>
        <TrendingUpIcon sx={{ mr: 1 }} /> Fil d’actualité TRM
      </Typography>
      {loading && <CircularProgress color="info" />}
      {error && <Alert severity="error">{error}</Alert>}
      {!loading && actus.length > 0 && (
        <List dense sx={{ py: 0 }}>
          {actus.map((item, i) => (
            <ListItem key={item.link} sx={{ py: 0.5, px: 0 }}>
              <Chip
                icon={<InfoIcon sx={{ color: "#2196f3" }} />}
                label={item.categories[0] || "TRM"}
                size="small"
                sx={{
                  minWidth: 80,
                  bgcolor: "#232e3d",
                  color: "#90caf9",
                  fontWeight: 600,
                  mr: 1,
                  textTransform: "capitalize",
                }}
              />
              <Link href={item.link} target="_blank" rel="noopener" sx={{ color: "#fff", fontWeight: 500 }}>
                {item.title}
              </Link>
              <Typography variant="caption" sx={{ ml: 1, color: "#aaa" }}>
                {new Date(item.pubDate).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })}
              </Typography>
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
}
