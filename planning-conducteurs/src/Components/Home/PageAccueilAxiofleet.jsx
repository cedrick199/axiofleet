// src/Components/Home/PageAccueilAxiofleet.jsx
import React from "react";
import { Box, Grid } from "@mui/material";
import WidgetKPI from "./WidgetKPI";
import useNow from "../../hooks/useNow";

const COLORS = {
  bg: "#101823",
  card: "rgba(22, 34, 47, 0.98)",
  accent: "#39b2cf",
  kpiBlue: "#39b2cf",
  kpiGreen: "#21e6c1",
  kpiRed: "#ff3860",
  kpiGrey: "#95a5a6",
  textMain: "#e6f0fa",
  textSub: "#b0bed9",
};

export default function PageAccueilAxiofleet({
  conducteurs = [],
  vehicules = [],
  tournees = [],
  absences = [],
  alertes = [],
}) {
  // Données métiers
  const nbCond = conducteurs.length;
  const nbVeh = vehicules.length;
  const nbTourn = tournees.length;
  const nbAbs = absences.filter(a => a.type && a.type !== "Présent").length;
  const nbAlertes = alertes.length;

  // Horloge (non affichée, mais permet accès à l'heure partout)
  const now = useNow(1000);

  return (
    <Box
      sx={{
        minHeight: `calc(100vh - 64px)`,
        background: "radial-gradient(circle at 60% 40%, #16222f 60%, #101823 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        position: "relative",
        overflow: "hidden",
        pt: { xs: 2, md: 3 },
        pb: 2,
      }}
    >
      {/* LIGNE KPI */}
      <Box
        sx={{
          width: "100%",
          maxWidth: 800,
          display: "flex",
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "flex-start",
          gap: { xs: 1, md: 3 },
          mt: 2,
          mb: 1,
          zIndex: 2,
        }}
      >
        <Box sx={{ minWidth: 110, minHeight: 80, p: 0.5, flex: "1 1 0" }}>
          <WidgetKPI label="Conducteurs" value={nbCond} icon="user" color={COLORS.kpiBlue} fontSize="1.10rem" />
        </Box>
        <Box sx={{ minWidth: 110, minHeight: 80, p: 0.5, flex: "1 1 0" }}>
          <WidgetKPI label="Véhicules" value={nbVeh} icon="truck" color={COLORS.kpiGreen} fontSize="1.10rem" />
        </Box>
        <Box sx={{ minWidth: 110, minHeight: 80, p: 0.5, flex: "1 1 0" }}>
          <WidgetKPI label="Tournées" value={nbTourn} icon="map" color={COLORS.kpiBlue} fontSize="1.10rem" />
        </Box>
        <Box sx={{ minWidth: 110, minHeight: 80, p: 0.5, flex: "1 1 0" }}>
          <WidgetKPI
            label="Alertes"
            value={nbAlertes}
            icon="alert"
            color={nbAlertes > 0 ? COLORS.kpiRed : COLORS.kpiGrey}
            fontSize="1.10rem"
          />
        </Box>
        <Box sx={{ minWidth: 110, minHeight: 80, p: 0.5, flex: "1 1 0" }}>
          <WidgetKPI
            label="Absents"
            value={nbAbs}
            icon="user"
            color={nbAbs > 0 ? COLORS.kpiRed : COLORS.kpiGrey}
            fontSize="1.10rem"
          />
        </Box>
      </Box>

      {/* BACKGROUND LOGO FLOU */}
      <Box
        sx={{
          position: "fixed",
          top: "53%",
          left: "50%",
          transform: "translate(-50%, -45%)",
          width: { xs: 300, md: 400 },
          opacity: 0.17,
          zIndex: 0,
          filter: "blur(0.7px) brightness(1.23) drop-shadow(0 0 80px #39b2cfcc)",
          pointerEvents: "none",
          userSelect: "none",
          transition: "top 0.4s cubic-bezier(0.86,0,0.07,1)",
        }}
      >
        <img
          src="/logoA_axiofleet.png"
          alt=""
          style={{
            width: "100%",
            height: "auto",
            objectFit: "contain",
            filter: "drop-shadow(0 0 60px #39b2cf) saturate(1.15) brightness(1.14)",
          }}
          draggable={false}
        />
      </Box>
    </Box>
  );
}
