import { Link } from 'react-router-dom';
import {
  Activity, ArrowRight, Bell, CheckCircle2, ClipboardList,
  FileCheck2, QrCode, ShieldCheck, Stethoscope, TrendingUp, Users,
} from 'lucide-react';
import { Button } from '../components/ui/Button';

const features = [
  {
    icon: ClipboardList,
    title: 'Structured referrals',
    desc: 'Create validated referrals with patient details, department, priority and consent — every time.',
  },
  {
    icon: QrCode,
    title: 'Secure QR handoff',
    desc: 'A tokenised QR code lets receiving staff open the referral instantly. No medical data is exposed in the URL.',
  },
  {
    icon: Bell,
    title: 'Abandonment alerts',
    desc: 'Rule-based monitoring highlights referrals that stall — so coordinators can act before patients are lost.',
  },
  {
    icon: TrendingUp,
    title: 'Live analytics',
    desc: 'Completion rate, acknowledgement rate, average closure time — computed from real data, never hardcoded.',
  },
  {
    icon: FileCheck2,
    title: 'Closed-loop feedback',
    desc: 'Receiving hospitals report consultation outcomes back to the referring clinic.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based access',
    desc: 'Row-level security ensures each facility only sees what it should. Nothing leaks across organisations.',
  },
];

const steps = [
  { n: '1', title: 'Clinic creates referral', desc: 'Complete a validated form. A unique code and QR token are generated automatically.' },
  { n: '2', title: 'Hospital receives & acknowledges', desc: 'Receiving staff scan the QR or enter the code, then acknowledge or reject with a reason.' },
  { n: '3', title: 'Appointment & attendance', desc: 'Appointment is scheduled, attendance is confirmed, and consultation is recorded.' },
  { n: '4', title: 'Feedback closes the loop', desc: 'Outcome, follow-up and notes flow back to the clinic. The referral is marked closed.' },
];

const footerLinks = [
  {
    heading: 'Product',
    links: ['Features', 'How it works', 'Security', 'Analytics'],
  },
  {
    heading: 'Facilities',
    links: ['Referring clinics', 'Receiving hospitals', 'Administrators', 'Register'],
  },
  {
    heading: 'Resources',
    links: ['Documentation', 'API reference', 'Support', 'Status'],
  },
];

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Benefits', href: '#benefits' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white text-navy-900 antialiased">
      <style>{`
        /* ============================================================
           NAVBAR
           ============================================================ */
        .nav {
          position: sticky;
          top: 0;
          z-index: 40;
          background: rgba(255, 255, 255, 0.82);
          backdrop-filter: saturate(180%) blur(16px);
          -webkit-backdrop-filter: saturate(180%) blur(16px);
          border-bottom: 1px solid rgba(226, 232, 240, 0.7);
        }
        .nav-inner {
          max-width: 80rem;
          margin: 0 auto;
          height: 4rem;
          padding: 0 1.25rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
        }
        @media (min-width: 1024px) {
          .nav-inner { padding: 0 2rem; }
        }
        .nav-brand {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          text-decoration: none;
          color: inherit;
        }
        .nav-logo {
          width: 2.125rem;
          height: 2.125rem;
          border-radius: 0.625rem;
          background: #0f172a;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.25);
          transition: transform 0.2s ease;
        }
        .nav-brand:hover .nav-logo {
          transform: rotate(-6deg) scale(1.04);
        }
        .nav-brand-name {
          font-size: 1.0625rem;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: #0f172a;
        }
        .nav-links {
          display: none;
          align-items: center;
          gap: 0.25rem;
        }
        @media (min-width: 768px) {
          .nav-links { display: flex; }
        }
        .nav-link {
          position: relative;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: #475569;
          text-decoration: none;
          border-radius: 0.5rem;
          transition: color 0.18s ease, background-color 0.18s ease;
        }
        .nav-link:hover {
          color: #0f172a;
          background: #f1f5f9;
        }
        .nav-actions {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .nav-divider {
          width: 1px;
          height: 1.25rem;
          background: #e2e8f0;
          margin: 0 0.25rem;
        }

        /* ============================================================
           HERO
           ============================================================ */
        .hero {
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(55% 70% at 12% 0%, rgba(20, 184, 166, 0.10), transparent 65%),
            radial-gradient(45% 60% at 88% 10%, rgba(15, 23, 42, 0.05), transparent 65%),
            linear-gradient(180deg, #f8fafc 0%, #ffffff 70%);
          border-bottom: 1px solid rgba(226, 232, 240, 0.7);
        }
        .hero::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(15, 23, 42, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(15, 23, 42, 0.03) 1px, transparent 1px);
          background-size: 64px 64px;
          mask-image: radial-gradient(65% 55% at 50% 35%, black, transparent 100%);
          -webkit-mask-image: radial-gradient(65% 55% at 50% 35%, black, transparent 100%);
          pointer-events: none;
        }
        .hero-inner {
          position: relative;
          max-width: 80rem;
          margin: 0 auto;
          padding: 4.5rem 1.25rem 5.5rem;
          text-align: center;
        }
        @media (min-width: 1024px) {
          .hero-inner { padding: 7.5rem 2rem 8.5rem; }
        }
        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.4rem 0.9rem;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.7);
          color: #0f766e;
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.01em;
          border: 1px solid rgba(94, 234, 212, 0.55);
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
          margin-bottom: 1.75rem;
        }
        .hero-title {
          font-size: clamp(2.375rem, 5.5vw, 4rem);
          font-weight: 800;
          line-height: 1.04;
          letter-spacing: -0.035em;
          color: #0f172a;
          margin: 0;
        }
        .hero-title-accent {
          display: block;
          background: linear-gradient(95deg, #0d9488 0%, #14b8a6 55%, #2dd4bf 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .hero-sub {
          margin: 1.75rem auto 0;
          max-width: 43rem;
          font-size: 1.0625rem;
          line-height: 1.75;
          color: #475569;
        }
        @media (min-width: 1024px) {
          .hero-sub { font-size: 1.1875rem; }
        }
        .hero-actions {
          margin-top: 2.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          justify-content: center;
          align-items: center;
        }
        @media (min-width: 640px) {
          .hero-actions { flex-direction: row; }
        }
        .hero-actions > * { width: 100%; }
        @media (min-width: 640px) {
          .hero-actions > * { width: auto; }
        }
        .hero-glow {
          position: absolute;
          border-radius: 9999px;
          filter: blur(90px);
          pointer-events: none;
        }
        .hero-glow-1 {
          top: -8rem; right: -6rem;
          width: 26rem; height: 26rem;
          background: rgba(45, 212, 191, 0.20);
        }
        .hero-glow-2 {
          bottom: -10rem; left: -6rem;
          width: 26rem; height: 26rem;
          background: rgba(15, 23, 42, 0.08);
        }
        .hero-stats {
          margin-top: 3.5rem;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          max-width: 40rem;
          margin-left: auto;
          margin-right: auto;
        }
        .hero-stat {
          padding: 1rem 0.75rem;
          border-radius: 0.875rem;
          background: rgba(255, 255, 255, 0.6);
          border: 1px solid rgba(226, 232, 240, 0.8);
        }
        .hero-stat-value {
          font-size: 1.5rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          color: #0f172a;
          font-variant-numeric: tabular-nums;
        }
        .hero-stat-label {
          margin-top: 0.25rem;
          font-size: 0.75rem;
          color: #64748b;
          letter-spacing: 0.02em;
        }

        /* ============================================================
           SECTIONS (shared)
           ============================================================ */
        .section {
          padding: 4rem 1.25rem;
        }
        @media (min-width: 1024px) {
          .section { padding: 6rem 2rem; }
        }
        .section-inner {
          max-width: 80rem;
          margin: 0 auto;
        }
        .section-tinted {
          background: #f8fafc;
          border-top: 1px solid rgba(226, 232, 240, 0.7);
          border-bottom: 1px solid rgba(226, 232, 240, 0.7);
        }
        .eyebrow {
          margin: 0;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #0d9488;
        }
        .section-heading {
          margin: 0.75rem 0 0;
          font-size: 2rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          line-height: 1.15;
          color: #0f172a;
        }
        @media (min-width: 1024px) {
          .section-heading { font-size: 2.5rem; }
        }
        .section-head {
          max-width: 34rem;
          margin: 0 auto 3.5rem;
          text-align: center;
        }

        /* ---------- Problem / Solution ---------- */
        .ps-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2.5rem;
        }
        @media (min-width: 1024px) {
          .ps-grid { grid-template-columns: 1fr 1fr; gap: 4rem; }
        }
        .ps-block {
          position: relative;
          padding-left: 1.5rem;
        }
        .ps-block::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0.25rem;
          bottom: 0.25rem;
          width: 3px;
          border-radius: 9999px;
        }
        .ps-problem::before {
          background: linear-gradient(180deg, #fb7185, #fda4af);
        }
        .ps-solution::before {
          background: linear-gradient(180deg, #14b8a6, #5eead4);
        }
        .ps-label {
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          margin: 0;
        }
        .ps-problem .ps-label { color: #e11d48; }
        .ps-solution .ps-label { color: #0d9488; }
        .ps-heading {
          margin: 0.75rem 0 0;
          font-size: 1.5rem;
          font-weight: 700;
          letter-spacing: -0.02em;
          line-height: 1.25;
          color: #0f172a;
        }
        @media (min-width: 1024px) {
          .ps-heading { font-size: 1.75rem; }
        }
        .ps-text {
          margin: 1rem 0 0;
          font-size: 0.9375rem;
          line-height: 1.75;
          color: #475569;
        }

        /* ---------- Steps ---------- */
        .steps-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.25rem;
        }
        @media (min-width: 768px) {
          .steps-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (min-width: 1024px) {
          .steps-grid { grid-template-columns: repeat(4, 1fr); }
        }
        .step-card {
          position: relative;
          padding: 1.5rem;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 1rem;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .step-card:hover {
          border-color: #99f6e4;
          box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
        }
        .step-top {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .step-num {
          width: 2.5rem;
          height: 2.5rem;
          border-radius: 0.75rem;
          background: #0f172a;
          color: #5eead4;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.875rem;
          font-weight: 700;
          flex-shrink: 0;
        }
        .step-arrow {
          color: #cbd5e1;
          display: none;
        }
        @media (min-width: 1024px) {
          .step-arrow { display: block; }
        }
        .step-title {
          margin: 1rem 0 0;
          font-size: 0.9375rem;
          font-weight: 600;
          color: #0f172a;
        }
        .step-desc {
          margin: 0.5rem 0 0;
          font-size: 0.8125rem;
          line-height: 1.65;
          color: #64748b;
        }

        /* ---------- Features ---------- */
        .features-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.25rem;
        }
        @media (min-width: 768px) {
          .features-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (min-width: 1024px) {
          .features-grid { grid-template-columns: repeat(3, 1fr); }
        }
        .feature-card {
          position: relative;
          padding: 1.5rem;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 1rem;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
        }
        .feature-card:hover {
          border-color: #99f6e4;
          box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
          transform: translateY(-2px);
        }
        .feature-icon {
          width: 2.75rem;
          height: 2.75rem;
          border-radius: 0.75rem;
          background: #f0fdfa;
          color: #0d9488;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background-color 0.2s ease, color 0.2s ease;
        }
        .feature-card:hover .feature-icon {
          background: #0d9488;
          color: #ffffff;
        }
        .feature-title {
          margin: 1rem 0 0;
          font-size: 0.9375rem;
          font-weight: 600;
          color: #0f172a;
        }
        .feature-desc {
          margin: 0.5rem 0 0;
          font-size: 0.8125rem;
          line-height: 1.65;
          color: #64748b;
        }

        /* ---------- Benefits ---------- */
        .benefits-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 3rem;
          align-items: center;
        }
        @media (min-width: 1024px) {
          .benefits-grid { grid-template-columns: 1fr 1fr; gap: 4rem; }
        }
        .benefits-list {
          list-style: none;
          margin: 1.75rem 0 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .benefits-item {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
        }
        .benefits-check {
          width: 1.25rem;
          height: 1.25rem;
          border-radius: 9999px;
          background: #ccfbf1;
          color: #0d9488;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 0.125rem;
        }
        .benefits-text {
          font-size: 0.875rem;
          line-height: 1.7;
          color: #334155;
        }
        .benefits-cards {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
        }
        .benefit-card {
          padding: 1.25rem;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 1rem;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .benefit-card:hover {
          border-color: #99f6e4;
          box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
        }
        .benefit-icon {
          width: 2.25rem;
          height: 2.25rem;
          border-radius: 0.625rem;
          background: #f0fdfa;
          color: #0d9488;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .benefit-label {
          margin: 0.75rem 0 0;
          font-size: 0.6875rem;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #94a3b8;
        }
        .benefit-value {
          margin: 0.25rem 0 0;
          font-size: 0.875rem;
          font-weight: 600;
          color: #0f172a;
        }

        /* ---------- CTA ---------- */
        .cta {
          position: relative;
          overflow: hidden;
          background: #0f172a;
          padding: 4rem 1.25rem;
        }
        @media (min-width: 1024px) {
          .cta { padding: 6rem 2rem; }
        }
        .cta::before {
          content: '';
          position: absolute;
          top: -8rem;
          left: 20%;
          width: 24rem;
          height: 24rem;
          border-radius: 9999px;
          background: rgba(20, 184, 166, 0.18);
          filter: blur(90px);
          pointer-events: none;
        }
        .cta::after {
          content: '';
          position: absolute;
          bottom: -10rem;
          right: 15%;
          width: 24rem;
          height: 24rem;
          border-radius: 9999px;
          background: rgba(45, 212, 191, 0.10);
          filter: blur(90px);
          pointer-events: none;
        }
        .cta-inner {
          position: relative;
          max-width: 42rem;
          margin: 0 auto;
          text-align: center;
        }
        .cta-heading {
          margin: 0;
          font-size: 2rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          color: #ffffff;
        }
        @media (min-width: 1024px) {
          .cta-heading { font-size: 2.5rem; }
        }
        .cta-sub {
          margin: 0.875rem 0 0;
          font-size: 1.0625rem;
          line-height: 1.7;
          color: #94a3b8;
        }
        .cta-actions {
          margin-top: 2rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          justify-content: center;
        }
        @media (min-width: 640px) {
          .cta-actions { flex-direction: row; }
        }
        .cta-actions > * { width: 100%; }
        @media (min-width: 640px) {
          .cta-actions > * { width: auto; }
        }

        /* ============================================================
           FOOTER
           ============================================================ */
        .footer {
          position: relative;
          background: #0b1220;
          color: #cbd5e1;
          overflow: hidden;
        }
        .footer::before {
          content: '';
          position: absolute;
          top: -8rem;
          right: 8%;
          width: 24rem;
          height: 24rem;
          border-radius: 9999px;
          background: rgba(20, 184, 166, 0.10);
          filter: blur(90px);
          pointer-events: none;
        }
        .footer-inner {
          position: relative;
          max-width: 80rem;
          margin: 0 auto;
          padding: 3.5rem 1.25rem 2rem;
        }
        @media (min-width: 1024px) {
          .footer-inner { padding: 4.5rem 2rem 2rem; }
        }
        .footer-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2.5rem;
          padding-bottom: 2.5rem;
          border-bottom: 1px solid rgba(148, 163, 184, 0.14);
        }
        @media (min-width: 768px) {
          .footer-grid { grid-template-columns: 1.5fr 1fr 1fr 1fr; gap: 3rem; }
        }
        .footer-brand {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          color: #ffffff;
        }
        .footer-logo {
          width: 2.125rem;
          height: 2.125rem;
          border-radius: 0.625rem;
          background: linear-gradient(135deg, #0d9488, #14b8a6);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 14px rgba(20, 184, 166, 0.30);
        }
        .footer-brand-name {
          font-size: 1.0625rem;
          font-weight: 700;
          letter-spacing: -0.02em;
        }
        .footer-tagline {
          margin: 1rem 0 0;
          max-width: 21rem;
          font-size: 0.875rem;
          line-height: 1.7;
          color: #94a3b8;
        }
        .footer-col-heading {
          margin: 0 0 1rem;
          font-size: 0.6875rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #5eead4;
        }
        .footer-col-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 0.625rem;
        }
        .footer-col-list a {
          font-size: 0.875rem;
          color: #cbd5e1;
          text-decoration: none;
          transition: color 0.18s ease;
          display: inline-block;
        }
        .footer-col-list a:hover {
          color: #5eead4;
        }
        .footer-bottom {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding-top: 1.75rem;
          font-size: 0.8125rem;
          color: #64748b;
        }
        @media (min-width: 640px) {
          .footer-bottom { flex-direction: row; }
        }
        .footer-bottom-links {
          display: flex;
          gap: 1.25rem;
        }
        .footer-bottom-links a {
          color: #64748b;
          text-decoration: none;
          transition: color 0.18s ease;
        }
        .footer-bottom-links a:hover { color: #5eead4; }

        /* ============================================================
           MOTION
           ============================================================ */
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .anim {
          animation: fadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .anim-1 { animation-delay: 0.08s; }
        .anim-2 { animation-delay: 0.16s; }
        .anim-3 { animation-delay: 0.26s; }
        @media (prefers-reduced-motion: reduce) {
          .anim, .anim-1, .anim-2, .anim-3 { animation: none; }
          .feature-card, .feature-icon, .nav-logo { transition: none; }
        }
      `}</style>

      {/* ============================= NAV ============================= */}
      <header className="nav">
        <div className="nav-inner">
          <Link to="/" className="nav-brand">
            <div className="nav-logo">
              <Activity size={18} className="text-teal-400" />
            </div>
            <span className="nav-brand-name">ReferralLoop</span>
          </Link>

          <nav className="nav-links" aria-label="Primary">
            {navLinks.map((l) => (
              <a key={l.label} href={l.href} className="nav-link">
                {l.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <Link to="/login">
              <Button variant="ghost" size="md">Sign in</Button>
            </Link>
            <span className="nav-divider hidden sm:block" aria-hidden="true" />
            <Link to="/register">
              <Button variant="primary" size="md">Get started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* ============================= HERO ============================= */}
      <section className="hero">
        <div className="hero-glow hero-glow-1" />
        <div className="hero-glow hero-glow-2" />
        <div className="hero-inner">
          <span className="hero-badge anim">
            <ShieldCheck size={14} />
            Closed-loop referral coordination
          </span>
          <h1 className="hero-title anim anim-1">
            Ensuring no patient gets lost
            <span className="hero-title-accent">
              between healthcare facilities.
            </span>
          </h1>
          <p className="hero-sub anim anim-2">
            ReferralLoop gives clinics and hospitals a shared, auditable workflow for every
            referral — so you always know whether a patient attended, was consulted, and
            completed their care.
          </p>
          <div className="hero-actions anim anim-3">
            <Link to="/register">
              <Button variant="primary" size="lg">
                Register your facility
                <ArrowRight size={16} className="ml-2" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg">
                Sign in
              </Button>
            </Link>
          </div>
          <div className="hero-stats anim anim-3">
            <div className="hero-stat">
              <div className="hero-stat-value">100%</div>
              <div className="hero-stat-label">Referral visibility</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">4 steps</div>
              <div className="hero-stat-label">Closed loop</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">0 leaks</div>
              <div className="hero-stat-label">Row-level security</div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================= PROBLEM / SOLUTION ============================= */}
      <section className="section section-tinted">
        <div className="section-inner">
          <div className="ps-grid">
            <div className="ps-block ps-problem">
              <p className="ps-label">The problem</p>
              <h2 className="ps-heading">Referrals are sent, then disappear.</h2>
              <p className="ps-text">
                A referring clinic hands a patient off to a hospital — and then has no reliable way
                to know if that patient arrived, was seen, or received care. Patients fall through
                the cracks. Coordinators chase phone calls. Nobody has real data.
              </p>
            </div>
            <div className="ps-block ps-solution">
              <p className="ps-label">The solution</p>
              <h2 className="ps-heading">A single shared source of truth for every referral.</h2>
              <p className="ps-text">
                Every referral has a code, a QR token, a status timeline, and an audit log.
                Clinics see what happened to their patients. Hospitals see incoming work clearly.
                Administrators see the health of the entire network.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================= HOW IT WORKS ============================= */}
      <section id="how-it-works" className="section">
        <div className="section-inner">
          <div className="section-head">
            <p className="eyebrow">How it works</p>
            <h2 className="section-heading">Four steps, one closed loop.</h2>
          </div>
          <div className="steps-grid">
            {steps.map((s, i) => (
              <div key={s.n} className="step-card">
                <div className="step-top">
                  <div className="step-num">{s.n}</div>
                  {i < steps.length - 1 && (
                    <ArrowRight size={16} className="step-arrow" />
                  )}
                </div>
                <h3 className="step-title">{s.title}</h3>
                <p className="step-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================= FEATURES ============================= */}
      <section id="features" className="section section-tinted">
        <div className="section-inner">
          <div className="section-head">
            <p className="eyebrow">Features</p>
            <h2 className="section-heading">Built for real coordination.</h2>
          </div>
          <div className="features-grid">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="feature-card">
                <div className="feature-icon">
                  <Icon size={20} />
                </div>
                <h3 className="feature-title">{title}</h3>
                <p className="feature-desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================= BENEFITS ============================= */}
      <section id="benefits" className="section">
        <div className="section-inner">
          <div className="benefits-grid">
            <div>
              <p className="eyebrow">Benefits</p>
              <h2 className="section-heading" style={{ textAlign: 'left' }}>
                Fewer lost patients. Faster handoffs. Real data.
              </h2>
              <ul className="benefits-list">
                {[
                  'Clinic staff can prove what happened to every referral they sent.',
                  'Hospital staff see incoming work in a single clear queue.',
                  'Administrators spot stalled cases before they become incidents.',
                  'Every action is timestamped and attributed — for audits and quality improvement.',
                  'No medical information in QR URLs — access is always authenticated.',
                ].map((b) => (
                  <li key={b} className="benefits-item">
                    <div className="benefits-check">
                      <CheckCircle2 size={13} />
                    </div>
                    <span className="benefits-text">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="benefits-cards">
              {[
                { icon: Stethoscope, label: 'Referring clinics', value: 'Create & track' },
                { icon: Users, label: 'Receiving hospitals', value: 'Acknowledge & close' },
                { icon: QrCode, label: 'QR handoff', value: 'Tokenised & safe' },
                { icon: ShieldCheck, label: 'Row-level security', value: 'Enforced in DB' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="benefit-card">
                  <div className="benefit-icon">
                    <Icon size={17} />
                  </div>
                  <p className="benefit-label">{label}</p>
                  <p className="benefit-value">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================= CTA ============================= */}
      <section className="cta">
        <div className="cta-inner">
          <h2 className="cta-heading">Ready to close the loop?</h2>
          <p className="cta-sub">
            Register your facility and start sending or receiving referrals in minutes.
          </p>
          <div className="cta-actions">
            <Link to="/register">
              <Button variant="secondary" size="lg">Register facility</Button>
            </Link>
            <Link to="/login">
              <Button
                variant="outline"
                size="lg"
                className="!bg-transparent !text-white !border-white/25 hover:!bg-white/10"
              >
                Sign in
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ============================= FOOTER ============================= */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-grid">
            <div>
              <div className="footer-brand">
                <div className="footer-logo">
                  <Activity size={16} className="text-white" />
                </div>
                <span className="footer-brand-name">ReferralLoop</span>
              </div>
              <p className="footer-tagline">
                Closed-loop referral coordination for modern healthcare networks.
                Every referral tracked, every outcome visible.
              </p>
            </div>
            {footerLinks.map((col) => (
              <div key={col.heading}>
                <h4 className="footer-col-heading">{col.heading}</h4>
                <ul className="footer-col-list">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} ReferralLoop. All rights reserved.</p>
            <div className="footer-bottom-links">
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Security</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}