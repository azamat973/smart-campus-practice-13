import { MapPin, Users, Ban, CheckCircle2 } from 'lucide-react';
import type { Room } from '../types';
import { formatTime } from '../lib/validate';

interface RoomCardProps {
  room: Room;
  selected: boolean;
  onSelect: () => void;
}

export function RoomCard({ room, selected, onSelect }: RoomCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`group w-full rounded-xl border p-4 text-left transition ${
        selected
          ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-200'
          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold text-slate-900">{room.name}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <MapPin size={13} /> {room.building}
            </span>
            <span className="flex items-center gap-1">
              <Users size={13} /> {room.capacity}
            </span>
          </div>
          {room.equipment.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {room.equipment.map((eq) => (
                <span
                  key={eq}
                  className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600"
                >
                  {eq}
                </span>
              ))}
            </div>
          )}
        </div>
        {room.blocked ? (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
            <Ban size={13} /> Blocked
          </span>
        ) : (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
            <CheckCircle2 size={13} /> Open
          </span>
        )}
      </div>

      {room.bookings.length > 0 && (
        <div className="mt-3 space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Existing bookings
          </p>
          {room.bookings.map((b, i) => (
            <div key={i} className="flex items-center justify-between text-xs text-slate-600">
              <span className="truncate">{b.title}</span>
              <span className="shrink-0 font-mono text-slate-400">
                {formatTime(b.start)}–{formatTime(b.end)}
              </span>
            </div>
          ))}
        </div>
      )}
    </button>
  );
}
