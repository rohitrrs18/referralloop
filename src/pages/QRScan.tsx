import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  QrCode, Search, Camera, CameraOff, ScanLine, Sparkles,
  AlertCircle, ArrowRight, Keyboard, ShieldCheck, Zap,
} from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { referralService } from '../services/referralService';

export default function QRScan() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [manualCode, setManualCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [lookingUp, setLookingUp] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerId = 'qr-reader';

  // If a token was passed in the URL (from the QR link), resolve immediately
  useEffect(() => {
    const token = params.get('token');
    if (!token) return;
    (async () => {
      const ref = await referralService.getByQRToken(token);
      if (ref) navigate(`/referrals/${ref.id}`, { replace: true });
      else setError('Invalid QR token.');
    })();
  }, [params, navigate]);

  async function startScan() {
    setError(null);
    setScanning(true);
    try {
      const scanner = new Html5Qrcode(containerId);
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 250 },
        async (decodedText) => {
          let token = decodedText;
          try {
            const u = new URL(decodedText);
            token = u.searchParams.get('token') || decodedText;
          } catch {
            /* raw token */
          }
          const ref = await referralService.getByQRToken(token);
          if (ref) {
            await scanner.stop();
            setScanning(false);
            navigate(`/referrals/${ref.id}`, { replace: true });
          } else {
            setError('Referral not found for this QR code.');
          }
        },
        () => {
          /* ignore scan errors */
        }
      );
    } catch (e: any) {
      setScanning(false);
      setError(e.message || 'Could not start camera. Try entering the code manually.');
    }
  }

  async function stopScan() {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
      } catch {
        /* ignore */
      }
    }
    setScanning(false);
  }

  async function lookupByCode() {
    setError(null);
    if (!manualCode.trim()) return;
    setLookingUp(true);
    try {
      const ref = await referralService.getByCode(manualCode.trim());
      if (ref) navigate(`/referrals/${ref.id}`);
      else setError('No referral found with that code.');
    } finally {
      setLookingUp(false);
    }
  }

  return (
    <DashboardLayout>
      <style>{`
        .qr-wrap { max-width: 44rem; margin: 0 auto; }

        /* ---------- Hero ---------- */
        .qr-hero {
          position: relative;
          overflow: hidden;
          border-radius: 1.25rem;
          padding: 1.5rem 1.75rem;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #0d9488 140%);
          color: #ffffff;
          box-shadow: 0 20px 40px -22px rgba(15, 23, 42, 0.4);
          margin-bottom: 1.25rem;
        }
        .qr-hero::before {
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
        .qr-hero-glow {
          position: absolute;
          top: -4rem; right: -3rem;
          width: 14rem; height: 14rem;
          border-radius: 9999px;
          background: radial-gradient(circle, rgba(45,212,191,0.32) 0%, transparent 70%);
          filter: blur(40px);
          pointer-events: none;
        }
        .qr-hero-inner { position: relative; z-index: 1; }
        .qr-hero-title {
          font-size: 1.5rem; font-weight: 700; letter-spacing: -0.025em;
          line-height: 1.15; display: flex; align-items: center; gap: 0.625rem;
        }
        .qr-hero-sub {
          margin-top: 0.375rem; font-size: 0.8125rem; color: #cbd5e1;
          line-height: 1.5; max-width: 30rem;
        }

        /* ---------- Mode cards ---------- */
        .qr-card {
          position: relative;
          overflow: hidden;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 1.125rem;
          box-shadow: 0 1px 2px rgba(15,23,42,0.04);
          margin-bottom: 1rem;
          transition: border-color 0.18s ease, box-shadow 0.18s ease;
        }
        .qr-card:hover {
          border-color: #cbd5e1;
          box-shadow: 0 12px 28px -14px rgba(15,23,42,0.15);
        }
        .qr-card-head {
          display: flex; align-items: center; gap: 0.75rem;
          padding: 1rem 1.25rem;
          border-bottom: 1px solid #f1f5f9;
          background: linear-gradient(180deg, #fcfdfe 0%, #ffffff 100%);
        }
        .qr-card-icon {
          width: 2rem; height: 2rem; border-radius: 0.5rem;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .qr-card-title {
          font-size: 0.875rem; font-weight: 600; color: #0f172a;
          letter-spacing: -0.01em;
        }
        .qr-card-desc {
          font-size: 0.6875rem; color: #94a3b8; margin-top: 0.0625rem;
        }
        .qr-card-body { padding: 1.25rem; }

        /* ---------- Scanner frame ---------- */
        .qr-scanner-shell {
          position: relative;
          border-radius: 0.875rem;
          overflow: hidden;
          background: #0f172a;
          border: 1px solid #1e293b;
          min-height: 16rem;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1rem;
        }
        .qr-scanner-shell::after {
          content: '';
          position: absolute;
          inset: 0;
          pointer-events: none;
          background:
            linear-gradient(180deg, rgba(15,23,42,0.4) 0%, transparent 20%, transparent 80%, rgba(15,23,42,0.4) 100%);
        }
        .qr-scanner-placeholder {
          position: relative;
          z-index: 1;
          display: flex; flex-direction: column; align-items: center; gap: 0.625rem;
          color: #64748b; text-align: center; padding: 2rem;
        }
        .qr-scanner-placeholder-icon {
          width: 3.5rem; height: 3.5rem; border-radius: 1rem;
          background: rgba(45,212,191,0.1);
          border: 1px dashed rgba(45,212,191,0.35);
          display: flex; align-items: center; justify-content: center;
          color: #5eead4;
        }
        .qr-scanner-placeholder-text {
          font-size: 0.75rem; font-weight: 500; color: #94a3b8;
        }
        /* Live scanning overlay */
        .qr-live-frame {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          display: flex; align-items: center; justify-content: center;
        }
        .qr-live-box {
          position: relative;
          width: 15rem; height: 15rem;
          border-radius: 1rem;
        }
        .qr-live-corner {
          position: absolute;
          width: 1.75rem; height: 1.75rem;
          border-color: #2dd4bf;
          border-style: solid;
          border-width: 0;
        }
        .qr-live-corner-tl { top: 0; left: 0; border-top-width: 3px; border-left-width: 3px; border-top-left-radius: 0.5rem; }
        .qr-live-corner-tr { top: 0; right: 0; border-top-width: 3px; border-right-width: 3px; border-top-right-radius: 0.5rem; }
        .qr-live-corner-bl { bottom: 0; left: 0; border-bottom-width: 3px; border-left-width: 3px; border-bottom-left-radius: 0.5rem; }
        .qr-live-corner-br { bottom: 0; right: 0; border-bottom-width: 3px; border-right-width: 3px; border-bottom-right-radius: 0.5rem; }
        .qr-live-scanline {
          position: absolute;
          left: 0.5rem; right: 0.5rem;
          height: 2px;
          background: linear-gradient(90deg, transparent, #2dd4bf, transparent);
          border-radius: 9999px;
          box-shadow: 0 0 12px rgba(45,212,191,0.8);
          animation: qrScanLine 2.2s ease-in-out infinite;
        }
        @keyframes qrScanLine {
          0%, 100% { top: 0.75rem; opacity: 0.4; }
          50% { top: calc(100% - 0.75rem); opacity: 1; }
        }
        .qr-live-badge {
          position: absolute;
          top: 0.75rem; left: 0.75rem;
          z-index: 3;
          display: inline-flex; align-items: center; gap: 0.375rem;
          padding: 0.3125rem 0.625rem;
          border-radius: 9999px;
          background: rgba(15,23,42,0.75);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border: 1px solid rgba(45,212,191,0.35);
          font-size: 0.625rem; font-weight: 700;
          letter-spacing: 0.06em; text-transform: uppercase;
          color: #5eead4;
        }
        .qr-live-dot {
          width: 0.375rem; height: 0.375rem; border-radius: 9999px;
          background: #2dd4bf;
          animation: qrPulse 1.4s ease-in-out infinite;
        }
        @keyframes qrPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.8); }
        }
        #qr-reader {
          width: 100% !important;
          border: none !important;
        }
        #qr-reader video {
          border-radius: 0.875rem;
        }

        /* ---------- Manual lookup ---------- */
        .qr-lookup-row {
          display: flex; gap: 0.5rem;
        }
        .qr-input-wrap {
          position: relative;
          flex: 1;
          display: flex; align-items: center;
        }
        .qr-input-icon {
          position: absolute; left: 0.75rem; color: #94a3b8;
          display: flex; align-items: center; pointer-events: none;
        }
        .qr-input {
          width: 100%;
          font-size: 0.8125rem; color: #0f172a;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 0.625rem;
          padding: 0.5625rem 0.75rem 0.5625rem 2.25rem;
          font-family: ui-monospace, monospace;
          letter-spacing: 0.02em;
          transition: all 0.18s ease;
          outline: none;
        }
        .qr-input::placeholder { color: #94a3b8; }
        .qr-input:focus {
          background: #ffffff;
          border-color: #14b8a6;
          box-shadow: 0 0 0 3px rgba(20,184,166,0.12);
        }
        .qr-btn {
          display: inline-flex; align-items: center; justify-content: center;
          gap: 0.5rem;
          padding: 0.5625rem 1rem;
          border-radius: 0.625rem;
          font-size: 0.8125rem; font-weight: 600;
          cursor: pointer;
          border: 1px solid transparent;
          transition: all 0.18s ease;
          font-family: inherit;
          white-space: nowrap;
        }
        .qr-btn-primary {
          background: linear-gradient(135deg, #14b8a6, #0d9488);
          color: #ffffff;
          box-shadow: 0 4px 12px -2px rgba(20,184,166,0.4);
        }
        .qr-btn-primary:hover {
          box-shadow: 0 6px 16px -2px rgba(20,184,166,0.5);
          transform: translateY(-1px);
        }
        .qr-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
        .qr-btn-outline {
          background: #ffffff;
          border-color: #e2e8f0;
          color: #475569;
        }
        .qr-btn-outline:hover { background: #f8fafc; border-color: #cbd5e1; color: #0f172a; }

        /* ---------- Error banner ---------- */
        .qr-error-banner {
          display: flex; align-items: flex-start; gap: 0.625rem;
          padding: 0.875rem 1rem;
          border-radius: 0.75rem;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 0.8125rem;
          margin-bottom: 1rem;
        }

        /* ---------- Tip row ---------- */
        .qr-tips {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0.625rem;
          margin-top: 0.25rem;
        }
        @media (max-width: 640px) {
          .qr-tips { grid-template-columns: 1fr; }
        }
        .qr-tip {
          display: flex; align-items: flex-start; gap: 0.5rem;
          padding: 0.625rem 0.75rem;
          border-radius: 0.625rem;
          background: #f8fafc;
          border: 1px solid #f1f5f9;
          font-size: 0.6875rem;
          color: #64748b;
          line-height: 1.45;
        }
        .qr-tip-icon {
          color: #0d9488;
          flex-shrink: 0;
          margin-top: 0.125rem;
        }

        /* ---------- Spinner ---------- */
        .qr-spin {
          width: 0.875rem; height: 0.875rem;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: #ffffff;
          border-radius: 9999px;
          animation: qrSpin 0.7s linear infinite;
        }
        @keyframes qrSpin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="qr-wrap">
        {/* ---------- Hero ---------- */}
        <div className="qr-hero">
          <div className="qr-hero-glow" />
          <div className="qr-hero-inner">
            <h1 className="qr-hero-title">
              <Sparkles size={22} color="#5eead4" />
              Scan referral QR
            </h1>
            <p className="qr-hero-sub">
              Scan the QR code on a referral, or enter the referral code manually.
              Results open instantly in the referral detail view.
            </p>
          </div>
        </div>

        {/* ---------- Error ---------- */}
        {error && (
          <div className="qr-error-banner">
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '0.125rem' }} />
            <span>{error}</span>
          </div>
        )}

        {/* ---------- Camera scan card ---------- */}
        <div className="qr-card">
          <div className="qr-card-head">
            <span className="qr-card-icon" style={{ background: '#ccfbf1', color: '#0d9488' }}>
              <Camera size={15} />
            </span>
            <div style={{ flex: 1 }}>
              <p className="qr-card-title">Camera scan</p>
              <p className="qr-card-desc">Point your camera at the referral QR code</p>
            </div>
            {scanning && (
              <span className="qr-live-badge" style={{ position: 'static' }}>
                <span className="qr-live-dot" />
                Live
              </span>
            )}
          </div>
          <div className="qr-card-body">
            <div className="qr-scanner-shell">
              <div id={containerId} style={{ width: '100%' }} />

              {!scanning && (
                <div className="qr-scanner-placeholder">
                  <div className="qr-scanner-placeholder-icon">
                    <QrCode size={26} />
                  </div>
                  <p className="qr-scanner-placeholder-text">
                    Camera preview appears here
                  </p>
                </div>
              )}

              {scanning && (
                <div className="qr-live-frame">
                  <div className="qr-live-box">
                    <span className="qr-live-corner qr-live-corner-tl" />
                    <span className="qr-live-corner qr-live-corner-tr" />
                    <span className="qr-live-corner qr-live-corner-bl" />
                    <span className="qr-live-corner qr-live-corner-br" />
                    <span className="qr-live-scanline" />
                  </div>
                </div>
              )}
            </div>

            {!scanning ? (
              <button className="qr-btn qr-btn-primary" onClick={startScan}>
                <Camera size={15} />
                Start scanning
              </button>
            ) : (
              <button className="qr-btn qr-btn-outline" onClick={stopScan}>
                <CameraOff size={15} />
                Stop scanning
              </button>
            )}
          </div>
        </div>

        {/* ---------- Manual lookup card ---------- */}
        <div className="qr-card">
          <div className="qr-card-head">
            <span className="qr-card-icon" style={{ background: '#e0e7ff', color: '#4338ca' }}>
              <Keyboard size={15} />
            </span>
            <div>
              <p className="qr-card-title">Manual lookup</p>
              <p className="qr-card-desc">Enter the referral code if scanning isn't possible</p>
            </div>
          </div>
          <div className="qr-card-body">
            <div className="qr-lookup-row">
              <div className="qr-input-wrap">
                <span className="qr-input-icon"><Search size={15} /></span>
                <input
                  className="qr-input"
                  placeholder="RL-ABC-12345"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') lookupByCode();
                  }}
                />
              </div>
              <button
                className="qr-btn qr-btn-primary"
                onClick={lookupByCode}
                disabled={lookingUp || !manualCode.trim()}
              >
                {lookingUp ? (
                  <>
                    <span className="qr-spin" />
                    Looking up…
                  </>
                ) : (
                  <>
                    Look up
                    <ArrowRight size={14} />
                  </>
                )}
              </button>
            </div>

            <div className="qr-tips">
              <div className="qr-tip">
                <Zap size={13} className="qr-tip-icon" />
                <span>Press <strong style={{ color: '#475569' }}>Enter</strong> to look up quickly.</span>
              </div>
              <div className="qr-tip">
                <ShieldCheck size={13} className="qr-tip-icon" />
                <span>Codes are matched exactly against live referrals.</span>
              </div>
              <div className="qr-tip">
                <ScanLine size={13} className="qr-tip-icon" />
                <span>QR links with a token resolve automatically.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}