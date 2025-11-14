// src/pages/Login.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  Box, Button, Container, Paper, Stack,
  TextField, Typography, Alert, Link
} from "@mui/material";

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, login, loading } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const res = await login(form.email, form.password);
    console.log("Login: resultado:", res);
    if (!res?.success) {
      setError(res?.error || "Error de autenticación");
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Typography variant="h4" align="center" sx={{ fontWeight: 600, mb: 1 }}>
          Iniciar Sesión
        </Typography>
        <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
          Ingresá tus credenciales para acceder
        </Typography>

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={2.5}>
            <TextField
              name="email"
              label="Email"
              type="email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              fullWidth
              required
              disabled={loading}
            />
            <TextField
              name="password"
              label="Contraseña"
              type="password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              fullWidth
              required
              disabled={loading}
            />

            {error && <Alert severity="error">{error}</Alert>}

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              fullWidth
              sx={{ py: 1.5, textTransform: "none", fontSize: "1rem" }}
            >
              {loading ? "Ingresando..." : "Ingresar"}
            </Button>
          </Stack>
        </Box>

        <Box sx={{ mt: 3, textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            ¿No tenés cuenta?{" "}
            <Link component={RouterLink} to="/register">
              Registrate acá
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}