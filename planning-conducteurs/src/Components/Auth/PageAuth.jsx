// src/Components/Auth/PageAuth.jsx
import React, { useState } from "react";
import { Box, Button, TextField, Paper, Typography, Alert } from "@mui/material";
import { supabase } from "../../utils/supabaseClient";

export default function PageAuth({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);

  // Login standard
  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setError(error.message);
    } else {
      onLogin?.(data.user);
    }
  };

  // Reset mot de passe (envoi email)
  const handleForgotPassword = async () => {
    setError(null);
    setInfo(null);
    if (!email) {
      setError("Merci de renseigner votre email pour réinitialiser le mot de passe.");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) {
      setError(error.message);
    } else {
      setInfo("Un email de réinitialisation a été envoyé à " + email);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "#101625" }}>
      <Paper sx={{ p: 4, minWidth: 350 }}>
        <Typography variant="h5" gutterBottom>
          Connexion Axiofleet
        </Typography>
        <form onSubmit={handleLogin}>
          <TextField
            label="Email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={e => setEmail(e.target.value)}
            fullWidth
            margin="normal"
            required
          />
          <TextField
            label="Mot de passe"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            fullWidth
            margin="normal"
            required
          />
          {/* Bouton mot de passe oublié */}
          <Button
            color="secondary"
            sx={{ mt: 1, mb: 2, textTransform: "none" }}
            onClick={handleForgotPassword}
            type="button"
            fullWidth
          >
            Mot de passe oublié ?
          </Button>
          {/* Affichage erreurs/info */}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {info && (
            <Alert severity="info" sx={{ mb: 2 }}>
              {info}
            </Alert>
          )}
          <Button variant="contained" color="primary" type="submit" fullWidth sx={{ mt: 2 }}>
            Se connecter
          </Button>
        </form>
      </Paper>
    </Box>
  );
}
