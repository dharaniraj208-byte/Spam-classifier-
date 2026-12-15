import { useState } from 'react';
import { AlertTriangle, CheckCircle2, MailCheck, ShieldAlert } from 'lucide-react';
import { ConfusionCellKey, EvaluationResult } from '../data/spamModel';

interface ConfusionMatrixLabProps {
  evaluation: EvaluationResult;
  threshold: number;
}

interface CellMeta {
  key: ConfusionCellKey;
  title: string;
  shortLabel: string;
  actualLabel: string;
  predictedLabel: string;
  meaning: string;
  inboxImpact: string;
}

const CELL_META: Record<ConfusionCellKey, CellMeta> = {
  tn: {
    key: 'tn',
    title: 'True Negative (TN)',
    shortLabel: 'Correct normal',
    actualLabel: 'actual normal',
    predictedLabel: 'predicted normal',
    meaning: 'Normal messages that the model correctly allowed into the inbox.',
    inboxImpact: 'Desired outcome: legitimate mail reaches the reader without interruption.',
  },
  fp: {
    key: 'fp',
    title: 'False Positive (FP)',
    shortLabel: 'Normal marked as spam',
    actualLabel: 'actual normal',
    predictedLabel: 'predicted spam',
    meaning: 'Normal messages that the model mistakenly flagged and routed to spam.',
    inboxImpact:
      'High inbox cost: a real message from a classmate, instructor, or bank may go unread in the spam folder.',
  },
  fn: {
    key: 'fn',
    title: 'False Negative (FN)',
    shortLabel: 'Missed spam',
    actualLabel: 'actual spam',
    predictedLabel: 'predicted normal',
    meaning: 'Spam messages that slipped past the model and landed in the normal inbox.',
    inboxImpact:
      'Lower inbox cost (though still annoying/risky for phishing): the user sees it in their inbox and can delete it.',
  },
  tp: {
    key: 'tp',
    title: 'True Positive (TP)',
    shortLabel: 'Caught spam',
    actualLabel: 'actual spam',
    predictedLabel: 'predicted spam',
    meaning: 'Spam messages that the model correctly caught and filtered out.',
    inboxImpact: 'Desired outcome: unwanted promotional or suspicious messages are blocked.',
  },
};

export function ConfusionMatrixLab({ evaluation, threshold }: ConfusionMatrixLabProps) {
  const [selectedCell, setSelectedCell] = useState<ConfusionCellKey>('fn');

  const counts: Record<ConfusionCellKey, number> = {
    tn: evaluation.tn,
    fp: evaluation.fp,
    fn: evaluation.fn,
    tp: evaluation.tp,
  };

  const activeMeta = CELL_META[selectedCell];
  const matchingRows = evaluation.classifiedRows.filter((r) => r.cell === selectedCell);

  const renderCellButton = (key: ConfusionCellKey) => {
    const isSelected = selectedCell === key;
    const count = counts[key];
    const meta = CELL_META[key];
    const isError = key === 'fp' || key === 'fn';

    let accentStyle = 'border-slate-200 bg-white hover:border-slate-300';
    if (isSelected) {
      accentStyle = isError
        ? 'border-amber-600 bg-amber-50/70 ring-1 ring-amber-600'
        : 'border-sky-600 bg-sky-50/70 ring-1 ring-sky-600';
    } else if (count > 0 && isError) {
      accentStyle = 'border-amber-200 bg-amber-50/40 hover:border-amber-400';
    }

    return (
      <button
        type="button"
        onClick={() => setSelectedCell(key)}
        className={`group flex flex-col justify-between rounded-xl border p-5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${accentStyle}`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold uppercase tracking-wide text-slate-500">
            {key.toUpperCase()}
          </span>
          {key === 'tn' && <MailCheck className="h-4 w-4 text-sky-600" aria-hidden="true" />}
          {key === 'tp' && <CheckCircle2 className="h-4 w-4 text-sky-600" aria-hidden="true" />}
          {key === 'fp' && <ShieldAlert className="h-4 w-4 text-rose-600" aria-hidden="true" />}
          {key === 'fn' && <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />}
        </div>

        <div className="my-3 font-mono text-4xl font-semibold tabular-nums text-slate-900">
          {count}
        </div>

        <div className="text-xs font-medium text-slate-700">{meta.shortLabel}</div>
      </button>
    );
  };

  return (
    <section id="confusion-matrix" className="scroll-mt-20 border-b border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              Checks 03 &amp; 04 · Confusion Matrix Ordered (normal, spam)
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Inspect Every Cell &amp; Compare Error Costs
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Click any cell in the 2×2 matrix (<code className="font-mono text-xs">labels=[&quot;normal&quot;, &quot;spam&quot;]</code>)
              to verify what it counts and see which of the 18 test messages fall inside it at
              threshold <span className="font-mono font-medium tabular-nums">{threshold.toFixed(2)}</span>.
            </p>
          </div>
          <div className="font-mono text-xs tabular-nums text-slate-600">
            TN={evaluation.tn} · FP={evaluation.fp} · FN={evaluation.fn} · TP={evaluation.tp}
          </div>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Left Zone: Interactive 2x2 Confusion Matrix */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
            <div className="mb-4 grid grid-cols-[96px_1fr_1fr] items-center gap-3 text-center">
              <div className="text-left text-xs font-medium text-slate-400">Actual \ Pred</div>
              <div className="font-mono text-xs font-semibold text-slate-700">predicted normal</div>
              <div className="font-mono text-xs font-semibold text-slate-700">predicted spam</div>
            </div>

            <div className="grid grid-cols-[96px_1fr_1fr] items-stretch gap-3">
              {/* Row 1: actual normal */}
              <div className="flex items-center font-mono text-xs font-semibold text-slate-700">
                actual normal
              </div>
              {renderCellButton('tn')}
              {renderCellButton('fp')}

              {/* Row 2: actual spam */}
              <div className="flex items-center font-mono text-xs font-semibold text-slate-700">
                actual spam
              </div>
              {renderCellButton('fn')}
              {renderCellButton('tp')}
            </div>

            {/* Matrix Summary Footer */}
            <div className="mt-6 grid grid-cols-3 gap-4 border-t border-slate-200 pt-4 text-center">
              <div>
                <p className="text-xs text-slate-500">Accuracy</p>
                <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-slate-900">
                  {evaluation.accuracy.toFixed(3)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Spam Precision</p>
                <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-slate-900">
                  {evaluation.precision.toFixed(3)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Spam Recall</p>
                <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-slate-900">
                  {evaluation.recall.toFixed(3)}
                </p>
              </div>
            </div>
          </div>

          {/* Right Zone: Cell Inspector & Matching Test Messages */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="font-mono text-xs text-slate-500">
                  {activeMeta.actualLabel} · {activeMeta.predictedLabel}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-slate-900">
                  {activeMeta.title} — {counts[selectedCell]} message
                  {counts[selectedCell] === 1 ? '' : 's'}
                </h3>
              </div>
              <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
                {counts[selectedCell]}/18
              </span>
            </div>

            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
              <p>
                <strong className="font-semibold text-slate-900">What it counts:</strong>{' '}
                {activeMeta.meaning}
              </p>
              <p>
                <strong className="font-semibold text-slate-900">Practical impact:</strong>{' '}
                {activeMeta.inboxImpact}
              </p>
            </div>

            <div className="mt-5 border-t border-slate-200 pt-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Test rows in this cell ({matchingRows.length})
                </span>
                <span className="text-xs text-slate-500">Links · Excl · Unknown · P(spam)</span>
              </div>

              {matchingRows.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-center text-xs text-slate-500">
                  0 test messages fall into {activeMeta.title} at threshold{' '}
                  <span className="font-mono font-medium">{threshold.toFixed(2)}</span>. Try
                  adjusting the threshold slider below to see how messages move between cells.
                </div>
              ) : (
                <div className="max-h-56 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
                  {matchingRows.map((row) => (
                    <div
                      key={row.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                    >
                      <span className="truncate font-medium text-slate-800">{row.subject}</span>
                      <span className="shrink-0 font-mono tabular-nums text-slate-600">
                        {row.links}L · {row.exclamations}E · {row.unknownSender}U ·{' '}
                        <strong className="text-slate-900">{row.probability.toFixed(3)}</strong>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
