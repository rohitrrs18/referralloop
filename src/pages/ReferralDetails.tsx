import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Calendar, CheckCircle2, Clock, FileText,
  MapPin, Phone, QrCode, User, XCircle, AlertCircle,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { referralService } from '../services/referralService';
import { facilityService } from '../services/facilityService';
import { feedbackService } from '../services/feedbackService';
import type { Referral, Facility, StatusHistoryEntry, Feedback, ReferralStatus } from '../types';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { StatusTimeline, StatusProgress } from '../components/StatusTimeline';
import { Spinner } from '../components/ui/Spinner';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { formatDate, formatDateTime } from '../lib/utils';
import { feedbackSchema, type FeedbackInput } from '../utils/validation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

export default function ReferralDetails() {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const [referral, setReferral] = useState<Referral | null>(null);
  const [history, setHistory] = useState<StatusHistoryEntry[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [facilities, setFacilities] = useState<Record<string, Facility>>({});
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [appointmentDate, setAppointmentDate] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const r = await referralService.getById(id);
      if (r) {
        setReferral(r);
        const [hist, fb, facs] = await Promise.all([
          referralService.getHistory(id),
          feedbackService.getForReferral(id),
          facilityService.listAll(),
        ]);
        setHistory(hist);
        setFeedback(fb);
        setFacilities(Object.fromEntries(facs.map((f) => [f.id, f])));
        setAppointmentDate(r.appointment_date || '');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // Generate QR for referral — QR encodes only the token, no PHI
  useEffect(() => {
    if (!referral) return;
    (async () => {
      try {
        const QR = await import('qrcode');
        const url = `${window.location.origin}/scan?token=${referral.qr_token}`;
        const dataUrl = await QR.toDataURL(url, { width: 240, margin: 1 });
        setQrDataUrl(dataUrl);
      } catch (e) {
        console.error(e);
      }
    })();
  }, [referral]);

  if (loading) {
    return (
      <DashboardLayout>
        <Spinner size="lg" />
      </DashboardLayout>
    );
  }
  if (!referral || !profile) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-navy-900 font-medium">Referral not found</p>
          <Link to="/app" className="text-sm text-teal-600 mt-2 inline-block">
            Back to dashboard
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const isHospital = profile.role === 'hospital';
  const isClinic = profile.role === 'clinic';
  const isAdmin = profile.role === 'admin';

  async function changeStatus(status: ReferralStatus, note: string, extra?: Partial<Referral>) {
    if (!referral || !profile) return;
    setActionLoading(true);
    try {
      await referralService.updateStatus(
        referral.id,
        status,
        profile.id,
        profile.full_name,
        note,
        extra
      );
      await load();
    } finally {
      setActionLoading(false);
    }
  }

  async function submitFeedback(values: FeedbackInput) {
    if (!referral || !profile) return;
    setActionLoading(true);
    try {
      await feedbackService.submit(
        referral.id,
        values,
        profile.id,
        profile.full_name
      );
      await referralService.updateStatus(
        referral.id,
        'feedback_sent',
        profile.id,
        profile.full_name,
        'Feedback submitted by receiving facility'
      );
      setFeedbackModalOpen(false);
      await load();
    } finally {
      setActionLoading(false);
    }
  }

  const refFac = facilities[referral.referring_facility_id];
  const recFac = facilities[referral.receiving_facility_id];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <Link
            to={profile.role === 'clinic' ? '/clinic' : profile.role === 'hospital' ? '/hospital' : '/admin'}
            className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-navy-900"
          >
            <ArrowLeft size={16} />
            Back
          </Link>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-navy-900">{referral.patient_name}</h1>
              <StatusBadge status={referral.status} />
              <PriorityBadge priority={referral.priority} />
            </div>
            <p className="text-sm text-slate-500 mt-1 font-mono">{referral.referral_code}</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {isHospital && referral.status === 'sent' && (
              <>
                <Button
                  variant="secondary"
                  loading={actionLoading}
                  onClick={() => changeStatus('acknowledged', 'Referral acknowledged by receiving hospital')}
                >
                  <CheckCircle2 size={16} className="mr-2" />
                  Acknowledge
                </Button>
                <Button
                  variant="danger"
                  loading={actionLoading}
                  onClick={() => {
                    const reason = prompt('Reason for rejection:');
                    if (reason) changeStatus('rejected', `Rejected: ${reason}`);
                  }}
                >
                  <XCircle size={16} className="mr-2" />
                  Reject
                </Button>
              </>
            )}
            {isClinic && referral.status === 'sent' && (
              <Button
                variant="outline"
                loading={actionLoading}
                onClick={() => changeStatus('cancelled', 'Cancelled by referring clinic')}
              >
                Cancel referral
              </Button>
            )}
          </div>
        </div>

        {/* Progress */}
        <Card>
          <CardBody>
            <StatusProgress currentStatus={referral.status} />
          </CardBody>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold text-navy-900">Referral details</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <Detail icon={<User size={16} />} label="Patient" value={`${referral.patient_name}, ${referral.patient_age}`} />
                  {referral.patient_contact && (
                    <Detail icon={<Phone size={16} />} label="Contact" value={referral.patient_contact} />
                  )}
                  <Detail icon={<FileText size={16} />} label="Department" value={referral.department} />
                  <Detail icon={<Calendar size={16} />} label="Referral date" value={formatDate(referral.referral_date)} />
                  <Detail icon={<MapPin size={16} />} label="From" value={refFac?.name ?? '—'} />
                  <Detail icon={<MapPin size={16} />} label="To" value={recFac?.name ?? '—'} />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Reason</p>
                  <p className="mt-1 text-sm text-navy-900">{referral.reason}</p>
                </div>
                {referral.notes && (
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Notes</p>
                    <p className="mt-1 text-sm text-navy-900">{referral.notes}</p>
                  </div>
                )}
                {referral.appointment_date && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-xs font-medium text-blue-700 uppercase tracking-wide">Appointment scheduled</p>
                    <p className="mt-1 text-sm font-semibold text-navy-900">{formatDate(referral.appointment_date)}</p>
                  </div>
                )}
                {referral.consultation_date && (
                  <div className="bg-teal-50 border border-teal-200 rounded-lg p-3">
                    <p className="text-xs font-medium text-teal-700 uppercase tracking-wide">Consultation date</p>
                    <p className="mt-1 text-sm font-semibold text-navy-900">{formatDate(referral.consultation_date)}</p>
                  </div>
                )}
                {referral.consent_confirmed && (
                  <div className="flex items-center gap-2 text-xs text-teal-700">
                    <CheckCircle2 size={14} />
                    Patient consent confirmed
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Hospital actions */}
            {isHospital && (
              <Card>
                <CardHeader>
                  <h2 className="text-sm font-semibold text-navy-900">Receiving facility actions</h2>
                </CardHeader>
                <CardBody className="space-y-4">
                  {referral.status === 'acknowledged' && (
                    <div className="space-y-3">
                      <p className="text-sm text-slate-600">Schedule an appointment for this patient.</p>
                      <Input
                        label="Appointment date"
                        type="date"
                        value={appointmentDate}
                        onChange={(e) => setAppointmentDate(e.target.value)}
                      />
                      <Button
                        variant="secondary"
                        loading={actionLoading}
                        disabled={!appointmentDate}
                        onClick={() =>
                          changeStatus('appointment_scheduled', `Appointment scheduled for ${appointmentDate}`, {
                            appointment_date: appointmentDate,
                          })
                        }
                      >
                        <Calendar size={16} className="mr-2" />
                        Schedule appointment
                      </Button>
                    </div>
                  )}

                  {referral.status === 'appointment_scheduled' && (
                    <div className="space-y-3">
                      <p className="text-sm text-slate-600">Mark whether the patient attended.</p>
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          loading={actionLoading}
                          onClick={() => changeStatus('patient_attended', 'Patient attended appointment')}
                        >
                          <CheckCircle2 size={16} className="mr-2" />
                          Patient attended
                        </Button>
                      </div>
                    </div>
                  )}

                  {referral.status === 'patient_attended' && (
                    <div className="space-y-3">
                      <p className="text-sm text-slate-600">Record that the consultation has been completed.</p>
                      <Button
                        variant="secondary"
                        loading={actionLoading}
                        onClick={() =>
                          changeStatus('consultation_completed', 'Consultation completed', {
                            consultation_date: new Date().toISOString().split('T')[0],
                          })
                        }
                      >
                        <CheckCircle2 size={16} className="mr-2" />
                        Mark consultation completed
                      </Button>
                    </div>
                  )}

                  {referral.status === 'consultation_completed' && !feedback && (
                    <div className="space-y-3">
                      <p className="text-sm text-slate-600">
                        Submit feedback for the referring clinic to close the loop.
                      </p>
                      <Button variant="primary" onClick={() => setFeedbackModalOpen(true)}>
                        <FileText size={16} className="mr-2" />
                        Submit feedback
                      </Button>
                    </div>
                  )}

                  {['rejected', 'cancelled', 'closed', 'feedback_sent'].includes(referral.status) && (
                    <p className="text-sm text-slate-500">
                      No further actions required — referral is {referral.status}.
                    </p>
                  )}
                </CardBody>
              </Card>
            )}

            {/* Feedback display */}
            {feedback && (
              <Card>
                <CardHeader>
                  <h2 className="text-sm font-semibold text-navy-900">Feedback from receiving facility</h2>
                </CardHeader>
                <CardBody className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Detail label="Consultation completed" value={feedback.consultation_completed ? 'Yes' : 'No'} />
                    <Detail label="Consultation date" value={formatDate(feedback.consultation_date)} />
                    <Detail label="Outcome category" value={feedback.outcome_category} />
                    <Detail label="Follow-up required" value={feedback.follow_up_required ? 'Yes' : 'No'} />
                  </div>
                  {feedback.notes && (
                    <div>
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Notes</p>
                      <p className="mt-1 text-sm text-navy-900">{feedback.notes}</p>
                    </div>
                  )}
                  <p className="text-xs text-slate-500">
                    Submitted by {feedback.submitted_by_name} on {formatDateTime(feedback.created_at)}
                  </p>
                </CardBody>
              </Card>
            )}

            {/* History */}
            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold text-navy-900">Referral history</h2>
              </CardHeader>
              <CardBody>
                <StatusTimeline history={history} />
              </CardBody>
            </Card>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {qrDataUrl && (
              <Card>
                <CardHeader>
                  <h2 className="text-sm font-semibold text-navy-900">QR code</h2>
                </CardHeader>
                <CardBody className="text-center">
                  <img src={qrDataUrl} alt="Referral QR code" className="mx-auto rounded-lg border border-slate-200" />
                  <p className="mt-3 text-xs text-slate-500">
                    Scan at receiving facility to open this referral instantly.
                    <br />
                    No patient data is stored in the QR code.
                  </p>
                </CardBody>
              </Card>
            )}

            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold text-navy-900">Timeline</h2>
              </CardHeader>
              <CardBody className="space-y-2 text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <Clock size={14} />
                  Created {formatDateTime(referral.created_at)}
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Clock size={14} />
                  Last updated {formatDateTime(referral.updated_at)}
                </div>
                {referral.closed_at && (
                  <div className="flex items-center gap-2 text-teal-700">
                    <CheckCircle2 size={14} />
                    Closed {formatDateTime(referral.closed_at)}
                  </div>
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      </div>

      {/* Feedback modal */}
      <Modal open={feedbackModalOpen} onClose={() => setFeedbackModalOpen(false)} title="Submit feedback" size="lg">
        <FeedbackForm onSubmit={submitFeedback} loading={actionLoading} />
      </Modal>
    </DashboardLayout>
  );
}

function Detail({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
        {icon}
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-navy-900">{value}</p>
    </div>
  );
}

function FeedbackForm({
  onSubmit,
  loading,
}: {
  onSubmit: (v: FeedbackInput) => void;
  loading: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FeedbackInput>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      consultation_completed: true,
      consultation_date: new Date().toISOString().split('T')[0],
      follow_up_required: false,
      outcome_category: 'Resolved',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <Select label="Consultation completed" {...register('consultation_completed', { setValueAs: (v) => v === 'true' || v === true })}>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </Select>
        <Input label="Consultation date" type="date" error={errors.consultation_date?.message} {...register('consultation_date')} />
      </div>
      <Select label="Outcome category" error={errors.outcome_category?.message} {...register('outcome_category')}>
        <option value="Resolved">Resolved</option>
        <option value="Ongoing treatment">Ongoing treatment</option>
        <option value="Further investigation">Further investigation</option>
        <option value="Referred elsewhere">Referred elsewhere</option>
        <option value="No action needed">No action needed</option>
      </Select>
      <Select label="Follow-up required" {...register('follow_up_required', { setValueAs: (v) => v === 'true' || v === true })}>
        <option value="false">No</option>
        <option value="true">Yes</option>
      </Select>
      <Textarea label="Additional notes (optional)" error={errors.notes?.message} {...register('notes')} />
      <div className="flex justify-end gap-2 pt-2">
        <Button type="submit" variant="primary" loading={loading}>
          Submit feedback
        </Button>
      </div>
    </form>
  );
}