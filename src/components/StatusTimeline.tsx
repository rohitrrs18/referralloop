import { Check, Circle, X } from 'lucide-react';
import type { StatusHistoryEntry } from '../types';
import { formatDateTime, STATUS_LABELS, STATUS_ORDER } from '../lib/utils';

export function StatusTimeline({ history }: { history: StatusHistoryEntry[] }) {
  if (history.length === 0) {
    return <p className="text-sm text-slate-500">No history yet.</p>;
  }
  return (
    <ol className="relative">
      {history.map((entry, i) => {
        const isTerminal = entry.status === 'rejected' || entry.status === 'cancelled';
        const isLast = i === history.length - 1;
        return (
          <li key={entry.id} className="relative pb-6 pl-8 last:pb-0">
            {!isLast && (
              <span className="absolute left-3 top-7 bottom-0 w-px bg-slate-200" aria-hidden />
            )}
            <span
              className={`absolute left-0 top-0 w-6 h-6 rounded-full flex items-center justify-center ${
                isTerminal
                  ? 'bg-red-100 text-red-600'
                  : entry.status === 'closed'
                  ? 'bg-teal-100 text-teal-600'
                  : 'bg-navy-100 text-navy-700'
              }`}
            >
              {isTerminal ? <X size={14} /> : entry.status === 'closed' ? <Check size={14} /> : <Circle size={10} />}
            </span>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-navy-900">
                {STATUS_LABELS[entry.status] ?? entry.status}
              </p>
              <p className="text-xs text-slate-500">{formatDateTime(entry.timestamp)}</p>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              by {entry.changed_by_name}
              {entry.note ? ` — ${entry.note}` : ''}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

export function StatusProgress({ currentStatus }: { currentStatus: string }) {
  const idx = STATUS_ORDER.indexOf(currentStatus);
  const isTerminal = currentStatus === 'rejected' || currentStatus === 'cancelled';
  return (
    <div className="flex items-center gap-1.5">
      {STATUS_ORDER.slice(0, 7).map((s, i) => {
        const reached = !isTerminal && i <= idx;
        return (
          <div
            key={s}
            className={`h-1.5 flex-1 rounded-full transition-colors ${reached ? 'bg-teal-500' : 'bg-slate-200'}`}
            title={STATUS_LABELS[s]}
          />
        );
      })}
    </div>
  );
}