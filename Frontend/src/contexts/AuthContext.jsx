import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { login as apiLogin, getMe } from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Verificar token al cargar la app
  useEffect(() => {
    const verifyToken = async () => {
      try {
        const storedToken = localStorage.getItem("authToken");
        if (storedToken) {
          // Verificar que el token sea válido llamando a /me
          try {
            const userData = await getMe(storedToken);
            setToken(storedToken);
            setUser(userData);
          } catch (err) {
            // Token inválido o expirado
            console.warn("Token inválido, limpiando sesión:", err);
            localStorage.removeItem("authToken");
            localStorage.removeItem("authUser");
          }
        }
      } catch (err) {
        console.error("Error al verificar sesión:", err);
        localStorage.removeItem("authToken");
        localStorage.removeItem("authUser");
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, []);

  const login = async (email, password) => {
    setError(null);
    setIsLoading(true);
    console.log("AuthContext: iniciando login con", email);
    
    try {
      const response = await apiLogin(email, password);
      const { access_token } = response;
      
      // Obtener información del usuario con el token
      const userData = await getMe(access_token);
      
      setToken(access_token);
      setUser(userData);
      localStorage.setItem("authToken", access_token);
      localStorage.setItem("authUser", JSON.stringify(userData));
      
      console.log("AuthContext: login exitoso", userData);
      return { success: true, user: userData };
    } catch (err) {
      const errorMsg = err.message || "Error al iniciar sesión";
      setError(errorMsg);
      console.warn("AuthContext: login fallido -", errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    console.log("AuthContext: cerrando sesión");
    setToken(null);
    setUser(null);
    setError(null);
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
  };

  const fetchProtectedData = async () => {
    if (!token) {
      return { success: false, error: "No hay token" };
    }
    try {
      const userData = await getMe(token);
      return { 
        success: true, 
        data: userData 
      };
    } catch (err) {
      console.error("Error al obtener datos protegidos:", err);
      return { 
        success: false, 
        error: err.message || "Error al obtener datos" 
      };
    }
  };

  const value = useMemo(
    () => ({
      user,
      token,
      loading: loading || isLoading,
      error,
      isAuthenticated: !!user && !!token,
      login,
      logout,
      fetchProtectedData,
    }),
    [user, token, loading, isLoading, error]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
};