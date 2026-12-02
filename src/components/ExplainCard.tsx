import { Sparkles, AlertTriangle } from 'lucide-react';
import type { ExplainOutput } from '../lib/explainAvailability';

interface ExplainCardProps {
  output: ExplainOutput;
}

export function ExplainCard({ output }: ExplainCardProps) {
  return (
    <div
      className="mt-3 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
      aria-label="AI Explanation (Mock)"
    >
      <Sparkles size={20} className="mt-0.5 shrink-0 text-amber-500" />
      <div>
        <div className="flex items-center gap-2">
          <p className="font-semibold">AI Explanation (Mock)</p>
          {output.isFallback && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-700">
              <AlertTriangle size={11} />
              Fallback
            </span>
          )}
        </div>
        <p className="mt-0.5 text-amber-800">{output.explanation}</p>
        <p className="mt-1 text-[11px] text-amber-500">
          This is a simulated explanation. Always trust the confirmed status above.
        </p>
      </div>
    </div>
  );
}
