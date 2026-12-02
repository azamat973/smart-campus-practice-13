import { useMemo, useState } from 'react';
import { Building2, Search, RefreshCw, Users, Monitor, SlidersHorizontal, Sparkles } from 'lucide-react';
import type { CheckResult, Equipment, Room } from './types';
import { sampleRooms, MAX_BOOKING_MINUTES, ALL_EQUIPMENT } from './data';
import { checkAvailability } from './lib/availability';
import { filterRooms } from './lib/filterLogic';
import { formatTime, parseTime, getNextPreset } from './lib/validate';
import { RoomCard } from './components/RoomCard';
import { TimeInput } from './components/TimeInput';
import { ResultBanner } from './components/ResultBanner';
import { ExplainCard } from './components/ExplainCard';
import { explainAvailability, deriveReasonCode, type ExplainOutput } from './lib/explainAvailability';
 
function App() {
  const [rooms] = useState<Room[]>(sampleRooms);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [currentTimeInput, setCurrentTimeInput] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });
  const currentTime = parseTime(currentTimeInput);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [explanation, setExplanation] = useState<ExplainOutput | null>(null);
  const [explainLoading, setExplainLoading] = useState(false);
 
  // Filters
  const [capacityInput, setCapacityInput] = useState('');
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment[]>([]);
 
  const requiredCapacity = (() => {
    const n = parseInt(capacityInput, 10);
    return Number.isFinite(n) && n > 0 ? n : null;
  })();
 
  const toggleEquipment = (eq: Equipment) => {
    setSelectedEquipment((prev) =>
      prev.includes(eq) ? prev.filter((e) => e !== eq) : [...prev, eq],
    );
  };
 
  const filteredRooms = useMemo(
    () => filterRooms(rooms, { capacity: requiredCapacity, equipment: selectedEquipment }),
    [rooms, requiredCapacity, selectedEquipment],
  );
 
  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) ?? null,
    [rooms, selectedRoomId],
  );
 
  const clearFeedback = () => {
    setResult(null);
    setExplanation(null);
  };

  const handleSelectRoom = (id: string) => {
    setSelectedRoomId(id);
    clearFeedback();
  };

  const changeStartTime = (value: string) => { setStartTime(value); clearFeedback(); };
  const changeEndTime = (value: string) => { setEndTime(value); clearFeedback(); };
  const changeCurrentTime = (value: string) => { setCurrentTimeInput(value); clearFeedback(); };
 
  const handleCheck = () => {
    const start = parseTime(startTime);
    const end = parseTime(endTime, true);
    setExplanation(null);
    if (currentTime === null) {
      setResult({ ok: false, message: 'Please enter a valid current time in HH:MM format.' });
      return;
    }
 
    if (start === null || end === null) {
      setResult({
        ok: false,
        message: 'Please enter valid start and end times in HH:MM format.',
      });
      return;
    }
 
    setResult(checkAvailability(start, end, currentTime, selectedRoom));
  };

  const handleExplain = () => {
    if (!result) return;
    if (currentTime === null) {
      setExplanation({ explanation: 'Please enter a valid current time before checking again.', isMock: true, isFallback: true });
      return;
    }
    setExplainLoading(true);
    try {
      const output = explainAvailability({
        roomLabel: selectedRoom?.name ?? '',
        startTime,
        endTime,
        isAvailable: result.ok,
        reasonCode: deriveReasonCode(result),
      });
      setExplanation(output);
    } catch {
      setExplanation({
        explanation: 'We could not generate a detailed explanation right now. Please rely on the confirmed status above.',
        isMock: true,
        isFallback: true,
      });
    } finally {
      setExplainLoading(false);
    }
  };
 
  const handleReset = () => {
    setSelectedRoomId(null);
    setStartTime('');
    setEndTime('');
    setResult(null);
    setExplanation(null);
    setCapacityInput('');
    setSelectedEquipment([]);
    const now = new Date();
    setCurrentTimeInput(
      `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    );
  };
 
  const resetToNow = () => {
    const now = new Date();
    changeCurrentTime(
      `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    );
  };
 
  const duration = (() => {
    const s = parseTime(startTime);
    const e = parseTime(endTime, true);
    if (s === null || e === null || e <= s) return null;
    return e - s;
  })();
 
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-600 text-white">
              <Building2 size={22} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Smart Campus</h1>
              <p className="text-xs text-slate-500">Room Availability Checker</p>
            </div>
          </div>
          <button
            onClick={resetToNow}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCw size={15} />
            <span className="hidden sm:inline">Current: {currentTime === null ? '—' : formatTime(currentTime)}</span>
            <span className="sm:hidden">{currentTime === null ? '—' : formatTime(currentTime)}</span>
          </button>
        </div>
      </header>
 
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
          {/* Left: filters + room list */}
          <section>
            {/* Filters */}
            <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="mb-3 flex items-center gap-2">
                <SlidersHorizontal size={16} className="text-slate-400" />
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Filters
                </h2>
              </div>
 
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Capacity */}
                <div className="flex flex-col gap-1.5">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                    <Users size={15} className="text-slate-400" />
                    Minimum capacity
                  </label>
                  <input
                    type="number"
                    min={1}
                    inputMode="numeric"
                    placeholder="e.g. 30"
                    value={capacityInput}
                    onChange={(e) => setCapacityInput(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </div>
 
                {/* Equipment */}
                <div className="flex flex-col gap-1.5">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                    <Monitor size={15} className="text-slate-400" />
                    Equipment
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ALL_EQUIPMENT.map((eq) => {
                      const active = selectedEquipment.includes(eq);
                      return (
                        <button
                          key={eq}
                          type="button"
                          onClick={() => toggleEquipment(eq)}
                          aria-pressed={active}
                          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                            active
                              ? 'border-sky-500 bg-sky-50 text-sky-700'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <span
                            className={`mr-1.5 inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border text-[10px] leading-none transition ${
                              active ? 'border-sky-600 bg-sky-600 text-white' : 'border-slate-300 bg-white'
                            }`}
                          >
                            {active ? '✓' : ''}
                          </span>
                          {eq}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
 
              {(requiredCapacity !== null || selectedEquipment.length > 0) && (
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Showing {filteredRooms.length} of {rooms.length} rooms
                  </span>
                  <button
                    onClick={() => {
                      setCapacityInput('');
                      setSelectedEquipment([]);
                    }}
                    className="font-medium text-sky-600 hover:text-sky-700"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>
 
            {/* Room list header */}
            <div className="mb-4 flex items-center gap-2">
              <Search size={18} className="text-slate-400" />
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Choose a room
              </h2>
            </div>
 
            {/* Room list / empty state */}
            {filteredRooms.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {filteredRooms.map((room) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    selected={room.id === selectedRoomId}
                    onSelect={() => handleSelectRoom(room.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <Search size={32} className="mb-3 text-slate-300" />
                <p className="text-base font-semibold text-slate-700">
                  Сұранысыңызға сай бөлме табылмады
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Try lowering the capacity or removing some equipment filters.
                </p>
              </div>
            )}
          </section>
 
          {/* Right: booking form */}
          <section className="lg:sticky lg:top-6 lg:self-start">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-base font-bold text-slate-900">Check availability</h2>
              <p className="mt-1 text-sm text-slate-500">
                Pick a room, enter a time range, and we'll tell you if it's free.
              </p>
 
              {/* Selected room summary */}
              {selectedRoom && (
                <div className="mt-4 rounded-lg bg-slate-50 px-3 py-2.5 text-sm">
                  <span className="text-slate-500">Selected: </span>
                  <span className="font-medium text-slate-900">{selectedRoom.name}</span>
                </div>
              )}
 
              {/* Current time reference */}
              <div className="mt-4">
                <TimeInput
                  label="Current time (reference)"
                  value={currentTimeInput}
                  onChange={changeCurrentTime}
                />
                <p className="mt-1 text-xs text-slate-400">
                  Set this earlier than your start time. Defaults to now.
                </p>
              </div>
 
              {/* Time inputs */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <TimeInput label="Start time" value={startTime} onChange={changeStartTime} />
                <TimeInput label="End time" value={endTime} onChange={changeEndTime} allowEndOfDay />
              </div>
 
              {/* Duration hint */}
              {duration !== null && (
                <p
                  className={`mt-2 text-xs ${
                    duration > MAX_BOOKING_MINUTES ? 'text-amber-600' : 'text-slate-500'
                  }`}
                >
                  Duration: {duration} min{duration > MAX_BOOKING_MINUTES ? ` — exceeds the ${MAX_BOOKING_MINUTES}-minute limit` : ''}
                </p>
              )}
 
              {/* Quick presets */}
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  { label: 'Next 60 min', mins: 60 },
                  { label: 'Next 90 min', mins: 90 },
                  { label: 'Next 120 min', mins: 120 },
                ].map((preset) => {
                  const slot = currentTime === null ? null : getNextPreset(currentTime, preset.mins);
                  return (
                    <button
                      key={preset.label}
                      disabled={!slot}
                      title={!slot ? 'This full duration cannot fit today, or current time is invalid.' : undefined}
                      onClick={() => {
                        if (!slot) return;
                        setStartTime(formatTime(slot.start));
                        setEndTime(formatTime(slot.end));
                        clearFeedback();
                      }}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-sky-400 hover:bg-sky-50 hover:text-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
 
              {/* Action buttons */}
              <div className="mt-5 flex gap-3">
                <button
                  onClick={handleCheck}
                  className="flex-1 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-300"
                >
                  Check availability
                </button>
                <button
                  onClick={handleReset}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Reset
                </button>
              </div>
 
              {/* Result */}
              <div className="mt-5">
                <ResultBanner result={result} />
              </div>

              {/* Explain availability (optional, mock) */}
              {result && (
                <div className="mt-3">
                  <button
                    onClick={handleExplain}
                    disabled={explainLoading}
                    className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-700 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Sparkles size={16} />
                    {explainLoading ? 'Explaining…' : 'Explain availability'}
                  </button>
                  {explanation && <ExplainCard output={explanation} />}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
 
      <footer className="border-t border-slate-200 py-4">
        <p className="text-center text-xs text-slate-400">
          Smart Campus · Fictional sample data · No real bookings are created
        </p>
      </footer>
    </div>
  );
}
 
export default App;