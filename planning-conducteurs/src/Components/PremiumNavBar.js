import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Menu,
  MenuItem,
  Divider,
  ListItemIcon
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import EventNoteIcon from "@mui/icons-material/EventNote";
import PlaylistAddCheckIcon from "@mui/icons-material/PlaylistAddCheck";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import DirectionsBusFilledIcon from "@mui/icons-material/DirectionsBusFilled";
import BuildCircleIcon from "@mui/icons-material/BuildCircle";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
import EmojiObjectsIcon from "@mui/icons-material/EmojiObjects";
import ReceiptIcon from "@mui/icons-material/Receipt";
import BarChartIcon from "@mui/icons-material/BarChart";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import SettingsIcon from "@mui/icons-material/Settings";
import PersonIcon from "@mui/icons-material/Person";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import PlaylistAddIcon from "@mui/icons-material/PlaylistAdd";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import StorageIcon from "@mui/icons-material/Storage";
import GavelIcon from "@mui/icons-material/Gavel";
import SchoolIcon from "@mui/icons-material/School";
import GroupIcon from "@mui/icons-material/Group";
import IntegrationInstructionsIcon from "@mui/icons-material/IntegrationInstructions";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LogoutIcon from "@mui/icons-material/Logout";
import useNow from "../hooks/useNow";
import { supabase } from "../utils/supabaseClient";
import PropTypes from "prop-types";

PremiumNavBar.propTypes = {
  page: PropTypes.string,
  setPage: PropTypes.func,
  sousPage: PropTypes.string,
  setSousPage: PropTypes.func,
};
export default function PremiumNavBar({ setPage, setSousPage }) {
  const [anchorMenu, setAnchorMenu] = useState(null);
  const [currentMenu, setCurrentMenu] = useState("");

  // Horloge temps réel
  const now = useNow();
  const format = (date) => {
    return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };

  const openMenu = (event, menu) => {
    setAnchorMenu(event.currentTarget);
    setCurrentMenu(menu);
  };

  const closeMenu = () => {
    setAnchorMenu(null);
    setCurrentMenu("");
  };

  const nav = (newPage, newSousPage = "base") => {
    setPage(newPage);
    setSousPage(newSousPage);
    closeMenu();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  return (
    <AppBar
      position="static"
      sx={{
        background: "radial-gradient(circle at 60% 40%, #16222f 60%, #101823 100%)",
        boxShadow: 3,
        minHeight: 64,
        zIndex: 1201,
      }}
    >
      <Toolbar sx={{ minHeight: 64, display: "flex", alignItems: "center", px: 1 }}>
        {/* LOGO */}
        <Typography
          variant="h6"
          component="div"
          sx={{
            fontWeight: "bold",
            cursor: "pointer",
            letterSpacing: "0.04em",
            userSelect: "none",
            mr: 2
          }}
          onClick={() => nav("home")}
        >
          Axiofleet TMS
        </Typography>

        {/* MENUS */}
        <Box sx={{ display: "flex", alignItems: "center", flexGrow: 1 }}>
          {/* Menu Exploitation */}
          <Button color="inherit" onClick={(e) => openMenu(e, "exploitation")} endIcon={<ExpandMoreIcon />} sx={{ mx: 0.5, fontWeight: "bold" }}>
            Exploitation
          </Button>
          <Menu anchorEl={anchorMenu} open={currentMenu === "exploitation"} onClose={closeMenu}
            anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
            transformOrigin={{ vertical: "top", horizontal: "left" }}
          >
            <MenuItem onClick={() => nav("exploitation", "planning")}><EventNoteIcon sx={{ mr: 1 }} /> Planning</MenuItem>
            <MenuItem onClick={() => nav("exploitation", "tournees")}><PlaylistAddCheckIcon sx={{ mr: 1 }} /> Tournées</MenuItem>
            <MenuItem onClick={() => nav("conducteurs", "base")}><PeopleAltIcon sx={{ mr: 1 }} /> Conducteurs</MenuItem>
            <MenuItem onClick={() => nav("parc", "vehicules")}><DirectionsBusFilledIcon sx={{ mr: 1 }} /> Parc</MenuItem>
          </Menu>

          {/* Menu Atelier */}
          <Button color="inherit" onClick={(e) => openMenu(e, "atelier")} endIcon={<ExpandMoreIcon />} startIcon={<BuildCircleIcon />} sx={{ mx: 0.5, fontWeight: "bold" }}>
            Atelier
          </Button>
          <Menu anchorEl={anchorMenu} open={currentMenu === "atelier"} onClose={closeMenu}
            anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
            transformOrigin={{ vertical: "top", horizontal: "left" }}
          >
            <MenuItem onClick={() => nav("atelier", "planning")}><EventNoteIcon sx={{ mr: 1 }} /> Planning Atelier</MenuItem>
            <MenuItem onClick={() => nav("atelier", "operations")}><BuildCircleIcon sx={{ mr: 1 }} /> Opérations</MenuItem>
            <MenuItem onClick={() => nav("atelier", "immobilisations")}><AssignmentIndIcon sx={{ mr: 1 }} /> Immobilisations</MenuItem>
            <MenuItem onClick={() => nav("atelier", "stocks")}><StorageIcon sx={{ mr: 1 }} /> Pièces & Stocks</MenuItem>
            <MenuItem onClick={() => nav("atelier", "sinistres")}><WarningAmberIcon sx={{ mr: 1 }} /> Sinistres</MenuItem>
            <MenuItem onClick={() => nav("atelier", "fichesVehicules")}><DirectionsBusFilledIcon sx={{ mr: 1 }} /> Fiches Véhicules</MenuItem>
            <MenuItem onClick={() => nav("atelier", "documents")}><ReceiptIcon sx={{ mr: 1 }} /> Documents Atelier</MenuItem>
          </Menu>

          {/* Menu Commerce */}
          <Button color="inherit" onClick={(e) => openMenu(e, "commerce")} endIcon={<ExpandMoreIcon />} startIcon={<BusinessCenterIcon />} sx={{ mx: 0.5, fontWeight: "bold" }}>
            Commerce
          </Button>
          <Menu anchorEl={anchorMenu} open={currentMenu === "commerce"} onClose={closeMenu}
            anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
            transformOrigin={{ vertical: "top", horizontal: "left" }}
          >
            <MenuItem onClick={() => nav("clients", "base")}><GroupIcon sx={{ mr: 1 }} /> Clients</MenuItem>
            <MenuItem onClick={() => nav("commerce", "prospection")}><EmojiObjectsIcon sx={{ mr: 1 }} /> Prospection</MenuItem>
            <MenuItem onClick={() => nav("commerce", "contrats")}><GavelIcon sx={{ mr: 1 }} /> Contrats</MenuItem>
            <MenuItem onClick={() => nav("commerce", "offres")}><PlaylistAddIcon sx={{ mr: 1 }} /> Offres & Tarifs</MenuItem>
            <MenuItem onClick={() => nav("commerce", "relances")}><AssignmentIndIcon sx={{ mr: 1 }} /> Relances</MenuItem>
            <MenuItem onClick={() => nav("commerce", "opportunites")}><EmojiObjectsIcon sx={{ mr: 1 }} /> Opportunités</MenuItem>
          </Menu>

          {/* Menu Rentabilité */}
          <Button color="inherit" onClick={(e) => openMenu(e, "rentabilite")} endIcon={<ExpandMoreIcon />} startIcon={<BarChartIcon />} sx={{ mx: 0.5, fontWeight: "bold" }}>
            Rentabilité
          </Button>
          <Menu anchorEl={anchorMenu} open={currentMenu === "rentabilite"} onClose={closeMenu}
            anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
            transformOrigin={{ vertical: "top", horizontal: "left" }}
          >
            <MenuItem onClick={() => nav("rentabilite", "synthese")}><ShowChartIcon sx={{ mr: 1 }} /> Synthèse Globale</MenuItem>
            <MenuItem onClick={() => nav("rentabilite", "tournees")}><PlaylistAddCheckIcon sx={{ mr: 1 }} /> Par Tournée</MenuItem>
            <MenuItem onClick={() => nav("rentabilite", "vehicules")}><DirectionsBusFilledIcon sx={{ mr: 1 }} /> Par Véhicule</MenuItem>
            <MenuItem onClick={() => nav("rentabilite", "clients")}><GroupIcon sx={{ mr: 1 }} /> Par Client</MenuItem>
            <MenuItem onClick={() => nav("rentabilite", "comparatifs")}><CompareArrowsIcon sx={{ mr: 1 }} /> Comparatifs</MenuItem>
            <MenuItem onClick={() => nav("rentabilite", "reporting")}><ReceiptIcon sx={{ mr: 1 }} /> Exports & Reporting</MenuItem>
            <MenuItem onClick={() => nav("rentabilite", "alertes")}><WarningAmberIcon sx={{ mr: 1 }} /> Alertes Économiques</MenuItem>
          </Menu>

          {/* Facturation */}
          <Button color="inherit" onClick={(e) => openMenu(e, "facturation")} endIcon={<ExpandMoreIcon />} startIcon={<ReceiptIcon />} sx={{ mx: 0.5, fontWeight: "bold" }}>
            Facturation
          </Button>
          <Menu anchorEl={anchorMenu} open={currentMenu === "facturation"} onClose={closeMenu}
            anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
            transformOrigin={{ vertical: "top", horizontal: "left" }}
          >
            <MenuItem onClick={() => nav("facturation", "factures")}><ReceiptIcon sx={{ mr: 1 }} /> Factures</MenuItem>
            <MenuItem onClick={() => nav("facturation", "avoirs")}><ReceiptIcon sx={{ mr: 1 }} /> Avoirs</MenuItem>
            <MenuItem onClick={() => nav("facturation", "relances")}><AssignmentIndIcon sx={{ mr: 1 }} /> Relances</MenuItem>
          </Menu>

          {/* RH */}
          <Button color="inherit" onClick={(e) => openMenu(e, "rh")} endIcon={<ExpandMoreIcon />} startIcon={<PersonIcon />} sx={{ mx: 0.5, fontWeight: "bold" }}>
            RH
          </Button>
          <Menu anchorEl={anchorMenu} open={currentMenu === "rh"} onClose={closeMenu}
            anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
            transformOrigin={{ vertical: "top", horizontal: "left" }}
          >
            <MenuItem onClick={() => nav("rh", "personnel")}><PeopleAltIcon sx={{ mr: 1 }} /> Personnel</MenuItem>
            <MenuItem onClick={() => nav("rh", "absences")}><EventNoteIcon sx={{ mr: 1 }} /> Absences</MenuItem>
            <MenuItem onClick={() => nav("rh", "formations")}><SchoolIcon sx={{ mr: 1 }} /> Formations</MenuItem>
          </Menu>

          {/* Comptabilité */}
          <Button color="inherit" onClick={(e) => openMenu(e, "compta")} endIcon={<ExpandMoreIcon />} startIcon={<AccountBalanceIcon />} sx={{ mx: 0.5, fontWeight: "bold" }}>
            Comptabilité
          </Button>
          <Menu anchorEl={anchorMenu} open={currentMenu === "compta"} onClose={closeMenu}
            anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
            transformOrigin={{ vertical: "top", horizontal: "left" }}
          >
            <MenuItem onClick={() => nav("compta", "exports")}><AccountBalanceIcon sx={{ mr: 1 }} /> Exports Compta</MenuItem>
            <MenuItem onClick={() => nav("compta", "rapprochements")}><BarChartIcon sx={{ mr: 1 }} /> Rapprochements</MenuItem>
          </Menu>

          {/* Paramètres */}
          <Button color="inherit" onClick={(e) => openMenu(e, "parametres")} endIcon={<ExpandMoreIcon />} startIcon={<SettingsIcon />} sx={{ mx: 0.5, fontWeight: "bold" }}>
            Paramètres
          </Button>
          <Menu anchorEl={anchorMenu} open={currentMenu === "parametres"} onClose={closeMenu}
            anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
            transformOrigin={{ vertical: "top", horizontal: "left" }}
          >
            <MenuItem onClick={() => nav("parametres", "utilisateurs")}><PersonIcon sx={{ mr: 1 }} /> Utilisateurs</MenuItem>
            <MenuItem onClick={() => nav("parametres", "droits")}><SettingsIcon sx={{ mr: 1 }} /> Profils & droits</MenuItem>
            <MenuItem onClick={() => nav("parametres", "societe")}><BusinessCenterIcon sx={{ mr: 1 }} /> Société</MenuItem>
            <MenuItem onClick={() => nav("onboarding", "base")}>
              <BusinessCenterIcon sx={{ mr: 1 }} /> Profil société / Onboarding
            </MenuItem>
            <MenuItem onClick={() => nav("parametres", "integrations")}><IntegrationInstructionsIcon sx={{ mr: 1 }} /> Intégrations</MenuItem>
            <Divider sx={{ my: 1 }} />
            <MenuItem
              onClick={handleLogout}
              sx={{
                color: "#e53935",
                fontWeight: 700,
                "&:hover": { bgcolor: "#350909", color: "#fff" }
              }}
            >
              <ListItemIcon>
                <LogoutIcon sx={{ color: "#e53935" }} />
              </ListItemIcon>
              Déconnexion
            </MenuItem>
          </Menu>
        </Box>

        {/* HORLOGE À DROITE */}
        <Box
          sx={{
            bgcolor: "rgba(18,44,54,0.93)",
            color: "#17e6e2",
            borderRadius: 3,
            px: 2,
            py: 0.4,
            minWidth: 110,
            display: "flex",
            alignItems: "center",
            fontFamily: "Fira Mono, monospace",
            fontWeight: 600,
            letterSpacing: 1,
            fontSize: "1.05rem",
            boxShadow: 5,
            height: 34,
            ml: 2,
          }}
        >
          <AccessTimeIcon sx={{ fontSize: 20, mr: 1 }} />
          {format(now)}
        </Box>
      </Toolbar>
    </AppBar>
  );
}

