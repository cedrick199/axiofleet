// src/Components/Home/WidgetTraffic.jsx
import React, { useEffect, useState } from "react";
import { Box, Typography, Chip, CircularProgress, Alert } from "@mui/material";

const HERE_API_KEY = "OBlxYfZqiBRNSleN-9Xa0ndePGGHKdp5C97J8KTVGmo"; // Remplace par ta clé si besoin
const TOULOUSE_BBOX = "1.28,43.54,1.55,43.67"; // Toulouse et agglo

export default function WidgetTraffic() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchTraffic() {
      setLoading(true);
      try {
        const url = `https://traffic.ls.hereapi.com/traffic/6.3/incidents.json?bbox=${TOULOUSE_BBOX}&criticality=major&apiKey=${HERE_API_KEY}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Erreur API");
        const data = await res.json();
        const allIncidents = data.TRAFFIC_ITEMS?.TRAFFIC_ITEM ?? [];
        setIncidents(allIncidents);
        setError("");
      } catch (err) {
        setError("Impossible de récupérer le trafic live.");
        setIncidents([]);
      }
      setLoading(false);
    }
    fetchTraffic();
    // Refresh auto toutes les 3 min
    const interval = setInterval(fetchTraffic, 180000);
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
        maxWidth: 520,
        mb: 2,
      }}
    >
      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
        🚦 Trafic en temps réel – Toulouse
      </Typography>
      {loading && <CircularProgress color="info" />}
      {error && <Alert severity="error">{error}</Alert>}
      {!loading && incidents.length === 0 && !error && (
        <Typography>Aucune perturbation majeure détectée.</Typography>
      )}
      {!loading &&
        incidents.map((incident, idx) => (
          <Box key={idx} sx={{ mb: 1 }}>
            <Chip
              color="error"
              size="small"
              label={incident.CRITICALITY?.description || "Incident"}
              sx={{ mr: 1 }}
            />
            <Typography component="span" sx={{ fontWeight: 500 }}>
              {incident.TRAFFIC_ITEM_DESCRIPTION?.[0]?.value || "Incident signalé"}
            </Typography>
          </Box>
        ))}
    </Box>
  );
}
