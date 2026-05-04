import { Route, Routes } from "react-router-dom";

import Dashboard from "../pages/Dashboard";
import Customers from "../pages/Customers";
import Services from "../pages/Services";
import Appointments from "../pages/Appointments";
import Invoices from "../pages/Invoices";
import Users from "../pages/Users";
import ReportDashboard from "../pages/ReportDashboard";
import Profile from "../pages/Profile";

import RoleRoute from "./RoleRoute";
import Settings from "../pages/Settings";
import MembershipManager from "../pages/MembershipManager";
import ProductAdmin from "../pages/Product";

export default function AppRoutes() {
  return (
    <Routes>
      <Route index element={<Dashboard />} />

      <Route
        path="users"
        element={
          <RoleRoute allow={["admin"]}>
            <Users />
          </RoleRoute>
        }
      />

      <Route
        path="customers"
        element={
          <RoleRoute allow={["admin", "staff"]}>
            <Customers />
          </RoleRoute>
        }
      />
      <Route
        path="products"
        element={
          <RoleRoute allow={["admin", "staff"]}>
            <ProductAdmin />
          </RoleRoute>
        }
      />
      <Route path="services" element={<Services />} />
      <Route path="appointments" element={<Appointments />} />
      <Route path="invoices" element={<Invoices />} />

      <Route
        path="report"
        element={
          <RoleRoute allow={["admin"]}>
            <ReportDashboard />
          </RoleRoute>
        }
      />
        <Route
        path="settings"
        element={
          <RoleRoute allow={["admin"]}>
            <Settings />
          </RoleRoute>
        }
      />
       <Route
        path="membership"
        element={
          <RoleRoute allow={["admin"]}>
            <MembershipManager />
          </RoleRoute>
        }
      />
      <Route path="profile" element={<Profile />} />
    </Routes>
  );
}
