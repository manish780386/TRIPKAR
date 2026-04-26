import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar         from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PaywallModal   from "./components/PaywallModal.jsx";
import HomePage       from "./pages/HomePage.jsx";
import LoginPage      from "./pages/LoginPage.jsx";
import RegisterPage   from "./pages/RegisterPage.jsx";
import ChatPage       from "./pages/ChatPage.jsx";
import DashboardPage  from "./pages/DashboardPage.jsx";
import TripDetailPage from "./pages/TripDetailPage.jsx";

function WithNav({ children }) {
  return <><Navbar /><div className="pt-16">{children}</div></>;
}

export default function App() {
  return (
    <BrowserRouter>
      {/* Global paywall modal — lives outside routes so always visible */}
      <PaywallModal />

      <Toaster position="top-right" toastOptions={{
        style: { background: "#131d17", color: "#f0f5f2", border: "1px solid #1e2e24", borderRadius: "12px", fontSize: "13px" },
        success: { iconTheme: { primary: "#3dffa0", secondary: "#0a0f0d" } },
        error:   { iconTheme: { primary: "#ff6b35", secondary: "#0a0f0d" } },
      }} />

      <Routes>
        <Route path="/"         element={<WithNav><HomePage /></WithNav>} />
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<WithNav><DashboardPage /></WithNav>} />
          <Route path="/chat"      element={<WithNav><ChatPage /></WithNav>} />
          <Route path="/trip/:id"  element={<WithNav><TripDetailPage /></WithNav>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}