import React, { useEffect, useState } from "react";
import { Container, Paper, Stack, Typography, Button, CircularProgress, Alert } from "@mui/material";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

export default function DashboardPage() {
  const { user, logout, isAuthenticated, fetchProtectedData } = useAuth();
  const navigate = useNavigate();
  const [protectedData, setProtectedData] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [errorData, setErrorData] = useState(null);

  // Proteger la ruta: redirigir si no está autenticado
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Cargar datos protegidos
  useEffect(() => {
    const loadProtectedData = async () => {
      if (!isAuthenticated) return;
      
      setLoadingData(true);
      setErrorData(null);
      
      try {
        const result = await fetchProtectedData();
        if (result.success) {
          setProtectedData(result.data);
        } else {
          setErrorData(result.error || "Error al cargar datos protegidos");
        }
      } catch (err) {
        setErrorData(err.message || "Error al cargar datos protegidos");
      } finally {
        setLoadingData(false);
      }
    };

    if (isAuthenticated) {
      loadProtectedData();
    }
  }, [isAuthenticated, fetchProtectedData]);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  // Evitar parpadeo mientras verifica autenticación
  if (!isAuthenticated) return null;

  return (
    <Container maxWidth="md" sx={{ mt: 8 }}>
      <Paper elevation={2} sx={{ p: 4, borderRadius: 2 }}>
        <Stack spacing={2}>
          <Typography variant="h5" sx={{ fontWeight: 600 }}>
            Bienvenido{user?.email ? `, ${user.email}` : ""} 👋
          </Typography>
          <Typography color="text.secondary">
            Estás en el panel de control.
          </Typography>
          
          {user && (
            <Typography variant="body2" color="text.secondary">
              ID: {user.id}
            </Typography>
          )}

          {/* Datos protegidos */}
          <Stack spacing={2} sx={{ mt: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 500 }}>
              Datos Protegidos
            </Typography>
            
            {loadingData && (
              <Stack direction="row" spacing={2} alignItems="center">
                <CircularProgress size={20} />
                <Typography variant="body2" color="text.secondary">
                  Cargando datos protegidos...
                </Typography>
              </Stack>
            )}
            
            {errorData && (
              <Alert severity="error">{errorData}</Alert>
            )}
            
            {protectedData && !loadingData && (
              <Paper variant="outlined" sx={{ p: 2, bgcolor: "background.default" }}>
                <Stack spacing={1}>
                  <Typography variant="body2" color="text.secondary">
                    Información obtenida del endpoint protegido:
                  </Typography>
                  <Typography variant="body1">
                    <strong>Email:</strong> {protectedData.email}
                  </Typography>
                  <Typography variant="body1">
                    <strong>ID:</strong> {protectedData.id}
                  </Typography>
                </Stack>
              </Paper>
            )}
          </Stack>

          <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
            <Button variant="outlined" color="error" onClick={handleLogout}>
              Cerrar sesión
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
}