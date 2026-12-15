import { useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { DATASET_SUMMARY, MODEL_WEIGHTS } from '../data/spamModel';

export function DatasetSplitSection() {
  const [splitMode, setSplitMode] = useState<'stratified' | 'unstratified'>('stratified');

  const testNormal = splitMode === 'stratified' ? DATASET_SUMMARY.testNormal : 14;
  const testSpam = splitMode === 'stratified' ? DATASET_SUMMARY.testSpam : 4;
  const trainNormal = DATASET_SUMMARY.normalCount - testNormal;
  const trainSpam = DATASET_SUMMARY.spamCount - testSpam;

  const testSpamPct = Math.round((testSpam / DATASET_SUMMARY.testRows) * 100);
  const trainSpamPct = Math.round((trainSpam / DATASET_SUMMARY.trainRows) * 100);

  return (
    <section id="data-split" className="scroll-mt-20 border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              Checks 01 &amp; 02 · Dataset Balance &amp; Baseline Fit
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Stratified 70/30 Split &amp; Logistic Regression Fit
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              The 60 synthetic messages in <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">messages.csv</code>{' '}
              contain 36 normal and 24 spam rows (60% / 40%). Stratifying on{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">Label</code>{' '}
              locks that exact class balance into the 18-row test split.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setSplitMode('stratified')}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                splitMode === 'stratified'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Stratified (notebook)
            </button>
            <button
              type="button"
              onClick={() => setSplitMode('unstratified')}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                splitMode === 'unstratified'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unstratified risk
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Left: Split Breakdown */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Class Distribution Across Splits
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  test_size=0.3 · random_state=1 ·{' '}
                  {splitMode === 'stratified' ? 'stratify=Label' : 'stratify=None (illustrative)'}
                </p>
              </div>
              <span className="font-mono text-sm font-medium tabular-nums text-slate-700">
                60 total rows
              </span>
            </div>

            <div className="mt-5 space-y-5">
              {/* Full dataset bar */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800">Full dataset (messages.csv)</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    36 normal (60%) · 24 spam (40%)
                  </span>
                </div>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className="bg-sky-600 transition-all duration-200" style={{ width: '60%' }} />
                  <div className="bg-amber-600 transition-all duration-200" style={{ width: '40%' }} />
                </div>
              </div>

              {/* Train split bar */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800">Training set (42 rows · 70%)</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    {trainNormal} normal ({100 - trainSpamPct}%) · {trainSpam} spam ({trainSpamPct}%)
                  </span>
                </div>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="bg-sky-600 transition-all duration-200"
                    style={{ width: `${(trainNormal / DATASET_SUMMARY.trainRows) * 100}%` }}
                  />
                  <div
                    className="bg-amber-600 transition-all duration-200"
                    style={{ width: `${(trainSpam / DATASET_SUMMARY.trainRows) * 100}%` }}
                  />
                </div>
              </div>

              {/* Test split bar */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800">Test set (18 rows · 30%)</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    {testNormal} normal ({100 - testSpamPct}%) · {testSpam} spam ({testSpamPct}%)
                  </span>
                </div>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="bg-sky-600 transition-all duration-200"
                    style={{ width: `${(testNormal / DATASET_SUMMARY.testRows) * 100}%` }}
                  />
                  <div
                    className="bg-amber-600 transition-all duration-200"
                    style={{ width: `${(testSpam / DATASET_SUMMARY.testRows) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-2.5 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-600">
              {splitMode === 'stratified' ? (
                <>
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold text-slate-900">Balanced evaluation:</strong>{' '}
                    With only 18 test rows, <code className="font-mono">stratify=y</code> preserves
                    11 normal (61%) and 7 spam (39%) messages so test accuracy reflects both classes
                    fairly.
                  </span>
                </>
              ) : (
                <>
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold text-slate-900">Why unstratified splits skew:</strong>{' '}
                    Without stratification, a small 18-row sample can randomly receive far fewer spam
                    examples (e.g. only 4 of 18), making accuracy look artificially high even if the
                    model misses spam.
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Right: LogisticRegression Model & Accuracy Summary */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                LogisticRegression Baseline (Threshold 0.50)
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Trained on Links, Exclamations, and UnknownSender
              </p>

              <div className="mt-5 grid grid-cols-2 gap-4 border-y border-slate-200 py-4">
                <div>
                  <p className="text-xs text-slate-500">Test Accuracy</p>
                  <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                    0.889
                  </p>
                  <p className="mt-0.5 font-mono text-xs tabular-nums text-slate-600">
                    16 / 18 correct
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Single-Row Sensitivity</p>
                  <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                    ±5.6%
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    1 / 18 rows per flip
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-medium text-slate-700">Calibrated Log-Odds Equation</p>
                <div className="mt-2 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-xs text-slate-800">
                  z = {MODEL_WEIGHTS.intercept} + {MODEL_WEIGHTS.links}·Links +{' '}
                  {MODEL_WEIGHTS.exclamations}·Exclamations + {MODEL_WEIGHTS.unknownSender}·UnknownSender
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-600">
              Because 18 test messages are a small sample, each single message shifts accuracy by
              5.6 percentage points. Inspecting the confusion matrix shows{' '}
              <span className="font-medium text-slate-900">which</span> 2 messages were missed.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
