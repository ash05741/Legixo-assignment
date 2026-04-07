import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { getRole, setRole } from "../services/api";
import type { UserRole } from "../types";

const Layout: React.FC = () => {
  const [role, setCurrentRole] = useState<UserRole>(getRole());
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    setCurrentRole(newRole);
  };

  return (
    <div className="app-layout">
      {/* Mobile toggle */}
      <button
        className="mobile-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle menu"
      >
        ☰
      </button>

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">L</div>
          <h1>Legixo</h1>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
            onClick={() => setSidebarOpen(false)}
          >
            <span className="icon">📊</span>
            Dashboard
          </NavLink>
          <NavLink
            to="/cases"
            className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
            onClick={() => setSidebarOpen(false)}
          >
            <span className="icon">📁</span>
            Cases
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginBottom: "0.5rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>
            Role
          </div>
          <div className="role-switcher">
            <button
              className={`role-btn ${role === "Admin" ? "active" : ""}`}
              onClick={() => handleRoleChange("Admin")}
            >
              Admin
            </button>
            <button
              className={`role-btn ${role === "Intern" ? "active" : ""}`}
              onClick={() => handleRoleChange("Intern")}
            >
              Intern
            </button>
          </div>
        </div>
      </aside>

      {/* Main content area */}
      <main className="main-content">
        <Outlet />
      </main>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 50,
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;
