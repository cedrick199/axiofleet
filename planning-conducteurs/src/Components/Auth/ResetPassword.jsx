// src/Components/Auth/ResetPassword.jsx
import React, { useState, useEffect } from "react";
import { supabase } from "../../utils/supabaseClient";
import { useSearchParams, useLocation, useNavigate } from "react-router-dom";
import { Box, Button, TextField, Paper, Typography, Alert } from "@mui/material";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  // Extraction universelle du token (query, hash, etc.)
  function extractToken() {
    const sp = new URLSearchParams(location.search || window.location.search);
    let token = sp.get("access_token") || sp.get("token") || sp.get("otp");
    let type = sp.get("type");
    // Si rien, on regarde dans le hash (#)
    if (!token) {
      const hash = location.hash || window.location.hash;
      if (hash) {
        const hashParams = new URLSearchParams(hash.replace(/^#\/?/, ""));
        token = hashParams.get("access_token") || hashParams.get("token") || hashParams.get("otp");
        type = hashParams.get("type");
      }
    }
    return { token, type };
  }

  const { token, type } = extractToken();

  useEffect(() => {
    if (!token) {
      setError("Lien de réinitialisation invalide ou expiré.");
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    // On utilise le token de session actif (utilisateur déjà "loggué" via le lien Supabase)
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setError("Erreur lors de la mise à jour du mot de passe : " + error.message);
    } else {
      setMessage("Mot de passe mis à jour avec succès. Vous pouvez maintenant vous connecter.");
      setTimeout(() => navigate("/"), 3000);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "#101625" }}>
      <Paper sx={{ p: 4, minWidth: 350 }}>
        <Typography variant="h5" gutterBottom>Réinitialisation du mot de passe</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}
        {!error && !message && (
          <form onSubmit={handleSubmit}>
            <TextField
              label="Nouveau mot de passe"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              margin="normal"
              required
              autoFocus
            />
            <TextField
              label="Confirmez le mot de passe"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              fullWidth
              margin="normal"
              required
            />
            <Button variant="contained" color="primary" type="submit" fullWidth sx={{ mt: 2 }}>
              Mettre à jour
            </Button>
          </form>
        )}
      </Paper>
    </Box>
  );
}
