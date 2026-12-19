import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, ArrowLeft, Mail, Lock, ShieldCheck, QrCode } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '../utils/validation';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { authService } from '../services/authService';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginInput) => {
    setError(null);
    setSubmitting(true);
    try {
      await authService.signIn(values.email, values.password);
      await refreshProfile();
      navigate('/app', { replace: true });
    } catch (e: any) {
      setError(e.message || 'Sign-in failed. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <style>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem;
          background:
            radial-gradient(50% 60% at 15% 10%, rgba(20, 184, 166, 0.08), transparent 60%),
            radial-gradient(50% 60% at 85% 90%, rgba(15, 23, 42, 0.05), transparent 60%),
            #f8fafc;
          color: #0f172a;
          -webkit-font-smoothing: antialiased;
        }
        @media (min-width: 640px) {
          .login-page { padding: 2rem; }
        }

        /* ---------- Centered box ---------- */
        .login-box {
          width: 100%;
          max-width: 56rem;
          display: flex;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 1.5rem;
          overflow: hidden;
          box-shadow:
            0 24px 48px -16px rgba(15, 23, 42, 0.18),
            0 8px 20px -8px rgba(15, 23, 42, 0.08);
        }

        /* ---------- Left brand panel ---------- */
        .login-panel {
          display: none;
          position: relative;
          overflow: hidden;
          width: 46%;
          background: linear-gradient(160deg, #0f172a 0%, #131c31 55%, #0b1220 100%);
          color: #ffffff;
          padding: 2.5rem;
          flex-direction: column;
          justify-content: space-between;
        }
        @media (min-width: 900px) {
          .login-panel { display: flex; }
        }
        .login-panel::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
          background-size: 48px 48px;
          mask-image: radial-gradient(80% 70% at 50% 40%, black, transparent 100%);
          -webkit-mask-image: radial-gradient(80% 70% at 50% 40%, black, transparent 100%);
          pointer-events: none;
        }
        .login-glow {
          position: absolute;
          border-radius: 9999px;
          filter: blur(80px);
          pointer-events: none;
        }
        .login-glow-1 {
          top: -6rem;
          right: -5rem;
          width: 20rem;
          height: 20rem;
          background: rgba(20, 184, 166, 0.24);
        }
        .login-glow-2 {
          bottom: -8rem;
          left: -5rem;
          width: 20rem;
          height: 20rem;
          background: rgba(45, 212, 191, 0.12);
        }
        .login-panel-top,
        .login-panel-bottom {
          position: relative;
          z-index: 1;
        }
        .login-panel-brand {
          display: inline-flex;
          align-items: center;
          gap: 0.625rem;
          color: #ffffff;
          text-decoration: none;
        }
        .login-panel-logo {
          width: 2.125rem;
          height: 2.125rem;
          border-radius: 0.625rem;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.12);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .login-panel-brand-name {
          font-size: 1.0625rem;
          font-weight: 700;
          letter-spacing: -0.02em;
        }
        .login-panel-title {
          margin: 2rem 0 0;
          font-size: 1.75rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          line-height: 1.15;
        }
        .login-panel-title span {
          display: block;
          background: linear-gradient(95deg, #5eead4 0%, #2dd4bf 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .login-panel-sub {
          margin: 0.875rem 0 0;
          max-width: 22rem;
          font-size: 0.875rem;
          line-height: 1.7;
          color: #94a3b8;
        }
        .login-features {
          list-style: none;
          margin: 1.75rem 0 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .login-feature {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          font-size: 0.8125rem;
          color: #cbd5e1;
        }
        .login-feature-icon {
          width: 1.625rem;
          height: 1.625rem;
          border-radius: 0.5rem;
          background: rgba(20, 184, 166, 0.14);
          color: #5eead4;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .login-panel-quote {
          margin: 0;
          font-size: 0.8125rem;
          line-height: 1.65;
          color: #94a3b8;
          border-left: 2px solid rgba(94, 234, 212, 0.4);
          padding-left: 0.875rem;
        }
        .login-panel-quote strong {
          display: block;
          margin-top: 0.5rem;
          font-size: 0.75rem;
          font-weight: 600;
          color: #e2e8f0;
        }

        /* ---------- Right form panel ---------- */
        .login-form-side {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 2.25rem 1.5rem;
        }
        @media (min-width: 640px) {
          .login-form-side { padding: 2.75rem 2.5rem; }
        }
        .login-form-wrap {
          width: 100%;
          max-width: 22rem;
          margin: 0 auto;
        }
        .login-back {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          font-size: 0.8125rem;
          font-weight: 500;
          color: #64748b;
          text-decoration: none;
          margin-bottom: 1.75rem;
          transition: color 0.18s ease, gap 0.18s ease;
        }
        .login-back:hover {
          color: #0f172a;
          gap: 0.5rem;
        }
        .login-mobile-brand {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          margin-bottom: 1.5rem;
        }
        @media (min-width: 900px) {
          .login-mobile-brand { display: none; }
        }
        .login-mobile-logo {
          width: 2.125rem;
          height: 2.125rem;
          border-radius: 0.625rem;
          background: #0f172a;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .login-heading {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 800;
          letter-spacing: -0.025em;
          line-height: 1.2;
          color: #0f172a;
        }
        .login-sub {
          margin: 0.5rem 0 0;
          font-size: 0.875rem;
          color: #64748b;
          line-height: 1.6;
        }

        .login-form {
          margin-top: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.875rem;
        }
        .login-field {
          position: relative;
        }
        .login-field-icon {
          position: absolute;
          left: 0.875rem;
          top: 2.375rem;
          color: #94a3b8;
          z-index: 10;
          pointer-events: none;
        }
        .login-input-pad {
          padding-left: 2.5rem !important;
        }

        .login-error {
          display: flex;
          align-items: flex-start;
          gap: 0.5rem;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 0.8125rem;
          line-height: 1.5;
          border-radius: 0.625rem;
          padding: 0.625rem 0.75rem;
        }
        .login-error::before {
          content: '!';
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 1.125rem;
          height: 1.125rem;
          border-radius: 9999px;
          background: #ef4444;
          color: #ffffff;
          font-size: 0.75rem;
          font-weight: 700;
          flex-shrink: 0;
          margin-top: 0.0625rem;
        }

        .login-submit {
          margin-top: 0.25rem;
          width: 100%;
        }

        .login-divider {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin: 1.25rem 0;
          color: #94a3b8;
          font-size: 0.75rem;
        }
        .login-divider::before,
        .login-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #e2e8f0;
        }

        .login-footer {
          margin-top: 1.25rem;
          text-align: center;
          font-size: 0.8125rem;
          color: #64748b;
        }
        .login-footer a {
          font-weight: 600;
          color: #0d9488;
          text-decoration: none;
          transition: color 0.18s ease;
        }
        .login-footer a:hover {
          color: #0f766e;
        }

        .login-secure-note {
          margin-top: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.375rem;
          font-size: 0.75rem;
          color: #94a3b8;
        }

        @keyframes loginFadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .login-anim {
          animation: loginFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .login-anim { animation: none; }
          .login-back { transition: none; }
        }
      `}</style>

      <div className="login-box">
        {/* Left brand panel */}
        <aside className="login-panel">
          <div className="login-glow login-glow-1" />
          <div className="login-glow login-glow-2" />

          <div className="login-panel-top">
            <Link to="/" className="login-panel-brand">
              <div className="login-panel-logo">
                <Activity size={18} className="text-teal-400" />
              </div>
              <span className="login-panel-brand-name">ReferralLoop</span>
            </Link>

            <h1 className="login-panel-title">
              Welcome back.
              <span>Pick up where you left off.</span>
            </h1>
            <p className="login-panel-sub">
              Sign in to track referrals, acknowledge incoming patients, and close the loop
              across your healthcare network.
            </p>

            <ul className="login-features">
              <li className="login-feature">
                <span className="login-feature-icon">
                  <ShieldCheck size={14} />
                </span>
                Row-level security — each facility sees only its own data
              </li>
              <li className="login-feature">
                <span className="login-feature-icon">
                  <QrCode size={14} />
                </span>
                Tokenised QR handoffs with no medical data in the URL
              </li>
              <li className="login-feature">
                <span className="login-feature-icon">
                  <Activity size={14} />
                </span>
                Live status timeline for every referral
              </li>
            </ul>
          </div>

          <div className="login-panel-bottom">
            <blockquote className="login-panel-quote">
              “No patient gets lost between facilities — every referral has a code, a status,
              and an outcome.”
              <strong>ReferralLoop — Closed-loop coordination</strong>
            </blockquote>
          </div>
        </aside>

        {/* Right form panel */}
        <main className="login-form-side">
          <div className="login-form-wrap login-anim">
            <Link to="/" className="login-back">
              <ArrowLeft size={14} />
              Back to home
            </Link>

            {/* Mobile-only brand */}
            <div className="login-mobile-brand">
              <div className="login-mobile-logo">
                <Activity size={18} className="text-teal-400" />
              </div>
              <span style={{ fontWeight: 700, letterSpacing: '-0.02em' }}>ReferralLoop</span>
            </div>

            <h2 className="login-heading">Sign in to your account</h2>
            <p className="login-sub">
              Enter your credentials to access your facility dashboard.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="login-form">
              <div className="login-field">
                <Mail size={15} className="login-field-icon" />
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@facility.health"
                  autoComplete="email"
                  error={errors.email?.message}
                  className="login-input-pad"
                  {...register('email')}
                />
              </div>

              <div className="login-field">
                <Lock size={15} className="login-field-icon" />
                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  error={errors.password?.message}
                  className="login-input-pad"
                  {...register('password')}
                />
              </div>

              {error && (
                <div className="login-error" role="alert">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={submitting}
                className="login-submit"
              >
                Sign in
              </Button>
            </form>

            <div className="login-divider">or</div>

            <p className="login-footer">
              New to ReferralLoop?{' '}
              <Link to="/register">Register your facility</Link>
            </p>

            <div className="login-secure-note">
              <ShieldCheck size={13} />
              Secured with row-level access control
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}