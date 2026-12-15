import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy, Download, RotateCcw } from 'lucide-react';
import {
  DEFAULT_REFLECTION_DRAFT,
  NotebookDocument,
  ReflectionDraft,
  patchNotebookWithReflections,
} from '../data/spamModel';

interface SubmissionPrepSectionProps {
  notebook: NotebookDocument | null;
  notebookError: string | null;
  reflection: ReflectionDraft;
  onReflectionChange: (updated: ReflectionDraft) => void;
  onDownloadNotebook: () => void;
}

interface ChecklistItem {
  id: string;
  label: string;
  detail: string;
}

const SUBMISSION_CHECKS: ChecklistItem[] = [
  {
    id: 'split',
    label: 'Load messages.csv & stratified 70/30 split',
    detail: '60 rows (36 normal, 24 spam) split with test_size=0.3, random_state=1, stratify=Label -> 42 train / 18 test.',
  },
  {
    id: 'accuracy',
    label: 'Train LogisticRegression & report test accuracy',
    detail: 'Trained on Links, Exclamations, UnknownSender -> test accuracy 0.889 (16/18 correct).',
  },
  {
    id: 'matrix',
    label: 'Confusion matrix ordered normal, spam & four cells explained',
    detail: 'TN=11 (normal predicted normal), FP=0 (normal marked spam), FN=2 (missed spam), TP=5 (caught spam).',
  },
  {
    id: 'mistake',
    label: 'Rewrite mistake comparison & reflections in your own words',
    detail: 'Replace the template prompts in cells 7 and 11 before exporting or sharing your Drive link.',
  },
  {
    id: 'permissions',
    label: 'Verify Google Drive view-only access in a private window',
    detail: 'Ensure the .ipynb (and any Google Drive video—no YouTube links) opens without login in incognito mode.',
  },
];

export function SubmissionPrepSection({
  notebook,
  notebookError,
  reflection,
  onReflectionChange,
  onDownloadNotebook,
}: SubmissionPrepSectionProps) {
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({
    split: true,
    accuracy: true,
    matrix: true,
    mistake: false,
    permissions: false,
  });
  const [showNotebookCells, setShowNotebookCells] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const completedCount = Object.values(checkedIds).filter(Boolean).length;

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopySummary = async () => {
    const summaryText = [
      'Milestone 2: First spam classifier — Submission Summary',
      '1. Dataset & Split: 60 rows (36 normal, 24 spam); test_size=0.3, random_state=1, stratify=Label -> 42 train / 18 test (11 normal, 7 spam).',
      '2. Model & Accuracy: LogisticRegression on [Links, Exclamations, UnknownSender] -> 0.889 (16/18 correct).',
      '3. Confusion Matrix (normal, spam): TN=11, FP=0, FN=2, TP=5.',
      `4. Which Mistake Matters More: ${reflection.mistakeComparison}`,
      `5. What I Learned: ${reflection.whatILearned}`,
      `6. What I Changed: ${reflection.whatIChanged}`,
    ].join('\n\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      setCopiedSummary(false);
    }
  };

  const previewNotebook = notebook ? patchNotebookWithReflections(notebook, reflection) : null;

  return (
    <section id="submission-prep" className="scroll-mt-20 bg-slate-50">
      <div className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              Pre-Submission Editor · Personalize &amp; Export Notebook
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Personalize Your Reflections &amp; Verify Submission
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Your attached <code className="font-mono text-xs">spam-classifier_8ba34648.ipynb</code>{' '}
              still contains placeholder prompts asking you to rewrite the mistake analysis and
              reflections in your own words. Edit them here and download the updated notebook.
            </p>
          </div>

          <div className="font-mono text-xs tabular-nums text-slate-600">
            {completedCount} / {SUBMISSION_CHECKS.length} checks confirmed
          </div>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Left: Editable Reflection Fields */}
          <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Your Written Notebook Answers
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Injected directly into the markdown cells when you download the updated .ipynb
                </p>
              </div>
              <button
                type="button"
                onClick={() => onReflectionChange(DEFAULT_REFLECTION_DRAFT)}
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset text
              </button>
            </div>

            <div>
              <label
                htmlFor="mistake-comparison"
                className="block text-xs font-semibold text-slate-800"
              >
                Required Check 4 — Which mistake matters more (using TN=11, FP=0, FN=2, TP=5)
              </label>
              <textarea
                id="mistake-comparison"
                rows={4}
                value={reflection.mistakeComparison}
                onChange={(e) =>
                  onReflectionChange({ ...reflection, mistakeComparison: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm leading-relaxed text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="what-i-learned" className="block text-xs font-semibold text-slate-800">
                What I learned
              </label>
              <textarea
                id="what-i-learned"
                rows={3}
                value={reflection.whatILearned}
                onChange={(e) =>
                  onReflectionChange({ ...reflection, whatILearned: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm leading-relaxed text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="what-i-changed" className="block text-xs font-semibold text-slate-800">
                What I changed
              </label>
              <textarea
                id="what-i-changed"
                rows={2}
                value={reflection.whatIChanged}
                onChange={(e) =>
                  onReflectionChange({ ...reflection, whatIChanged: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm leading-relaxed text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={onDownloadNotebook}
                disabled={!notebook}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Updated .ipynb
              </button>

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                {copiedSummary ? (
                  <>
                    <Check className="h-4 w-4 text-sky-600" aria-hidden="true" />
                    Copied summary
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy Submission Summary
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Pre-Submission Checklist */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <h3 className="text-base font-semibold text-slate-900">Before Submitting Checklist</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Confirm every requirement and Drive sharing setting before locking evidence
            </p>

            <div className="mt-4 divide-y divide-slate-100">
              {SUBMISSION_CHECKS.map((item) => {
                const checked = Boolean(checkedIds[item.id]);
                return (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-start gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCheck(item.id)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-600"
                    />
                    <div>
                      <div
                        className={`text-xs font-semibold ${
                          checked ? 'text-slate-900' : 'text-slate-800'
                        }`}
                      >
                        {item.label}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{item.detail}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
              <strong className="font-semibold text-slate-900">Submission reminder:</strong>{' '}
              Provide one reviewable Google Drive view-only link (or companion link in the note),
              confirm access in a private browser window, and keep any video evidence on Google
              Drive rather than YouTube.
            </div>
          </div>
        </div>

        {/* Collapsible Notebook Cell Viewer */}
        <div className="mt-8 rounded-xl border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => setShowNotebookCells((prev) => !prev)}
            className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-slate-50"
          >
            <div>
              <span className="text-sm font-semibold text-slate-900">
                Inspect Attached Notebook Cells ({previewNotebook?.cells.length ?? 13} cells)
              </span>
              <span className="ml-3 text-xs text-slate-500">
                spam-classifier_8ba34648.ipynb · Live preview with your edits
              </span>
            </div>
            {showNotebookCells ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            )}
          </button>

          {showNotebookCells && (
            <div className="divide-y divide-slate-200 border-t border-slate-200 px-6 py-4">
              {notebookError && (
                <p className="py-3 text-xs text-rose-600">
                  Could not load notebook asset: {notebookError}
                </p>
              )}

              {previewNotebook?.cells.map((cell, index) => (
                <div key={index} className="py-4">
                  <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono">
                      Cell {index + 1} · {cell.cell_type}
                      {cell.execution_count ? ` [${cell.execution_count}]` : ''}
                    </span>
                  </div>
                  <pre
                    className={`overflow-x-auto whitespace-pre-wrap rounded-lg p-3 text-xs leading-relaxed ${
                      cell.cell_type === 'code'
                        ? 'border border-slate-200 bg-slate-900 font-mono text-slate-100'
                        : 'border border-slate-200 bg-slate-50 font-sans text-slate-800'
                    }`}
                  >
                    {cell.source.join('')}
                  </pre>
                  {cell.outputs && cell.outputs.length > 0 && (
                    <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-700">
                      {cell.outputs.map((out, oIdx) => (
                        <pre key={oIdx} className="overflow-x-auto whitespace-pre-wrap">
                          {out.text?.join('') || out.data?.['text/plain']?.join('') || ''}
                        </pre>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
