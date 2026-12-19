import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity, ArrowLeft, Building2, Mail, Lock, MapPin, Phone, User,
  ShieldCheck, Stethoscope, Check,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, type RegisterInput } from '../utils/validation';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { authService } from '../services/authService';
import { useAuth } from '../contexts/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'clinic' },
  });

  const role = watch('role');
  const values = watch();

  const accountDone =
    !!values.fullName?.trim() &&
    !!values.email?.trim() &&
    !!values.password?.trim();

  const facilityDone =
    !!values.facilityName?.trim() &&
    !!values.facilityAddress?.trim() &&
    !!values.facilityCity?.trim() &&
    !!values.facilityPhone?.trim();

  const formReady =
    accountDone &&
    facilityDone &&
    !errors.fullName &&
    !errors.email &&
    !errors.password &&
    !errors.facilityName &&
    !errors.facilityAddress &&
    !errors.facilityCity &&
    !errors.facilityPhone;

  const onSubmit = async (values: RegisterInput) => {
    setError(null);
    setSubmitting(true);
    try {
      await authService.signUp(values);
      await authService.signIn(values.email, values.password);
      await refreshProfile();
      navigate('/app', { replace: true });
    } catch (e: any) {
      setError(e.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="reg-page">
      <style>{`
        .reg-page {
          min-height: 100vh;
          min-height: 100dvh;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: 0.75rem;
          background:
            radial-gradient(45% 55% at 12% 8%, rgba(20, 184, 166, 0.10), transparent 60%),
            radial-gradient(45% 55% at 88% 92%, rgba(15, 23, 42, 0.06), transparent 60%),
            #f8fafc;
          color: #0f172a;
          -webkit-font-smoothing: antialiased;
          overflow-x: hidden;
        }
        @media (min-width: 640px) {
          .reg-page {
            align-items: center;
            padding: 1.75rem;
          }
        }

        /* ---------- Single compact card ---------- */
        .reg-card {
          width: 100%;
          max-width: 34rem;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 1.25rem;
          box-shadow:
            0 24px 48px -16px rgba(15, 23, 42, 0.16),
            0 8px 20px -8px rgba(15, 23, 42, 0.07);
          overflow: hidden;
        }
        @media (min-width: 640px) {
          .reg-card { border-radius: 1.375rem; }
        }

        /* ---------- Top mini-bar with progress steps ---------- */
        .reg-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #f1f5f9;
          background: #ffffff;
        }
        @media (min-width: 640px) {
          .reg-topbar { padding: 0.875rem 1.25rem; }
        }
        .reg-brand {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          text-decoration: none;
          color: #0f172a;
          min-width: 0;
        }
        .reg-brand-logo {
          width: 1.75rem;
          height: 1.75rem;
          border-radius: 0.5rem;
          background: #0f172a;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .reg-brand-name {
          font-size: 0.875rem;
          font-weight: 700;
          letter-spacing: -0.02em;
          white-space: nowrap;
        }
        @media (min-width: 640px) {
          .reg-brand-name { font-size: 0.9375rem; }
        }
        .reg-steps {
          display: flex;
          align-items: center;
          gap: 0.3125rem;
          flex-shrink: 0;
        }
        .reg-step-dot {
          width: 1.25rem;
          height: 0.25rem;
          border-radius: 9999px;
          background: #e2e8f0;
          transition: background-color 0.3s ease, width 0.3s ease;
        }
        .reg-step-dot.active {
          background: #14b8a6;
          width: 1.875rem;
        }
        .reg-step-dot.ready {
          background: #14b8a6;
          box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.22);
          animation: regDotPulse 1.6s ease-in-out infinite;
        }
        @keyframes regDotPulse {
          0%, 100% { box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.18); }
          50%      { box-shadow: 0 0 0 6px rgba(20, 184, 166, 0.08); }
        }

        /* ---------- Header ---------- */
        .reg-head {
          padding: 1rem 1rem 0.75rem;
          background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
        }
        @media (min-width: 640px) {
          .reg-head { padding: 1.25rem 1.25rem 0.875rem; }
        }
        .reg-head-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 0.75rem;
        }
        .reg-title {
          margin: 0;
          font-size: 1.125rem;
          font-weight: 800;
          letter-spacing: -0.025em;
          line-height: 1.25;
          color: #0f172a;
        }
        @media (min-width: 640px) {
          .reg-title { font-size: 1.25rem; }
        }
        .reg-sub {
          margin: 0.1875rem 0 0;
          font-size: 0.75rem;
          color: #64748b;
          line-height: 1.45;
        }
        @media (min-width: 640px) {
          .reg-sub { font-size: 0.8125rem; }
        }
        .reg-back {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.75rem;
          font-weight: 500;
          color: #64748b;
          text-decoration: none;
          white-space: nowrap;
          padding: 0.25rem 0.4375rem;
          border-radius: 0.375rem;
          transition: background-color 0.18s ease, color 0.18s ease;
          margin-top: 0.0625rem;
          flex-shrink: 0;
        }
        .reg-back:hover {
          background: #f1f5f9;
          color: #0f172a;
        }

        /* ---------- Role selector ---------- */
        .reg-role-wrap {
          padding: 0 1rem 0.875rem;
        }
        @media (min-width: 640px) {
          .reg-role-wrap { padding: 0 1.25rem 1rem; }
        }
        .reg-role-label {
          display: block;
          font-size: 0.6875rem;
          font-weight: 600;
          color: #475569;
          margin-bottom: 0.4375rem;
          letter-spacing: 0.01em;
        }
        @media (min-width: 640px) {
          .reg-role-label { font-size: 0.75rem; margin-bottom: 0.5rem; }
        }
        .reg-role-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.5rem;
        }
        @media (min-width: 640px) {
          .reg-role-grid { gap: 0.625rem; }
        }
        .reg-role-btn {
          position: relative;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.625rem;
          border-radius: 0.75rem;
          border: 1.5px solid #e2e8f0;
          background: #ffffff;
          cursor: pointer;
          text-align: left;
          min-width: 0;
          transition:
            border-color 0.18s ease,
            background-color 0.18s ease,
            box-shadow 0.18s ease;
        }
        @media (min-width: 640px) {
          .reg-role-btn { padding: 0.75rem; gap: 0.625rem; }
        }
        .reg-role-btn:hover {
          border-color: #cbd5e1;
          background: #f8fafc;
        }
        .reg-role-btn.selected {
          border-color: #14b8a6;
          background: #f0fdfa;
          box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.12);
        }
        .reg-role-icon {
          width: 1.75rem;
          height: 1.75rem;
          border-radius: 0.5rem;
          background: #f1f5f9;
          color: #64748b;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: background-color 0.18s ease, color 0.18s ease;
        }
        @media (min-width: 640px) {
          .reg-role-icon { width: 2rem; height: 2rem; }
        }
        .reg-role-btn.selected .reg-role-icon {
          background: #14b8a6;
          color: #ffffff;
        }
        .reg-role-text {
          min-width: 0;
          flex: 1;
        }
        .reg-role-title {
          display: block;
          font-size: 0.75rem;
          font-weight: 600;
          color: #0f172a;
          line-height: 1.25;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        @media (min-width: 640px) {
          .reg-role-title { font-size: 0.8125rem; }
        }
        .reg-role-desc {
          display: block;
          font-size: 0.625rem;
          color: #64748b;
          line-height: 1.3;
          margin-top: 0.0625rem;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        @media (min-width: 640px) {
          .reg-role-desc { font-size: 0.6875rem; margin-top: 0.125rem; }
        }
        .reg-role-check {
          position: absolute;
          top: 0.375rem;
          right: 0.375rem;
          width: 0.9375rem;
          height: 0.9375rem;
          border-radius: 9999px;
          background: #14b8a6;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transform: scale(0.6);
          transition: opacity 0.18s ease, transform 0.18s ease;
        }
        .reg-role-btn.selected .reg-role-check {
          opacity: 1;
          transform: scale(1);
        }

        /* ---------- Form body ---------- */
        .reg-body {
          padding: 0 1rem 1rem;
        }
        @media (min-width: 640px) {
          .reg-body { padding: 0 1.25rem 1.25rem; }
        }
        .reg-form {
          display: flex;
          flex-direction: column;
          gap: 0.625rem;
        }
        @media (min-width: 640px) {
          .reg-form { gap: 0.75rem; }
        }
        .reg-row {
          display: grid;
          grid-template-columns: 1fr;
          gap: 0.625rem;
        }
        @media (min-width: 520px) {
          .reg-row { grid-template-columns: 1fr 1fr; gap: 0.75rem; }
        }

        .reg-field {
          position: relative;
          min-width: 0;
        }
        .reg-field-icon {
          position: absolute;
          left: 0.75rem;
          top: 2.25rem;
          color: #94a3b8;
          z-index: 10;
          pointer-events: none;
        }
        @media (min-width: 640px) {
          .reg-field-icon { left: 0.8125rem; top: 2.3125rem; }
        }
        .reg-input-pad {
          padding-left: 2.25rem !important;
        }
        @media (min-width: 640px) {
          .reg-input-pad { padding-left: 2.375rem !important; }
        }

        /* Facility section divider */
        .reg-facility-head {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin: 0.125rem 0 0;
        }
        .reg-facility-head::before,
        .reg-facility-head::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #f1f5f9;
        }
        .reg-facility-label {
          font-size: 0.625rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #0d9488;
          white-space: nowrap;
        }
        @media (min-width: 640px) {
          .reg-facility-label { font-size: 0.6875rem; }
        }

        .reg-error {
          display: flex;
          align-items: flex-start;
          gap: 0.5rem;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 0.75rem;
          line-height: 1.45;
          border-radius: 0.625rem;
          padding: 0.5rem 0.6875rem;
        }
        @media (min-width: 640px) {
          .reg-error { font-size: 0.8125rem; padding: 0.5625rem 0.75rem; }
        }
        .reg-error::before {
          content: '!';
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 1rem;
          height: 1rem;
          border-radius: 9999px;
          background: #ef4444;
          color: #ffffff;
          font-size: 0.6875rem;
          font-weight: 700;
          flex-shrink: 0;
          margin-top: 0.0625rem;
        }

        .reg-submit {
          width: 100%;
          margin-top: 0.25rem;
        }

        /* ---------- Bottom strip ---------- */
        .reg-bottom {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          border-top: 1px solid #f1f5f9;
          background: #f8fafc;
          font-size: 0.75rem;
          color: #64748b;
          text-align: center;
        }
        @media (min-width: 640px) {
          .reg-bottom {
            flex-direction: row;
            justify-content: space-between;
            padding: 0.75rem 1.25rem;
            text-align: left;
          }
        }
        .reg-bottom a {
          font-weight: 600;
          color: #0d9488;
          text-decoration: none;
        }
        .reg-bottom a:hover { color: #0f766e; }
        .reg-secure {
          display: inline-flex;
          align-items: center;
          gap: 0.3125rem;
          color: #94a3b8;
          font-size: 0.6875rem;
        }

        @keyframes regFadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .reg-anim {
          animation: regFadeUp 0.55s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .reg-anim { animation: none; }
          .reg-step-dot.ready { animation: none; }
          .reg-role-btn, .reg-role-icon, .reg-role-check, .reg-step-dot { transition: none; }
        }
      `}</style>

      <div className="reg-card reg-anim">
        {/* Top bar with brand + progress dots */}
        <div className="reg-topbar">
          <Link to="/" className="reg-brand">
            <div className="reg-brand-logo">
              <Activity size={15} className="text-teal-400" />
            </div>
            <span className="reg-brand-name">ReferralLoop</span>
          </Link>
          <div className="reg-steps" aria-hidden="true">
            <span className="reg-step-dot active" />
            <span className={`reg-step-dot ${accountDone ? 'active' : ''}`} />
            <span className={`reg-step-dot ${facilityDone ? 'active' : ''} ${formReady ? 'ready' : ''}`} />
          </div>
        </div>

        {/* Header */}
        <div className="reg-head">
          <div className="reg-head-row">
            <div>
              <h1 className="reg-title">Create your account</h1>
              <p className="reg-sub">Start sending or receiving referrals in minutes.</p>
            </div>
            <Link to="/" className="reg-back">
              <ArrowLeft size={13} />
              Home
            </Link>
          </div>
        </div>

        {/* Unique role selector */}
        <div className="reg-role-wrap">
          <span className="reg-role-label">I am registering as…</span>
          <div className="reg-role-grid" role="radiogroup" aria-label="Account type">
            <button
              type="button"
              role="radio"
              aria-checked={role === 'clinic'}
              className={`reg-role-btn ${role === 'clinic' ? 'selected' : ''}`}
              onClick={() => setValue('role', 'clinic', { shouldValidate: true })}
            >
              <span className="reg-role-icon">
                <Stethoscope size={15} />
              </span>
              <span className="reg-role-text">
                <span className="reg-role-title">Referring clinic</span>
                <span className="reg-role-desc">Create & track</span>
              </span>
              <span className="reg-role-check">
                <Check size={10} strokeWidth={3} />
              </span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={role === 'hospital'}
              className={`reg-role-btn ${role === 'hospital' ? 'selected' : ''}`}
              onClick={() => setValue('role', 'hospital', { shouldValidate: true })}
            >
              <span className="reg-role-icon">
                <Building2 size={15} />
              </span>
              <span className="reg-role-text">
                <span className="reg-role-title">Receiving hospital</span>
                <span className="reg-role-desc">Acknowledge & close</span>
              </span>
              <span className="reg-role-check">
                <Check size={10} strokeWidth={3} />
              </span>
            </button>
          </div>
          {errors.role?.message && (
            <p style={{ margin: '0.4375rem 0 0', fontSize: '0.75rem', color: '#dc2626' }}>
              {errors.role.message}
            </p>
          )}
        </div>

        {/* Form */}
        <div className="reg-body">
          <form onSubmit={handleSubmit(onSubmit)} className="reg-form">
            <input type="hidden" {...register('role')} />

            <div className="reg-row">
              <div className="reg-field">
                <User size={13} className="reg-field-icon" />
                <Input
                  label="Full name"
                  placeholder="Dr. Jane Doe"
                  error={errors.fullName?.message}
                  className="reg-input-pad"
                  {...register('fullName')}
                />
              </div>
              <div className="reg-field">
                <Mail size={13} className="reg-field-icon" />
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@facility.health"
                  autoComplete="email"
                  error={errors.email?.message}
                  className="reg-input-pad"
                  {...register('email')}
                />
              </div>
            </div>

            <div className="reg-field">
              <Lock size={13} className="reg-field-icon" />
              <Input
                label="Password"
                type="password"
                placeholder="At least 6 characters"
                autoComplete="new-password"
                error={errors.password?.message}
                className="reg-input-pad"
                {...register('password')}
              />
            </div>

            <div className="reg-facility-head">
              <span className="reg-facility-label">Facility details</span>
            </div>

            <div className="reg-field">
              <Building2 size={13} className="reg-field-icon" />
              <Input
                label="Facility name"
                placeholder="e.g. Riverside Family Clinic"
                error={errors.facilityName?.message}
                className="reg-input-pad"
                {...register('facilityName')}
              />
            </div>

            <div className="reg-row">
              <div className="reg-field">
                <MapPin size={13} className="reg-field-icon" />
                <Input
                  label="Street address"
                  placeholder="123 Main Street"
                  error={errors.facilityAddress?.message}
                  className="reg-input-pad"
                  {...register('facilityAddress')}
                />
              </div>
              <div className="reg-field">
                <Input
                  label="City"
                  placeholder="Springfield"
                  error={errors.facilityCity?.message}
                  {...register('facilityCity')}
                />
              </div>
            </div>

            <div className="reg-field">
              <Phone size={13} className="reg-field-icon" />
              <Input
                label="Phone"
                placeholder="+1-555-0100"
                error={errors.facilityPhone?.message}
                className="reg-input-pad"
                {...register('facilityPhone')}
              />
            </div>

            {error && (
              <div className="reg-error" role="alert">
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submitting}
              className="reg-submit"
            >
              Create account
            </Button>
          </form>
        </div>

        {/* Bottom strip */}
        <div className="reg-bottom">
          <span>
            Already registered? <Link to="/login">Sign in</Link>
          </span>
          <span className="reg-secure">
            <ShieldCheck size={12} />
            Row-level secured
          </span>
        </div>
      </div>
    </div>
  );
}