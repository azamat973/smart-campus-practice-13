import { useId } from 'react';
import { Clock } from 'lucide-react';

interface TimeInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  allowEndOfDay?: boolean;
}

export function TimeInput({ label, value, onChange, allowEndOfDay = false }: TimeInputProps) {
  const id = useId();
  const endOfDay = allowEndOfDay && value === '24:00';
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-slate-700">{label}</label>
      <div className="relative">
        <Clock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          id={id}
          type={endOfDay ? 'text' : 'time'}
          readOnly={endOfDay}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
        />
      </div>
      {allowEndOfDay && (
        <label className="flex items-center gap-1.5 text-xs text-slate-600">
          <input type="checkbox" checked={endOfDay} onChange={(e) => onChange(e.target.checked ? '24:00' : '')} />
          End of day (24:00)
        </label>
      )}
    </div>
  );
}
