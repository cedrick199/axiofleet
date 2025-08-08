import { Box, Typography } from "@mui/material";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import RouteIcon from "@mui/icons-material/AltRoute";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

const iconMap = {
  user: <DirectionsBusIcon sx={{ fontSize: 30 }} />,         // 38 → 30
  truck: <LocalShippingIcon sx={{ fontSize: 30 }} />,
  map: <RouteIcon sx={{ fontSize: 30 }} />,
  alert: <WarningAmberIcon sx={{ fontSize: 30 }} />,
};

export default function WidgetKPI({ label, value, icon = "user", color = "#3999cf" }) {
  return (
    <Box sx={{
      bgcolor: "rgba(22,32,47,0.96)",
      color,
      borderRadius: 4,
      minWidth: 112,           // 140 → 112
      minHeight: 96,           // 120 → 96
      boxShadow: 8,
      textAlign: "center",
      p: 1.6,                  // 2 → 1.6
      m: 1,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
    }}>
      <Box>{iconMap[icon]}</Box>
      <Typography variant="h4" fontWeight={900}>{value}</Typography>
      <Typography variant="subtitle2" color="#e6f0fa" sx={{ opacity: 0.86 }}>{label}</Typography>
    </Box>
  );
}
