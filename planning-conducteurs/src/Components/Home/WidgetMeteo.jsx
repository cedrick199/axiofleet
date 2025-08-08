import React, { useEffect, useState } from "react";
import { Box, Typography, Chip, CircularProgress, Alert } from "@mui/material";
import WbSunnyIcon from "@mui/icons-material/WbSunny";
import CloudIcon from "@mui/icons-material/Cloud";
import OpacityIcon from "@mui/icons-material/Opacity";
import AirIcon from "@mui/icons-material/Air";

// Clé API OpenWeatherMap gratuite
const API_KEY = "86ae756b658ba65bc5759e741fc1a920";
const VILLE = "Toulouse";
const PAYS = "FR";

function weatherIcon(code) {
  if (code.startsWith("2")) return <CloudIcon sx={{ color: "#aabfff" }} />; // orage
  if (code.startsWith("3") || code.startsWith("5")) return <OpacityIcon sx={{ color: "#76a7fa" }} />; // pluie
  if (code.startsWith("6")) return <CloudIcon sx={{ color: "#e1e1e1" }} />; // neige
  if (code.startsWith("8")) return <WbSunnyIcon sx={{ color: "#ffe082" }} />; // ciel clair/nuage
  return <WbSunnyIcon />;
}

export default function WidgetMeteo() {
  const [meteo, setMeteo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchMeteo() {
      setLoading(true);
      try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${VILLE},${PAYS}&appid=${API_KEY}&units=metric&lang=fr`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Erreur API météo");
        const data = await res.json();
        setMeteo(data);
        setError("");
      } catch (e) {
        setError("Impossible de récupérer la météo.");
      }
      setLoading(false);
    }
    fetchMeteo();
    const interval = setInterval(fetchMeteo, 900000); // toutes les 15 min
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
        maxWidth: 420,
        mb: 2,
      }}
    >
      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
        🌦️ Météo – Toulouse
      </Typography>
      {loading && <CircularProgress color="info" />}
      {error && <Alert severity="error">{error}</Alert>}
      {!loading && meteo && (
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
            {weatherIcon(meteo.weather[0].icon)}
            <Typography sx={{ fontSize: 34, fontWeight: 600, ml: 1 }}>
              {Math.round(meteo.main.temp)}°C
            </Typography>
            <Chip
              label={meteo.weather[0].description}
              size="small"
              sx={{
                ml: 2,
                bgcolor: "#232e3d",
                color: "#90caf9",
                textTransform: "capitalize",
                fontWeight: 500,
              }}
            />
          </Box>
          <Box sx={{ display: "flex", gap: 3 }}>
            <Typography>
              💧 {meteo.main.humidity}% <span style={{ fontSize: 12 }}>humidité</span>
            </Typography>
            <Typography>
              <AirIcon sx={{ fontSize: 18, mb: "-4px" }} /> {Math.round(meteo.wind.speed)} km/h
              <span style={{ fontSize: 12 }}> vent</span>
            </Typography>
            <Typography>
              Ressentie : <b>{Math.round(meteo.main.feels_like)}°C</b>
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
}
