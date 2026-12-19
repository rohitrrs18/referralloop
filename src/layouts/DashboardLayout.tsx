import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  ClipboardPlus,
  LayoutDashboard,
  LogOut,
  Menu,
  QrCode,
  Settings,
  ShieldCheck,
  X,
  Building2,
  FileText,
  Bell,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/authService';

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
}

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await authService.signOut();
    navigate('/login');
  };

  const navItems: NavItem[] = [];
  if (profile?.role === 'clinic') {
    navItems.push(
      { to: '/clinic', label: 'Dashboard', icon: <LayoutDashboard size={17} /> },
      { to: '/clinic/referrals/new', label: 'New Referral', icon: <ClipboardPlus size={17} /> },
      { to: '/clinic/analytics', label: 'Analytics', icon: <BarChart3 size={17} /> },
      { to: '/clinic/alerts', label: 'Alerts', icon: <Bell size={17} /> },
      { to: '/scan', label: 'QR Scan', icon: <QrCode size={17} /> }
    );
  } else if (profile?.role === 'hospital') {
    navItems.push(
      { to: '/hospital', label: 'Dashboard', icon: <LayoutDashboard size={17} /> },
      { to: '/hospital/analytics', label: 'Analytics', icon: <BarChart3 size={17} /> },
      { to: '/hospital/alerts', label: 'Alerts', icon: <Bell size={17} /> },
      { to: '/scan', label: 'QR Scan', icon: <QrCode size={17} /> }
    );
  } else if (profile?.role === 'admin') {
    navItems.push(
      { to: '/admin', label: 'Overview', icon: <LayoutDashboard size={17} /> },
      { to: '/admin/facilities', label: 'Facilities', icon: <Building2 size={17} /> },
      { to: '/admin/referrals', label: 'All Referrals', icon: <FileText size={17} /> },
      { to: '/admin/alerts', label: 'Alerts', icon: <Bell size={17} /> },
      { to: '/admin/analytics', label: 'Analytics', icon: <BarChart3 size={17} /> }
    );
  }

  const roleLabel =
    profile?.role === 'clinic'
      ? 'Referring Clinic'
      : profile?.role === 'hospital'
      ? 'Receiving Hospital'
      : profile?.role === 'admin'
      ? 'Administrator'
      : '';

  const roleAccent =
    profile?.role === 'clinic'
      ? '#14b8a6'
      : profile?.role === 'hospital'
      ? '#3b82f6'
      : profile?.role === 'admin'
      ? '#a855f7'
      : '#94a3b8';

  const isRootPath =
    profile?.role === 'clinic'
      ? '/clinic'
      : profile?.role === 'hospital'
      ? '/hospital'
      : '/admin';

  const initials = profile?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() ?? '?';

  const renderNav = (onNavigate?: () => void) => (
    <nav className="dl-nav">
      <span className="dl-nav-section">Menu</span>
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === isRootPath}
          onClick={onNavigate}
          className={({ isActive }) =>
            `dl-nav-item ${isActive ? 'dl-nav-item-active' : ''}`
          }
        >
          <span className="dl-nav-icon">{item.icon}</span>
          <span className="dl-nav-label">{item.label}</span>
          <ChevronRight size={14} className="dl-nav-chevron" />
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="dl-shell">
      <style>{`
        /* ============================================================
           SHELL
           ============================================================ */
        .dl-shell {
          min-height: 100vh;
          display: flex;
          background: #f8fafc;
          color: #0f172a;
          -webkit-font-smoothing: antialiased;
        }

        /* ============================================================
           SIDEBAR (desktop) — LIGHT with corner gradient
           ============================================================ */
        .dl-sidebar {
          display: none;
          position: fixed;
          inset: 0 auto 0 0;
          width: 16.5rem;
          z-index: 30;
          padding: 0.875rem;
          flex-direction: column;
          gap: 0.75rem;
          background: #f8fafc;
        }
        @media (min-width: 1024px) {
          .dl-sidebar { display: flex; }
        }
        .dl-sidebar-card {
          position: relative;
          overflow: hidden;
          flex: 1;
          display: flex;
          flex-direction: column;
          border-radius: 1.25rem;
          background: #ffffff;
          color: #0f172a;
          border: 1px solid #e2e8f0;
          box-shadow:
            0 18px 36px -18px rgba(15, 23, 42, 0.12),
            0 4px 12px -4px rgba(15, 23, 42, 0.06);
        }
        /* Subtle grid texture */
        .dl-sidebar-card::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(15, 23, 42, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(15, 23, 42, 0.03) 1px, transparent 1px);
          background-size: 44px 44px;
          mask-image: radial-gradient(90% 60% at 30% 20%, black, transparent 100%);
          -webkit-mask-image: radial-gradient(90% 60% at 30% 20%, black, transparent 100%);
          pointer-events: none;
        }
        /* Corner gradient glow — teal */
        .dl-sidebar-glow {
          position: absolute;
          top: -6rem;
          right: -5rem;
          width: 16rem;
          height: 16rem;
          border-radius: 9999px;
          background: radial-gradient(circle, rgba(20, 184, 166, 0.28) 0%, rgba(20, 184, 166, 0.08) 45%, transparent 70%);
          filter: blur(40px);
          pointer-events: none;
        }
        /* Second subtle warm glow bottom-left */
        .dl-sidebar-glow-2 {
          position: absolute;
          bottom: -7rem;
          left: -6rem;
          width: 14rem;
          height: 14rem;
          border-radius: 9999px;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.16) 0%, transparent 70%);
          filter: blur(50px);
          pointer-events: none;
        }

        /* ---------- Brand ---------- */
        .dl-brand {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          gap: 0.625rem;
          padding: 1.125rem 1.25rem 0.875rem;
          text-decoration: none;
          color: #0f172a;
        }
        .dl-brand-logo {
          width: 2.125rem;
          height: 2.125rem;
          border-radius: 0.625rem;
          background: linear-gradient(135deg, #14b8a6, #0d9488);
          border: 1px solid rgba(20, 184, 166, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 4px 10px -2px rgba(20, 184, 166, 0.35);
        }
        .dl-brand-logo svg { color: #ffffff; }
        .dl-brand-text { min-width: 0; }
        .dl-brand-name {
          font-size: 0.9375rem;
          font-weight: 700;
          letter-spacing: -0.02em;
          line-height: 1.2;
          color: #0f172a;
        }
        .dl-brand-sub {
          font-size: 0.6875rem;
          color: #64748b;
          line-height: 1.2;
          margin-top: 0.125rem;
        }

        /* ---------- Role pill ---------- */
        .dl-role-pill {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin: 0 1rem 0.75rem;
          padding: 0.5rem 0.75rem;
          border-radius: 0.625rem;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          font-size: 0.6875rem;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #475569;
        }
        .dl-role-dot {
          width: 0.4375rem;
          height: 0.4375rem;
          border-radius: 9999px;
          flex-shrink: 0;
          box-shadow: 0 0 0 3px rgba(15, 23, 42, 0.05);
        }

        /* ---------- Navigation ---------- */
        .dl-nav {
          position: relative;
          z-index: 1;
          flex: 1;
          overflow-y: auto;
          padding: 0.25rem 0.75rem 0.75rem;
          display: flex;
          flex-direction: column;
          gap: 0.1875rem;
        }
        .dl-nav-section {
          font-size: 0.625rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #94a3b8;
          padding: 0.5rem 0.625rem 0.375rem;
        }
        .dl-nav-item {
          position: relative;
          display: flex;
          align-items: center;
          gap: 0.6875rem;
          padding: 0.5625rem 0.75rem;
          border-radius: 0.625rem;
          font-size: 0.8125rem;
          font-weight: 500;
          color: #64748b;
          text-decoration: none;
          transition: background-color 0.18s ease, color 0.18s ease;
        }
        .dl-nav-item:hover {
          background: #f1f5f9;
          color: #0f172a;
        }
        .dl-nav-item-active {
          background: linear-gradient(90deg, rgba(20, 184, 166, 0.12), rgba(20, 184, 166, 0.04));
          color: #0f172a;
          font-weight: 600;
        }
        .dl-nav-item-active::before {
          content: '';
          position: absolute;
          left: -0.75rem;
          top: 0.4375rem;
          bottom: 0.4375rem;
          width: 3px;
          border-radius: 0 9999px 9999px 0;
          background: #14b8a6;
        }
        .dl-nav-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: #94a3b8;
        }
        .dl-nav-item:hover .dl-nav-icon { color: #475569; }
        .dl-nav-item-active .dl-nav-icon { color: #0d9488; }
        .dl-nav-label {
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .dl-nav-chevron {
          opacity: 0;
          transform: translateX(-4px);
          transition: opacity 0.18s ease, transform 0.18s ease;
          color: #14b8a6;
          flex-shrink: 0;
        }
        .dl-nav-item:hover .dl-nav-chevron,
        .dl-nav-item-active .dl-nav-chevron {
          opacity: 1;
          transform: translateX(0);
        }

        /* ---------- Sidebar footer ---------- */
        .dl-sidebar-foot {
          position: relative;
          z-index: 1;
          padding: 0.625rem 0.75rem 0.75rem;
          border-top: 1px solid #f1f5f9;
          display: flex;
          flex-direction: column;
          gap: 0.1875rem;
        }
        .dl-foot-btn {
          display: flex;
          align-items: center;
          gap: 0.6875rem;
          padding: 0.5625rem 0.75rem;
          border-radius: 0.625rem;
          font-size: 0.8125rem;
          font-weight: 500;
          color: #64748b;
          text-decoration: none;
          background: transparent;
          border: none;
          cursor: pointer;
          text-align: left;
          width: 100%;
          transition: background-color 0.18s ease, color 0.18s ease;
        }
        .dl-foot-btn:hover {
          background: #f1f5f9;
          color: #0f172a;
        }
        .dl-foot-btn-danger:hover {
          background: rgba(239, 68, 68, 0.08);
          color: #dc2626;
        }

        /* ============================================================
           MOBILE DRAWER
           ============================================================ */
        .dl-mobile-overlay {
          position: fixed;
          inset: 0;
          z-index: 50;
          display: flex;
        }
        @media (min-width: 1024px) {
          .dl-mobile-overlay { display: none; }
        }
        .dl-mobile-backdrop {
          position: absolute;
          inset: 0;
          background: rgba(2, 6, 23, 0.45);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          animation: dlFadeIn 0.2s ease-out both;
        }
        .dl-mobile-panel {
          position: relative;
          width: 17rem;
          max-width: 82vw;
          height: 100%;
          padding: 0.75rem;
          background: #f8fafc;
          animation: dlSlideIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) both;
          display: flex;
          flex-direction: column;
        }
        .dl-mobile-panel .dl-sidebar-card {
          flex: 1;
        }
        .dl-mobile-close {
          position: absolute;
          top: 1.125rem;
          right: 1.125rem;
          z-index: 2;
          width: 2rem;
          height: 2rem;
          border-radius: 0.5rem;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #64748b;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background-color 0.18s ease, color 0.18s ease;
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
        }
        .dl-mobile-close:hover {
          background: #f1f5f9;
          color: #0f172a;
        }

        /* ============================================================
           MAIN AREA
           ============================================================ */
        .dl-main-wrap {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
        }
        @media (min-width: 1024px) {
          .dl-main-wrap { margin-left: 16.5rem; }
        }

        /* ---------- Topbar ---------- */
        .dl-topbar {
          position: sticky;
          top: 0;
          z-index: 20;
          height: 3.75rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0 1rem;
          background: rgba(255, 255, 255, 0.82);
          backdrop-filter: saturate(180%) blur(14px);
          -webkit-backdrop-filter: saturate(180%) blur(14px);
          border-bottom: 1px solid rgba(226, 232, 240, 0.7);
        }
        @media (min-width: 1024px) {
          .dl-topbar { padding: 0 2rem; }
        }
        .dl-menu-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 2.25rem;
          height: 2.25rem;
          border-radius: 0.625rem;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #334155;
          cursor: pointer;
          transition: background-color 0.18s ease, border-color 0.18s ease;
        }
        .dl-menu-btn:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
        }
        @media (min-width: 1024px) {
          .dl-menu-btn { display: none; }
        }

        .dl-topbar-context {
          flex: 1;
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 0.625rem;
        }
        .dl-topbar-crumb {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #64748b;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .dl-topbar-dot {
          width: 0.4375rem;
          height: 0.4375rem;
          border-radius: 9999px;
          flex-shrink: 0;
        }

        .dl-topbar-user {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.3125rem 0.3125rem 0.3125rem 0.75rem;
          border-radius: 9999px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          transition: border-color 0.18s ease, box-shadow 0.18s ease;
        }
        .dl-topbar-user:hover {
          border-color: #cbd5e1;
          box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
        }
        .dl-user-meta {
          display: none;
          text-align: right;
          min-width: 0;
        }
        @media (min-width: 640px) {
          .dl-user-meta { display: block; }
        }
        .dl-user-name {
          font-size: 0.8125rem;
          font-weight: 600;
          color: #0f172a;
          line-height: 1.2;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 12rem;
        }
        .dl-user-role {
          font-size: 0.6875rem;
          color: #64748b;
          line-height: 1.2;
          margin-top: 0.0625rem;
        }
        .dl-avatar {
          width: 2.25rem;
          height: 2.25rem;
          border-radius: 9999px;
          background: linear-gradient(135deg, #14b8a6, #0d9488);
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: -0.01em;
          flex-shrink: 0;
          box-shadow: 0 2px 6px rgba(20, 184, 166, 0.3);
        }

        /* ---------- Content ---------- */
        .dl-content {
          flex: 1;
          width: 100%;
          max-width: 80rem;
          margin: 0 auto;
          padding: 1rem;
        }
        @media (min-width: 768px) {
          .dl-content { padding: 1.5rem; }
        }
        @media (min-width: 1024px) {
          .dl-content { padding: 2rem; }
        }

        @keyframes dlFadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes dlSlideIn {
          from { transform: translateX(-100%); }
          to   { transform: translateX(0); }
        }
        @keyframes dlPageIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .dl-page-anim {
          animation: dlPageIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        @media (prefers-reduced-motion: reduce) {
          .dl-mobile-backdrop, .dl-mobile-panel, .dl-page-anim { animation: none; }
          .dl-nav-item, .dl-foot-btn, .dl-menu-btn, .dl-topbar-user, .dl-nav-chevron { transition: none; }
        }
      `}</style>

      {/* ============================= DESKTOP SIDEBAR ============================= */}
      <aside className="dl-sidebar">
        <div className="dl-sidebar-card">
          <div className="dl-sidebar-glow" />
          <div className="dl-sidebar-glow-2" />

          <Link to="/" className="dl-brand">
            <div className="dl-brand-logo">
              <Activity size={18} />
            </div>
            <div className="dl-brand-text">
              <p className="dl-brand-name">ReferralLoop</p>
              <p className="dl-brand-sub">Closed-loop care</p>
            </div>
          </Link>

          {roleLabel && (
            <div className="dl-role-pill">
              <span className="dl-role-dot" style={{ background: roleAccent }} />
              {roleLabel}
            </div>
          )}

          {renderNav()}

          <div className="dl-sidebar-foot">
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `dl-foot-btn ${isActive ? 'dl-nav-item-active' : ''}`
              }
              style={({ isActive }) =>
                isActive
                  ? { background: 'linear-gradient(90deg, rgba(20, 184, 166, 0.12), rgba(20, 184, 166, 0.04))', color: '#0f172a', fontWeight: 600 }
                  : undefined
              }
            >
              <Settings size={17} />
              Settings
            </NavLink>
            <button onClick={handleLogout} className="dl-foot-btn dl-foot-btn-danger">
              <LogOut size={17} />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* ============================= MOBILE DRAWER ============================= */}
      {mobileOpen && (
        <div className="dl-mobile-overlay">
          <div className="dl-mobile-backdrop" onClick={() => setMobileOpen(false)} />
          <aside className="dl-mobile-panel">
            <button
              onClick={() => setMobileOpen(false)}
              className="dl-mobile-close"
              aria-label="Close menu"
            >
              <X size={16} />
            </button>

            <div className="dl-sidebar-card">
              <div className="dl-sidebar-glow" />
              <div className="dl-sidebar-glow-2" />

              <Link to="/" className="dl-brand" onClick={() => setMobileOpen(false)}>
                <div className="dl-brand-logo">
                  <Activity size={18} />
                </div>
                <div className="dl-brand-text">
                  <p className="dl-brand-name">ReferralLoop</p>
                  <p className="dl-brand-sub">Closed-loop care</p>
                </div>
              </Link>

              {roleLabel && (
                <div className="dl-role-pill">
                  <span className="dl-role-dot" style={{ background: roleAccent }} />
                  {roleLabel}
                </div>
              )}

              {renderNav(() => setMobileOpen(false))}

              <div className="dl-sidebar-foot">
                <NavLink
                  to="/settings"
                  onClick={() => setMobileOpen(false)}
                  className="dl-foot-btn"
                >
                  <Settings size={17} />
                  Settings
                </NavLink>
                <button onClick={handleLogout} className="dl-foot-btn dl-foot-btn-danger">
                  <LogOut size={17} />
                  Sign out
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ============================= MAIN ============================= */}
      <div className="dl-main-wrap">
        <header className="dl-topbar">
          <button
            onClick={() => setMobileOpen(true)}
            className="dl-menu-btn"
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>

          <div className="dl-topbar-context">
            <span className="dl-topbar-crumb">
              <span className="dl-topbar-dot" style={{ background: roleAccent }} />
              {roleLabel}
            </span>
          </div>

          <div className="dl-topbar-user">
            <div className="dl-user-meta">
              <p className="dl-user-name">{profile?.full_name}</p>
              <p className="dl-user-role capitalize">{profile?.role}</p>
            </div>
            <div className="dl-avatar">{initials}</div>
          </div>
        </header>

        <main className="dl-content">
          <div className="dl-page-anim">{children}</div>
        </main>
      </div>
    </div>
  );
}