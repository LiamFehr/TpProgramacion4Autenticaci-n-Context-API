import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box, Button, Container, Paper, Stack,
  TextField, Typography, Alert, Link
} from "@mui/material";
import { register as apiRegister } from "../services/api.js";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    password: "",
    confirm: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    // Validaciones
    if (!form.email.trim() || !form.password || !form.confirm) {
      return setError("Completá todos los campos");
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      return setError("Email inválido");
    }
    if (form.password.length < 6) {
      return setError("La contraseña debe tener al menos 6 caracteres");
    }
    if (form.password !== form.confirm) {
      return setError("Las contraseñas no coinciden");
    }

    setSubmitting(true);

    try {
      await apiRegister(form.email.trim(), form.password);

      setSuccess(true);
      setSubmitting(false);

      // Redirige a login tras 2 segundos
      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 2000);

    } catch (err) {
      setSubmitting(false);
      setError(err.message || "Error al registrar. Intentá de nuevo.");
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Typography variant="h4" align="center" sx={{ fontWeight: 600, mb: 1 }}>
          Crear cuenta
        </Typography>
        <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
          Completá tus datos para registrarte
        </Typography>

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={2.5}>
            <TextField
              name="email"
              label="Email"
              type="email"
              value={form.email}
              onChange={handleChange}
              disabled={submitting || success}
              autoComplete="email"
              fullWidth
              required
            />
            <TextField
              name="password"
              label="Contraseña"
              type="password"
              value={form.password}
              onChange={handleChange}
              disabled={submitting || success}
              autoComplete="new-password"
              fullWidth
              required
            />
            <TextField
              name="confirm"
              label="Confirmar contraseña"
              type="password"
              value={form.confirm}
              onChange={handleChange}
              disabled={submitting || success}
              autoComplete="new-password"
              fullWidth
              required
            />

            {error && <Alert severity="error">{error}</Alert>}
            {success && (
              <Alert severity="success">
                ¡Registro exitoso! Redirigiendo al login...
              </Alert>
            )}

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={submitting || success}
              fullWidth
              sx={{ py: 1.5, textTransform: "none", fontSize: "1rem" }}
            >
              {submitting ? "Registrando..." : success ? "¡Registrado!" : "Registrarme"}
            </Button>
          </Stack>
        </Box>

        <Box sx={{ mt: 3, textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            ¿Ya tenés cuenta?{" "}
            <Link
              component="button"
              variant="body2"
              onClick={() => navigate("/login")}
              disabled={submitting || success}
              sx={{
                cursor: submitting || success ? "default" : "pointer",
                textDecoration: "none",
                "&:hover": { textDecoration: "underline" }
              }}
            >
              Iniciá sesión
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}