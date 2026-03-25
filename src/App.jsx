import { Navigate, Route, Routes } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import RoleRoute from "./components/auth/RoleRoute";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import UsersPage from "./pages/UsersPage";
import DepartmentsPage from "./pages/DepartmentsPage";
import SubjectsPage from "./pages/SubjectsPage";
import LaboratoriesPage from "./pages/LaboratoriesPage";
import EquipmentPage from "./pages/EquipmentPage";
import RolesPage from "./pages/RolesPage";
import NotFoundPage from "./pages/NotFoundPage";
import { restoreSession } from "./features/auth/authSlice";

export default function App() {
  const dispatch = useDispatch();
  const { token, isReady } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (!isReady) {
    return <div className="page-loader">Chargement...</div>;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={token ? <Navigate to="/" replace /> : <LoginPage />}
      />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/departments" element={<DepartmentsPage />} />
        <Route path="/subjects" element={<SubjectsPage />} />
        <Route path="/laboratories" element={<LaboratoriesPage />} />
        <Route path="/equipment" element={<EquipmentPage />} />
        <Route
          path="/roles"
          element={
            <RoleRoute allowedRoles={["admin"]}>
              <RolesPage />
            </RoleRoute>
          }
        />
      </Route>

      <Route
        path="*"
        element={<NotFoundPage defaultPath={token ? "/" : "/login"} />}
      />
    </Routes>
  );
}
