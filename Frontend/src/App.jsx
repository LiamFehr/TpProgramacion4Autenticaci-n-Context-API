import React from "react";
import { createBrowserRouter, RouterProvider, redirect } from "react-router-dom";
import LoginPage from "./pages/Login";
import DashboardPage from "./pages/dashboard";
import RegisterPage from "./pages/Register.jsx";
import LogoutPage from "./pages/Logout.jsx";

console.log("App.jsx using LogoutPage import:", typeof LogoutPage);

function protectedLoader() {
  const token = localStorage.getItem("authToken");
  if (!token) throw redirect("/login");
  return null;
}

const router = createBrowserRouter([
  { path: "/", element: <LoginPage /> },
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
  { path: "/logout", element: <LogoutPage /> },
  { path: "/dashboard", element: <DashboardPage />, loader: protectedLoader }
]);

export default function App() {
  return <RouterProvider router={router} />;
}