import { CheckCircle2, XCircle, Info } from 'lucide-react';
import type { CheckResult } from '../types';

interface ResultBannerProps {
  result: CheckResult | null;
}

export function ResultBanner({ result }: ResultBannerProps) {
  if (!result) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
        <Info size={20} className="shrink-0 text-slate-400" />
        Select a room and enter a time range, then check availability.
      </div>
    );
  }

  if (result.ok) {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
        <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600" />
        <div>
          <p className="font-semibold">Available</p>
          <p className="mt-0.5 text-emerald-700">{result.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
      <XCircle size={20} className="mt-0.5 shrink-0 text-red-600" />
      <div>
        <p className="font-semibold">Unavailable</p>
        <p className="mt-0.5 text-red-700">{result.message}</p>
      </div>
    </div>
  );
}
