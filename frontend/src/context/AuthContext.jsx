import React, { createContext, useContext, useEffect, useState } from "react";
import { api, setToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("hgbl_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .me()
      .then((data) => setDoctor(data.doctor))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(username, password) {
    const data = await api.login(username, password);
    setToken(data.token);
    setDoctor(data.doctor);
    return data.doctor;
  }

  async function register(payload) {
    const data = await api.register(payload);
    setToken(data.token);
    setDoctor(data.doctor);
    return data.doctor;
  }

  function logout() {
    setToken(null);
    setDoctor(null);
  }

  return (
    <AuthContext.Provider value={{ doctor, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
