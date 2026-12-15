import { useState } from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  EvaluationResult,
  MessageFeatures,
  NOTEBOOK_DUMMY_CASES,
  predictLogit,
  predictSpamProbability,
} from '../data/spamModel';

interface ThresholdAndTesterLabProps {
  threshold: number;
  onThresholdChange: (value: number) => void;
  evaluation: EvaluationResult;
}

export function ThresholdAndTesterLab({
  threshold,
  onThresholdChange,
  evaluation,
}: ThresholdAndTesterLabProps) {
  const [customFeatures, setCustomFeatures] = useState<MessageFeatures>({
    links: 0,
    exclamations: 0,
    unknownSender: 0,
  });

  const customProbability = predictSpamProbability(customFeatures);
  const customLogit = predictLogit(customFeatures);
  const customPrediction = customProbability >= threshold ? 'spam' : 'normal';

  const svgWidth = 540;
  const svgHeight = 190;
  const padLeft = 86;
  const padRight = 24;
  const plotWidth = svgWidth - padLeft - padRight;
  const thresholdX = padLeft + threshold * plotWidth;

  const spamRows = evaluation.classifiedRows.filter((r) => r.actual === 'spam');
  const normalRows = evaluation.classifiedRows.filter((r) => r.actual === 'normal');

  return (
    <section id="threshold-lab" className="scroll-mt-20 border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500">
            Stretch Lab · Probability Threshold &amp; Dummy Case Testing
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            How Threshold Choice Shifts Precision, Recall &amp; Errors
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Raising the spam cutoff from <span className="font-mono">0.50</span> to{' '}
            <span className="font-mono">0.70</span> protects normal mail (0 false positives) but
            increases missed spam from 2 to 4. Drag the threshold below to see every test message
            cross the decision boundary.
          </p>
        </div>

        <div className="mt-8 grid items-stretch gap-8 lg:grid-cols-12">
          {/* Left Zone: Interactive Threshold Stage */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-6 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-slate-600" aria-hidden="true" />
                  <label
                    htmlFor="threshold-slider"
                    className="text-sm font-semibold text-slate-900"
                  >
                    Classification Threshold:{' '}
                    <span className="font-mono tabular-nums text-sky-700">
                      {threshold.toFixed(2)}
                    </span>
                  </label>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onThresholdChange(0.35)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      Math.abs(threshold - 0.35) < 0.01
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    0.35 Aggressive
                  </button>
                  <button
                    type="button"
                    onClick={() => onThresholdChange(0.5)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      Math.abs(threshold - 0.5) < 0.01
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    0.50 Default
                  </button>
                  <button
                    type="button"
                    onClick={() => onThresholdChange(0.7)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      Math.abs(threshold - 0.7) < 0.01
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    0.70 Stretch
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <input
                  id="threshold-slider"
                  type="range"
                  min={0.1}
                  max={0.95}
                  step={0.01}
                  value={threshold}
                  onChange={(e) => onThresholdChange(parseFloat(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-sky-600"
                />
                <div className="mt-1.5 flex justify-between font-mono text-[11px] tabular-nums text-slate-500">
                  <span>0.10 (flag aggressively)</span>
                  <span>0.50</span>
                  <span>0.95 (flag conservatively)</span>
                </div>
              </div>

              {/* Interactive SVG Plot of 18 Test Messages */}
              <div className="mt-6 rounded-lg border border-slate-200 bg-white p-3">
                <svg
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  className="h-auto w-full overflow-visible"
                  role="img"
                  aria-label="Test messages plotted by predicted spam probability relative to threshold"
                >
                  {/* Shading for Predicted Normal vs Predicted Spam */}
                  <rect
                    x={padLeft}
                    y={16}
                    width={Math.max(0, thresholdX - padLeft)}
                    height={128}
                    fill="#F8FAFC"
                  />
                  <rect
                    x={thresholdX}
                    y={16}
                    width={Math.max(0, padLeft + plotWidth - thresholdX)}
                    height={128}
                    fill="#FEF2F2"
                    opacity={0.55}
                  />

                  {/* Axis gridlines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
                    const x = padLeft + tick * plotWidth;
                    return (
                      <g key={tick}>
                        <line
                          x1={x}
                          y1={16}
                          x2={x}
                          y2={144}
                          stroke="#E2E8F0"
                          strokeWidth={1}
                        />
                        <text
                          x={x}
                          y={162}
                          textAnchor="middle"
                          className="fill-slate-500 font-mono text-[10px]"
                        >
                          {tick.toFixed(2)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Track Labels */}
                  <text
                    x={8}
                    y={56}
                    className="fill-slate-700 font-sans text-[11px] font-semibold"
                  >
                    Actual spam
                  </text>
                  <line x1={padLeft} y1={52} x2={padLeft + plotWidth} y2={52} stroke="#E2E8F0" />

                  <text
                    x={8}
                    y={112}
                    className="fill-slate-700 font-sans text-[11px] font-semibold"
                  >
                    Actual normal
                  </text>
                  <line x1={padLeft} y1={108} x2={padLeft + plotWidth} y2={108} stroke="#E2E8F0" />

                  {/* Plotted Spam Points */}
                  {spamRows.map((row, idx) => {
                    const cx = padLeft + row.probability * plotWidth;
                    const cy = 52 + ((idx % 2 === 0 ? -1 : 1) * 7);
                    const isError = row.cell === 'fn';
                    return (
                      <g key={row.id}>
                        <title>
                          {`${row.subject} — P(spam)=${row.probability.toFixed(3)} (${
                            isError ? 'Missed spam / FN' : 'Caught spam / TP'
                          })`}
                        </title>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={5.5}
                          fill={isError ? '#D97706' : '#0284C7'}
                          stroke="#FFFFFF"
                          strokeWidth={1.5}
                        />
                      </g>
                    );
                  })}

                  {/* Plotted Normal Points */}
                  {normalRows.map((row, idx) => {
                    const cx = padLeft + row.probability * plotWidth;
                    const cy = 108 + ((idx % 3) - 1) * 8;
                    const isError = row.cell === 'fp';
                    return (
                      <g key={row.id}>
                        <title>
                          {`${row.subject} — P(spam)=${row.probability.toFixed(3)} (${
                            isError ? 'False alarm / FP' : 'Correct normal / TN'
                          })`}
                        </title>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={5.5}
                          fill={isError ? '#DC2626' : '#0284C7'}
                          stroke="#FFFFFF"
                          strokeWidth={1.5}
                        />
                      </g>
                    );
                  })}

                  {/* Movable Threshold Line */}
                  <line
                    x1={thresholdX}
                    y1={10}
                    x2={thresholdX}
                    y2={148}
                    stroke="#0F172A"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                  />
                  <text
                    x={thresholdX}
                    y={180}
                    textAnchor="middle"
                    className="fill-slate-900 font-mono text-[10px] font-semibold"
                  >
                    Cutoff = {threshold.toFixed(2)}
                  </text>
                </svg>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 rounded-full bg-sky-600" />
                      Correct (TN / TP)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-600" />
                      Missed spam (FN)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 rounded-full bg-rose-600" />
                      Normal marked spam (FP)
                    </span>
                  </div>
                  <span className="font-mono text-slate-500">18 test messages</span>
                </div>
              </div>
            </div>

            {/* Live Metrics Strip */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] text-slate-500">Accuracy</p>
                <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-slate-900">
                  {evaluation.accuracy.toFixed(3)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] text-slate-500">Spam Precision</p>
                <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-slate-900">
                  {evaluation.precision.toFixed(3)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] text-slate-500">Spam Recall</p>
                <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-slate-900">
                  {evaluation.recall.toFixed(3)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] text-slate-500">Errors (FP / FN)</p>
                <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-slate-900">
                  {evaluation.fp} / {evaluation.fn}
                </p>
              </div>
            </div>
          </div>

          {/* Right Zone: Dummy & Custom Message Tester */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Dummy &amp; Boundary Message Tester
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Reproduces notebook cell 6 predictions live
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCustomFeatures({ links: 0, exclamations: 0, unknownSender: 0 })
                  }
                  className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
              </div>

              {/* Notebook Preset Buttons */}
              <div className="mt-4">
                <p className="mb-2 text-xs font-medium text-slate-600">Notebook Dummy Presets</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {NOTEBOOK_DUMMY_CASES.map((preset) => {
                    const active =
                      customFeatures.links === preset.features.links &&
                      customFeatures.exclamations === preset.features.exclamations &&
                      customFeatures.unknownSender === preset.features.unknownSender;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setCustomFeatures(preset.features)}
                        className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                          active
                            ? 'border-sky-600 bg-sky-50 text-sky-950'
                            : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className="truncate text-xs font-semibold">{preset.label}</div>
                        <div className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500">
                          [{preset.features.links}, {preset.features.exclamations},{' '}
                          {preset.features.unknownSender}]
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Feature Controls */}
              <div className="mt-5 space-y-4 border-t border-slate-200 pt-4">
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <label htmlFor="links-input" className="font-medium text-slate-800">
                      Links count
                    </label>
                    <span className="font-mono font-semibold tabular-nums text-slate-900">
                      {customFeatures.links} links
                    </span>
                  </div>
                  <input
                    id="links-input"
                    type="range"
                    min={0}
                    max={12}
                    step={1}
                    value={customFeatures.links}
                    onChange={(e) =>
                      setCustomFeatures((prev) => ({
                        ...prev,
                        links: parseInt(e.target.value, 10),
                      }))
                    }
                    className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-sky-600"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <label htmlFor="excl-input" className="font-medium text-slate-800">
                      Exclamation marks
                    </label>
                    <span className="font-mono font-semibold tabular-nums text-slate-900">
                      {customFeatures.exclamations} marks
                    </span>
                  </div>
                  <input
                    id="excl-input"
                    type="range"
                    min={0}
                    max={12}
                    step={1}
                    value={customFeatures.exclamations}
                    onChange={(e) =>
                      setCustomFeatures((prev) => ({
                        ...prev,
                        exclamations: parseInt(e.target.value, 10),
                      }))
                    }
                    className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-sky-600"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-medium text-slate-800">UnknownSender flag</span>
                  <div className="inline-flex rounded-lg bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() =>
                        setCustomFeatures((prev) => ({ ...prev, unknownSender: 0 }))
                      }
                      className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                        customFeatures.unknownSender === 0
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      0 · Known
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCustomFeatures((prev) => ({ ...prev, unknownSender: 1 }))
                      }
                      className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                        customFeatures.unknownSender === 1
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      1 · Unknown
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Prediction Result Readout */}
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">Predicted Probability P(spam)</p>
                  <p className="mt-0.5 font-mono text-3xl font-semibold tabular-nums text-slate-900">
                    {customProbability.toFixed(3)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">
                    Decision at {threshold.toFixed(2)}
                  </p>
                  <p
                    className={`mt-1 font-mono text-lg font-semibold ${
                      customPrediction === 'spam' ? 'text-rose-700' : 'text-sky-700'
                    }`}
                  >
                    {customPrediction === 'spam' ? '▲ SPAM' : '● NORMAL'}
                  </p>
                </div>
              </div>
              <p className="mt-2 border-t border-slate-200 pt-2 font-mono text-[11px] tabular-nums text-slate-500">
                Log-odds z = {customLogit.toFixed(3)} · σ(z) = {customProbability.toFixed(4)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
