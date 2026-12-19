import { useEffect, useState } from 'react';
import {
  Building2, User, Save, Sparkles, MapPin, Phone, Hash,
  ShieldCheck, BadgeCheck, CheckCircle2, AlertCircle, Pencil,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { facilityService } from '../services/facilityService';
import type { Facility } from '../types';

export default function Settings() {
  const { profile } = useAuth();
  const [facility, setFacility] = useState<Facility | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.facility_id) {
      facilityService.getById(profile.facility_id).then(setFacility);
    }
  }, [profile?.facility_id]);

  async function save() {
    if (!facility) return;
    setSaving(true);
    setError(null);
    try {
      await facilityService.update(facility.id, {
        name: facility.name,
        address: facility.address,
        city: facility.city,
        phone: facility.phone,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2200);
    } catch (e: any) {
      setError(e.message || 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  }

  const initials = profile?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() ?? '?';

  const roleLabel =
    profile?.role === 'clinic'
      ? 'Referring Clinic'
      : profile?.role === 'hospital'
      ? 'Receiving Hospital'
      : profile?.role === 'admin'
      ? 'Administrator'
      : '';

  return (
    <DashboardLayout>
      <style>{`
        .st-wrap { max-width: 44rem; margin: 0 auto; }

        /* ---------- Hero ---------- */
        .st-hero {
          position: relative;
          overflow: hidden;
          border-radius: 1.25rem;
          padding: 1.5rem 1.75rem;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #0d9488 140%);
          color: #ffffff;
          box-shadow: 0 20px 40px -22px rgba(15, 23, 42, 0.4);
          margin-bottom: 1.25rem;
        }
        .st-hero::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px);
          background-size: 32px 32px;
          mask-image: radial-gradient(80% 70% at 80% 20%, black, transparent 100%);
          -webkit-mask-image: radial-gradient(80% 70% at 80% 20%, black, transparent 100%);
          pointer-events: none;
        }
        .st-hero-glow {
          position: absolute;
          top: -4rem; right: -3rem;
          width: 14rem; height: 14rem;
          border-radius: 9999px;
          background: radial-gradient(circle, rgba(45,212,191,0.32) 0%, transparent 70%);
          filter: blur(40px);
          pointer-events: none;
        }
        .st-hero-inner { position: relative; z-index: 1; }
        .st-hero-title {
          font-size: 1.5rem; font-weight: 700; letter-spacing: -0.025em;
          line-height: 1.15; display: flex; align-items: center; gap: 0.625rem;
        }
        .st-hero-sub {
          margin-top: 0.375rem; font-size: 0.8125rem; color: #cbd5e1;
          line-height: 1.5;
        }

        /* ---------- Cards ---------- */
        .st-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 1.125rem;
          box-shadow: 0 1px 2px rgba(15,23,42,0.04);
          overflow: hidden;
          margin-bottom: 1rem;
        }
        .st-card-head {
          display: flex; align-items: center; gap: 0.75rem;
          padding: 1rem 1.25rem;
          border-bottom: 1px solid #f1f5f9;
          background: linear-gradient(180deg, #fcfdfe 0%, #ffffff 100%);
        }
        .st-card-icon {
          width: 2rem; height: 2rem; border-radius: 0.5rem;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .st-card-title {
          font-size: 0.875rem; font-weight: 600; color: #0f172a;
          letter-spacing: -0.01em;
        }
        .st-card-desc {
          font-size: 0.6875rem; color: #94a3b8; margin-top: 0.0625rem;
        }
        .st-card-body { padding: 1.25rem; }

        /* ---------- Identity row ---------- */
        .st-identity {
          display: flex; align-items: center; gap: 1rem;
          padding: 1.125rem;
          border-radius: 0.875rem;
          background: linear-gradient(135deg, #f0fdfa 0%, #ffffff 60%);
          border: 1px solid #ccfbf1;
        }
        .st-avatar {
          width: 3.25rem; height: 3.25rem; border-radius: 9999px;
          background: linear-gradient(135deg, #14b8a6, #0d9488);
          color: #ffffff;
          display: flex; align-items: center; justify-content: center;
          font-size: 1rem; font-weight: 700; letter-spacing: -0.01em;
          flex-shrink: 0;
          box-shadow: 0 6px 16px -4px rgba(20,184,166,0.45);
        }
        .st-identity-meta { min-width: 0; flex: 1; }
        .st-identity-name {
          font-size: 1rem; font-weight: 700; color: #0f172a;
          letter-spacing: -0.015em; line-height: 1.2;
        }
        .st-identity-role {
          display: inline-flex; align-items: center; gap: 0.375rem;
          margin-top: 0.375rem;
          padding: 0.1875rem 0.5rem;
          border-radius: 9999px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          font-size: 0.6875rem; font-weight: 600;
          color: #475569;
        }
        .st-verified {
          display: inline-flex; align-items: center; gap: 0.3rem;
          font-size: 0.6875rem; font-weight: 600; color: #0d9488;
          margin-top: 0.375rem;
        }

        /* ---------- Key/value grid ---------- */
        .st-kv-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 0.75rem;
          margin-top: 1rem;
        }
        @media (min-width: 640px) {
          .st-kv-grid { grid-template-columns: 1fr 1fr; }
        }
        .st-kv {
          display: flex; align-items: center; gap: 0.625rem;
          padding: 0.625rem 0.75rem;
          border-radius: 0.625rem;
          background: #f8fafc;
          border: 1px solid #f1f5f9;
        }
        .st-kv-icon {
          width: 1.5rem; height: 1.5rem; border-radius: 0.375rem;
          display: flex; align-items: center; justify-content: center;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          color: #64748b;
          flex-shrink: 0;
        }
        .st-kv-label {
          font-size: 0.625rem; font-weight: 600; letter-spacing: 0.06em;
          text-transform: uppercase; color: #94a3b8;
        }
        .st-kv-value {
          font-size: 0.8125rem; font-weight: 600; color: #0f172a;
          margin-top: 0.0625rem;
        }

        /* ---------- Fields ---------- */
        .st-field { position: relative; }
        .st-label {
          display: block;
          font-size: 0.75rem; font-weight: 600; color: #334155;
          margin-bottom: 0.375rem; letter-spacing: -0.005em;
        }
        .st-input-wrap {
          position: relative; display: flex; align-items: center;
        }
        .st-icon {
          position: absolute; left: 0.75rem; color: #94a3b8;
          display: flex; align-items: center; pointer-events: none;
        }
        .st-input {
          width: 100%;
          font-size: 0.8125rem; color: #0f172a;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 0.625rem;
          padding: 0.5625rem 0.75rem 0.5625rem 2.25rem;
          transition: all 0.18s ease;
          outline: none;
          font-family: inherit;
        }
        .st-input::placeholder { color: #94a3b8; }
        .st-input:focus {
          background: #ffffff;
          border-color: #14b8a6;
          box-shadow: 0 0 0 3px rgba(20,184,166,0.12);
        }
        .st-grid-2 {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1rem;
        }
        @media (min-width: 640px) {
          .st-grid-2 { grid-template-columns: 1fr 1fr; }
        }

        /* ---------- Save bar ---------- */
        .st-savebar {
          display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;
          margin-top: 1.25rem; padding-top: 1.25rem;
          border-top: 1px solid #f1f5f9;
        }
        .st-saved {
          display: inline-flex; align-items: center; gap: 0.375rem;
          font-size: 0.8125rem; font-weight: 600; color: #0d9488;
        }
        .st-btn {
          display: inline-flex; align-items: center; justify-content: center;
          gap: 0.5rem;
          padding: 0.625rem 1.125rem;
          border-radius: 0.625rem;
          font-size: 0.8125rem; font-weight: 600;
          cursor: pointer;
          border: 1px solid transparent;
          transition: all 0.18s ease;
          font-family: inherit;
        }
        .st-btn-primary {
          background: linear-gradient(135deg, #14b8a6, #0d9488);
          color: #ffffff;
          box-shadow: 0 4px 12px -2px rgba(20,184,166,0.4);
        }
        .st-btn-primary:hover {
          box-shadow: 0 6px 16px -2px rgba(20,184,166,0.5);
          transform: translateY(-1px);
        }
        .st-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

        .st-spin {
          width: 0.875rem; height: 0.875rem;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: #ffffff;
          border-radius: 9999px;
          animation: stSpin 0.7s linear infinite;
        }
        @keyframes stSpin { to { transform: rotate(360deg); } }

        /* ---------- Error ---------- */
        .st-error {
          display: flex; align-items: flex-start; gap: 0.5rem;
          padding: 0.625rem 0.75rem;
          border-radius: 0.625rem;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 0.75rem;
          margin-top: 0.75rem;
        }
      `}</style>

      <div className="st-wrap">
        {/* ---------- Hero ---------- */}
        <div className="st-hero">
          <div className="st-hero-glow" />
          <div className="st-hero-inner">
            <h1 className="st-hero-title">
              <Sparkles size={22} color="#5eead4" />
              Settings
            </h1>
            <p className="st-hero-sub">
              Manage your account and facility details. Changes to your facility are shared
              across all referrals and alerts.
            </p>
          </div>
        </div>

        {/* ---------- Profile card ---------- */}
        <div className="st-card">
          <div className="st-card-head">
            <span className="st-card-icon" style={{ background: '#ccfbf1', color: '#0d9488' }}>
              <User size={15} />
            </span>
            <div>
              <p className="st-card-title">Your profile</p>
              <p className="st-card-desc">Account identity and access level</p>
            </div>
          </div>
          <div className="st-card-body">
            <div className="st-identity">
              <div className="st-avatar">{initials}</div>
              <div className="st-identity-meta">
                <p className="st-identity-name">{profile?.full_name}</p>
                {roleLabel && (
                  <span className="st-identity-role">
                    <ShieldCheck size={11} />
                    {roleLabel}
                  </span>
                )}
                <p className="st-verified">
                  <BadgeCheck size={13} />
                  Verified account
                </p>
              </div>
            </div>

            <div className="st-kv-grid">
              <div className="st-kv">
                <span className="st-kv-icon"><User size={13} /></span>
                <div>
                  <p className="st-kv-label">Full name</p>
                  <p className="st-kv-value">{profile?.full_name ?? '—'}</p>
                </div>
              </div>
              <div className="st-kv">
                <span className="st-kv-icon"><ShieldCheck size={13} /></span>
                <div>
                  <p className="st-kv-label">Role</p>
                  <p className="st-kv-value" style={{ textTransform: 'capitalize' }}>
                    {profile?.role ?? '—'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ---------- Facility card ---------- */}
        {facility && (
          <div className="st-card">
            <div className="st-card-head">
              <span className="st-card-icon" style={{ background: '#e0e7ff', color: '#4338ca' }}>
                <Building2 size={15} />
              </span>
              <div>
                <p className="st-card-title">Facility details</p>
                <p className="st-card-desc">Shown on referrals and shared with partners</p>
              </div>
            </div>
            <div className="st-card-body">
              <div className="st-field">
                <label className="st-label">Facility name</label>
                <div className="st-input-wrap">
                  <span className="st-icon"><Building2 size={15} /></span>
                  <input
                    className="st-input"
                    value={facility.name}
                    placeholder="e.g. City General Hospital"
                    onChange={(e) => setFacility({ ...facility, name: e.target.value })}
                  />
                </div>
              </div>

              <div className="st-grid-2" style={{ marginTop: '1rem' }}>
                <div className="st-field">
                  <label className="st-label">Address</label>
                  <div className="st-input-wrap">
                    <span className="st-icon"><MapPin size={15} /></span>
                    <input
                      className="st-input"
                      value={facility.address}
                      placeholder="Street address"
                      onChange={(e) => setFacility({ ...facility, address: e.target.value })}
                    />
                  </div>
                </div>
                <div className="st-field">
                  <label className="st-label">City</label>
                  <div className="st-input-wrap">
                    <span className="st-icon"><Hash size={15} /></span>
                    <input
                      className="st-input"
                      value={facility.city}
                      placeholder="City"
                      onChange={(e) => setFacility({ ...facility, city: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="st-field" style={{ marginTop: '1rem' }}>
                <label className="st-label">Phone</label>
                <div className="st-input-wrap">
                  <span className="st-icon"><Phone size={15} /></span>
                  <input
                    className="st-input"
                    value={facility.phone}
                    placeholder="+1-555-0100"
                    onChange={(e) => setFacility({ ...facility, phone: e.target.value })}
                  />
                </div>
              </div>

              {error && (
                <div className="st-error">
                  <AlertCircle size={14} style={{ flexShrink: 0, marginTop: '0.125rem' }} />
                  <span>{error}</span>
                </div>
              )}

              <div className="st-savebar">
                {saved ? (
                  <span className="st-saved">
                    <CheckCircle2 size={15} />
                    Settings saved
                  </span>
                ) : (
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    Changes take effect immediately after saving.
                  </span>
                )}
                <button className="st-btn st-btn-primary" onClick={save} disabled={saving}>
                  {saving ? (
                    <>
                      <span className="st-spin" />
                      Saving…
                    </>
                  ) : (
                    <>
                      <Save size={15} />
                      Save changes
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}