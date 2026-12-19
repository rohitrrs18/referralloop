import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  User,
  Stethoscope,
  Calendar,
  Building2,
  ClipboardList,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  Phone,
  FileText,
  HeartPulse,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { facilityService } from '../services/facilityService';
import { referralService } from '../services/referralService';
import { referralSchema, type ReferralInput } from '../utils/validation';
import type { Facility } from '../types';

export default function CreateReferral() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [hospitals, setHospitals] = useState<Facility[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ReferralInput>({
    resolver: zodResolver(referralSchema),
    defaultValues: {
      priority: 'normal',
      referral_date: new Date().toISOString().split('T')[0],
      consent_confirmed: false as any,
    },
  });

  const priority = watch('priority');
  const consent = watch('consent_confirmed');

  useEffect(() => {
    facilityService.listHospitals().then(setHospitals);
  }, []);

  const onSubmit = async (values: ReferralInput) => {
    if (!profile?.facility_id || !profile) return;
    setError(null);
    setSubmitting(true);
    try {
      const ref = await referralService.create({
        patient_name: values.patient_name,
        patient_age: values.patient_age,
        patient_contact: values.patient_contact || null,
        referring_facility_id: profile.facility_id,
        receiving_facility_id: values.receiving_facility_id,
        reason: values.reason,
        department: values.department,
        priority: values.priority,
        referral_date: values.referral_date,
        notes: values.notes || null,
        consent_confirmed: values.consent_confirmed,
        created_by: profile.id,
        created_by_name: profile.full_name,
      });
      navigate(`/referrals/${ref.id}`);
    } catch (e: any) {
      setError(e.message || 'Failed to create referral.');
    } finally {
      setSubmitting(false);
    }
  };

  const priorities = [
    { value: 'low', label: 'Low', color: '#64748b', bg: '#f1f5f9' },
    { value: 'normal', label: 'Normal', color: '#0d9488', bg: '#ccfbf1' },
    { value: 'high', label: 'High', color: '#d97706', bg: '#fef3c7' },
    { value: 'urgent', label: 'Urgent', color: '#dc2626', bg: '#fee2e2' },
  ] as const;

  return (
    <DashboardLayout>
      <style>{`
        .cr-wrap { max-width: 52rem; margin: 0 auto; }

        /* ---------- Hero header (dark accent strip) ---------- */
        .cr-hero {
          position: relative;
          overflow: hidden;
          border-radius: 1.25rem;
          padding: 1.75rem 1.75rem 1.5rem;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #0d9488 140%);
          color: #ffffff;
          box-shadow: 0 20px 40px -22px rgba(15, 23, 42, 0.4);
          margin-bottom: 1.25rem;
        }
        .cr-hero::before {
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
        .cr-hero-glow {
          position: absolute;
          top: -4rem;
          right: -3rem;
          width: 14rem;
          height: 14rem;
          border-radius: 9999px;
          background: radial-gradient(circle, rgba(45, 212, 191, 0.32) 0%, transparent 70%);
          filter: blur(40px);
          pointer-events: none;
        }
        .cr-hero-inner { position: relative; z-index: 1; }
        .cr-back {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.8125rem;
          font-weight: 500;
          color: #94a3b8;
          text-decoration: none;
          transition: color 0.18s ease;
        }
        .cr-back:hover { color: #ffffff; }
        .cr-hero-title {
          margin-top: 0.875rem;
          font-size: 1.625rem;
          font-weight: 700;
          letter-spacing: -0.025em;
          line-height: 1.15;
          display: flex;
          align-items: center;
          gap: 0.625rem;
        }
        .cr-hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          padding: 0.25rem 0.6rem;
          border-radius: 9999px;
          background: rgba(45, 212, 191, 0.18);
          border: 1px solid rgba(45, 212, 191, 0.35);
          font-size: 0.625rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #5eead4;
        }
        .cr-hero-sub {
          margin-top: 0.5rem;
          font-size: 0.8125rem;
          color: #cbd5e1;
          max-width: 34rem;
          line-height: 1.5;
        }

        /* ---------- Section cards (light) ---------- */
        .cr-card {
          position: relative;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 1.125rem;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
          margin-bottom: 1rem;
          overflow: hidden;
        }
        .cr-card-head {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          border-bottom: 1px solid #f1f5f9;
          background: linear-gradient(180deg, #fcfdfe 0%, #ffffff 100%);
        }
        .cr-step {
          width: 1.75rem;
          height: 1.75rem;
          border-radius: 0.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 700;
          color: #0d9488;
          background: #ccfbf1;
          flex-shrink: 0;
        }
        .cr-card-title {
          font-size: 0.875rem;
          font-weight: 600;
          color: #0f172a;
          letter-spacing: -0.01em;
        }
        .cr-card-desc {
          font-size: 0.6875rem;
          color: #94a3b8;
          margin-top: 0.0625rem;
        }
        .cr-card-body { padding: 1.25rem; }

        /* ---------- Field grid ---------- */
        .cr-grid-2 {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1rem;
        }
        @media (min-width: 640px) {
          .cr-grid-2 { grid-template-columns: 1fr 1fr; }
        }
        .cr-field { position: relative; }
        .cr-label {
          display: block;
          font-size: 0.75rem;
          font-weight: 600;
          color: #334155;
          margin-bottom: 0.375rem;
          letter-spacing: -0.005em;
        }
        .cr-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .cr-icon {
          position: absolute;
          left: 0.75rem;
          color: #94a3b8;
          pointer-events: none;
          display: flex;
          align-items: center;
        }
        .cr-input, .cr-select, .cr-textarea {
          width: 100%;
          font-size: 0.8125rem;
          color: #0f172a;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 0.625rem;
          padding: 0.5625rem 0.75rem;
          transition: border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease;
          outline: none;
          font-family: inherit;
        }
        .cr-input.has-icon, .cr-select.has-icon { padding-left: 2.25rem; }
        .cr-input:focus, .cr-select:focus, .cr-textarea:focus {
          background: #ffffff;
          border-color: #14b8a6;
          box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.12);
        }
        .cr-input::placeholder, .cr-textarea::placeholder { color: #94a3b8; }
        .cr-textarea { resize: vertical; min-height: 5rem; }
        .cr-select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 0.75rem center;
          padding-right: 2rem;
        }
        .cr-error {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          font-size: 0.6875rem;
          color: #dc2626;
          margin-top: 0.375rem;
        }

        /* ---------- Priority pills ---------- */
        .cr-priority-row {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .cr-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.5rem 0.875rem;
          border-radius: 9999px;
          font-size: 0.75rem;
          font-weight: 600;
          border: 1.5px solid #e2e8f0;
          background: #ffffff;
          color: #64748b;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .cr-pill:hover { border-color: #cbd5e1; background: #f8fafc; }
        .cr-pill-dot {
          width: 0.5rem;
          height: 0.5rem;
          border-radius: 9999px;
        }
        .cr-pill-active { border-width: 1.5px; }

        /* ---------- Consent card ---------- */
        .cr-consent {
          display: flex;
          align-items: flex-start;
          gap: 0.875rem;
          padding: 1rem;
          border-radius: 0.875rem;
          border: 1.5px solid #e2e8f0;
          background: #f8fafc;
          cursor: pointer;
          transition: border-color 0.18s ease, background-color 0.18s ease;
        }
        .cr-consent:hover { border-color: #cbd5e1; }
        .cr-consent-on {
          border-color: #14b8a6;
          background: linear-gradient(135deg, #f0fdfa 0%, #ffffff 100%);
        }
        .cr-consent-box {
          width: 1.125rem;
          height: 1.125rem;
          border-radius: 0.3125rem;
          border: 1.5px solid #cbd5e1;
          background: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 0.125rem;
          transition: all 0.18s ease;
        }
        .cr-consent-on .cr-consent-box {
          background: #14b8a6;
          border-color: #14b8a6;
        }

        /* ---------- Action bar ---------- */
        .cr-actions {
          display: flex;
          gap: 0.75rem;
          justify-content: flex-end;
          padding-top: 0.5rem;
        }
        .cr-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.625rem 1.125rem;
          border-radius: 0.625rem;
          font-size: 0.8125rem;
          font-weight: 600;
          cursor: pointer;
          border: 1px solid transparent;
          transition: all 0.18s ease;
          text-decoration: none;
          font-family: inherit;
        }
        .cr-btn-ghost {
          background: #ffffff;
          border-color: #e2e8f0;
          color: #475569;
        }
        .cr-btn-ghost:hover { background: #f8fafc; border-color: #cbd5e1; color: #0f172a; }
        .cr-btn-primary {
          background: linear-gradient(135deg, #14b8a6, #0d9488);
          color: #ffffff;
          box-shadow: 0 4px 12px -2px rgba(20, 184, 166, 0.4);
        }
        .cr-btn-primary:hover {
          box-shadow: 0 6px 16px -2px rgba(20, 184, 166, 0.5);
          transform: translateY(-1px);
        }
        .cr-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

        /* ---------- Error banner ---------- */
        .cr-error-banner {
          display: flex;
          align-items: flex-start;
          gap: 0.625rem;
          padding: 0.875rem 1rem;
          border-radius: 0.75rem;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 0.8125rem;
          margin-bottom: 1rem;
        }

        /* ---------- Spinner ---------- */
        .cr-spin {
          width: 0.875rem;
          height: 0.875rem;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: #ffffff;
          border-radius: 9999px;
          animation: crSpin 0.7s linear infinite;
        }
        @keyframes crSpin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="cr-wrap">
        {/* ---------- Hero (dark accent strip) ---------- */}
        <div className="cr-hero">
          <div className="cr-hero-glow" />
          <div className="cr-hero-inner">
            <Link to="/clinic" className="cr-back">
              <ArrowLeft size={15} />
              Back to dashboard
            </Link>
            <h1 className="cr-hero-title">
              <Sparkles size={22} color="#5eead4" />
              Create referral
              <span className="cr-hero-badge">
                <HeartPulse size={11} />
                New
              </span>
            </h1>
            <p className="cr-hero-sub">
              Fill in the details below. A unique referral code and QR token will be generated
              automatically upon submission.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* ---------- Section 1: Patient ---------- */}
          <div className="cr-card">
            <div className="cr-card-head">
              <span className="cr-step">1</span>
              <div>
                <p className="cr-card-title">Patient information</p>
                <p className="cr-card-desc">Basic details to identify the patient</p>
              </div>
            </div>
            <div className="cr-card-body">
              <div className="cr-grid-2">
                <div className="cr-field">
                  <label className="cr-label">Patient name</label>
                  <div className="cr-input-wrap">
                    <span className="cr-icon"><User size={15} /></span>
                    <input
                      className="cr-input has-icon"
                      placeholder="Full name (synthetic for demo)"
                      {...register('patient_name')}
                    />
                  </div>
                  {errors.patient_name && (
                    <p className="cr-error">
                      <AlertCircle size={12} />
                      {errors.patient_name.message}
                    </p>
                  )}
                </div>
                <div className="cr-field">
                  <label className="cr-label">Age</label>
                  <div className="cr-input-wrap">
                    <span className="cr-icon"><Calendar size={15} /></span>
                    <input
                      className="cr-input has-icon"
                      type="number"
                      placeholder="42"
                      {...register('patient_age')}
                    />
                  </div>
                  {errors.patient_age && (
                    <p className="cr-error">
                      <AlertCircle size={12} />
                      {errors.patient_age.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="cr-field" style={{ marginTop: '1rem' }}>
                <label className="cr-label">Contact number (optional)</label>
                <div className="cr-input-wrap">
                  <span className="cr-icon"><Phone size={15} /></span>
                  <input
                    className="cr-input has-icon"
                    placeholder="+1-555-0100"
                    {...register('patient_contact')}
                  />
                </div>
                {errors.patient_contact && (
                  <p className="cr-error">
                    <AlertCircle size={12} />
                    {errors.patient_contact.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ---------- Section 2: Referral details ---------- */}
          <div className="cr-card">
            <div className="cr-card-head">
              <span className="cr-step">2</span>
              <div>
                <p className="cr-card-title">Referral details</p>
                <p className="cr-card-desc">Where and why the patient is being referred</p>
              </div>
            </div>
            <div className="cr-card-body">
              <div className="cr-grid-2">
                <div className="cr-field">
                  <label className="cr-label">Receiving facility</label>
                  <div className="cr-input-wrap">
                    <span className="cr-icon"><Building2 size={15} /></span>
                    <select className="cr-select has-icon" {...register('receiving_facility_id')}>
                      <option value="">Select a hospital</option>
                      {hospitals.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name} — {h.city}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.receiving_facility_id && (
                    <p className="cr-error">
                      <AlertCircle size={12} />
                      {errors.receiving_facility_id.message}
                    </p>
                  )}
                </div>
                <div className="cr-field">
                  <label className="cr-label">Department / specialty</label>
                  <div className="cr-input-wrap">
                    <span className="cr-icon"><Stethoscope size={15} /></span>
                    <input
                      className="cr-input has-icon"
                      placeholder="e.g. Cardiology"
                      {...register('department')}
                    />
                  </div>
                  {errors.department && (
                    <p className="cr-error">
                      <AlertCircle size={12} />
                      {errors.department.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="cr-field" style={{ marginTop: '1rem' }}>
                <label className="cr-label">Referral reason</label>
                <div className="cr-input-wrap">
                  <span className="cr-icon" style={{ top: '0.625rem' }}><ClipboardList size={15} /></span>
                  <textarea
                    className="cr-textarea has-icon"
                    style={{ paddingLeft: '2.25rem' }}
                    placeholder="Describe the clinical reason for this referral"
                    {...register('reason')}
                  />
                </div>
                {errors.reason && (
                  <p className="cr-error">
                    <AlertCircle size={12} />
                    {errors.reason.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ---------- Section 3: Priority & date ---------- */}
          <div className="cr-card">
            <div className="cr-card-head">
              <span className="cr-step">3</span>
              <div>
                <p className="cr-card-title">Priority & schedule</p>
                <p className="cr-card-desc">Urgency level and referral date</p>
              </div>
            </div>
            <div className="cr-card-body">
              <div className="cr-field">
                <label className="cr-label">Priority</label>
                <div className="cr-priority-row">
                  {priorities.map((p) => {
                    const active = priority === p.value;
                    return (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setValue('priority', p.value as any, { shouldValidate: true })}
                        className={`cr-pill ${active ? 'cr-pill-active' : ''}`}
                        style={
                          active
                            ? { background: p.bg, borderColor: p.color, color: p.color }
                            : undefined
                        }
                      >
                        <span className="cr-pill-dot" style={{ background: p.color }} />
                        {p.label}
                      </button>
                    );
                  })}
                </div>
                {errors.priority && (
                  <p className="cr-error">
                    <AlertCircle size={12} />
                    {errors.priority.message}
                  </p>
                )}
              </div>

              <div className="cr-field" style={{ marginTop: '1rem' }}>
                <label className="cr-label">Referral date</label>
                <div className="cr-input-wrap" style={{ maxWidth: '16rem' }}>
                  <span className="cr-icon"><Calendar size={15} /></span>
                  <input
                    className="cr-input has-icon"
                    type="date"
                    {...register('referral_date')}
                  />
                </div>
                {errors.referral_date && (
                  <p className="cr-error">
                    <AlertCircle size={12} />
                    {errors.referral_date.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ---------- Section 4: Notes & consent ---------- */}
          <div className="cr-card">
            <div className="cr-card-head">
              <span className="cr-step">4</span>
              <div>
                <p className="cr-card-title">Notes & consent</p>
                <p className="cr-card-desc">Additional context and patient consent</p>
              </div>
            </div>
            <div className="cr-card-body">
              <div className="cr-field">
                <label className="cr-label">Additional notes (optional)</label>
                <div className="cr-input-wrap">
                  <span className="cr-icon" style={{ top: '0.625rem' }}><FileText size={15} /></span>
                  <textarea
                    className="cr-textarea has-icon"
                    style={{ paddingLeft: '2.25rem' }}
                    placeholder="Any additional information for the receiving facility"
                    {...register('notes')}
                  />
                </div>
                {errors.notes && (
                  <p className="cr-error">
                    <AlertCircle size={12} />
                    {errors.notes.message}
                  </p>
                )}
              </div>

              <label
                className={`cr-consent ${consent ? 'cr-consent-on' : ''}`}
                style={{ marginTop: '1rem' }}
              >
                <input
                  type="checkbox"
                  style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }}
                  {...register('consent_confirmed')}
                />
                <span className="cr-consent-box">
                  {consent && <CheckCircle2 size={13} color="#ffffff" />}
                </span>
                <div>
                  <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                    <ShieldCheck size={14} color="#0d9488" />
                    Patient consent confirmed
                  </p>
                  <p style={{ fontSize: '0.6875rem', color: '#64748b', marginTop: '0.25rem', lineHeight: 1.5 }}>
                    I confirm that the patient has consented to this referral and to the sharing
                    of relevant information with the receiving facility.
                  </p>
                  {errors.consent_confirmed && (
                    <p className="cr-error" style={{ marginTop: '0.375rem' }}>
                      <AlertCircle size={12} />
                      {errors.consent_confirmed.message}
                    </p>
                  )}
                </div>
              </label>
            </div>
          </div>

          {/* ---------- Error ---------- */}
          {error && (
            <div className="cr-error-banner">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '0.125rem' }} />
              <span>{error}</span>
            </div>
          )}

          {/* ---------- Actions ---------- */}
          <div className="cr-actions">
            <Link to="/clinic" className="cr-btn cr-btn-ghost">
              Cancel
            </Link>
            <button type="submit" className="cr-btn cr-btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="cr-spin" />
                  Creating…
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  Create referral
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}