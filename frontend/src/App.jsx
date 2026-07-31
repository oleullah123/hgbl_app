import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import NewPatientPage from "./pages/NewPatientPage";
import VisitPage from "./pages/VisitPage";
import PrescriptionPage from "./pages/PrescriptionPage";
import DoctorsPage from "./pages/DoctorsPage";

function RequireAuth({ children }) {
  const { doctor, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[13px] text-[#9AA6A3]">
        লোড হচ্ছে...
      </div>
    );
  }
  if (!doctor) return <Navigate to="/login" replace />;
  return children;
}

function RequireAdmin({ children }) {
  const { doctor, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[13px] text-[#9AA6A3]">
        লোড হচ্ছে...
      </div>
    );
  }
  if (!doctor) return <Navigate to="/login" replace />;
  if (!doctor.isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  const { doctor, loading } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={!loading && doctor ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />
      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <DashboardPage />
          </RequireAuth>
        }
      />
      <Route
        path="/patients/new"
        element={
          <RequireAuth>
            <NewPatientPage />
          </RequireAuth>
        }
      />
      <Route
        path="/visit/:patientId"
        element={
          <RequireAuth>
            <VisitPage />
          </RequireAuth>
        }
      />
      <Route
        path="/prescription/:visitId"
        element={
          <RequireAuth>
            <PrescriptionPage />
          </RequireAuth>
        }
      />
      <Route
        path="/doctors"
        element={
          <RequireAdmin>
            <DoctorsPage />
          </RequireAdmin>
        }
      />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
