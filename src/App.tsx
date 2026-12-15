import { useEffect, useMemo, useState } from 'react';
import { DatasetSplitSection } from './components/DatasetSplitSection';
import { ConfusionMatrixLab } from './components/ConfusionMatrixLab';
import { ThresholdAndTesterLab } from './components/ThresholdAndTesterLab';
import { SubmissionPrepSection } from './components/SubmissionPrepSection';
import {
  DEFAULT_REFLECTION_DRAFT,
  NotebookDocument,
  ReflectionDraft,
  TEST_MESSAGES,
  evaluateAtThreshold,
  patchNotebookWithReflections,
} from './data/spamModel';

export default function App() {
  const [threshold, setThreshold] = useState<number>(0.5);
  const [notebook, setNotebook] = useState<NotebookDocument | null>(null);
  const [notebookError, setNotebookError] = useState<string | null>(null);
  const [reflection, setReflection] = useState<ReflectionDraft>(DEFAULT_REFLECTION_DRAFT);

  useEffect(() => {
    let cancelled = false;
    fetch('/assets/aistudio/spam-classifier_8ba34648.ipynb')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.text();
      })
      .then((raw) => {
        if (cancelled) return;
        const cleaned = raw.replace(/^\uFEFF/, '');
        const parsed = JSON.parse(cleaned) as NotebookDocument;
        setNotebook(parsed);
        setNotebookError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setNotebookError(err instanceof Error ? err.message : 'Failed to load notebook');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const evaluation = useMemo(
    () => evaluateAtThreshold(TEST_MESSAGES, threshold),
    [threshold],
  );

  const handleDownloadNotebook = () => {
    if (!notebook) return;
    const patched = patchNotebookWithReflections(notebook, reflection);
    const json = JSON.stringify(patched, null, 1);
    const blob = new Blob([json], { type: 'application/x-ipynb+json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'spam-classifier-ready.ipynb';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar: 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-3.5">
          <a
            href="#top"
            className="whitespace-nowrap shrink-0 font-display text-lg font-bold tracking-tight text-slate-900"
          >
            Spam Classifier Lab
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a
              href="#data-split"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900"
            >
              Data &amp; Split
            </a>
            <a
              href="#confusion-matrix"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900"
            >
              Confusion Matrix
            </a>
            <a
              href="#threshold-lab"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900"
            >
              Threshold Lab
            </a>
            <a
              href="#submission-prep"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900"
            >
              Submission Prep
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadNotebook}
              disabled={!notebook}
              className="whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Download .ipynb
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Overview */}
        <section className="border-b border-slate-200 bg-slate-50">
          <div className="mx-auto max-w-6xl px-6 py-12 lg:py-14">
            <p className="text-xs font-medium text-slate-500">
              Milestone 2 · messages.csv · 60 synthetic messages · LogisticRegression
            </p>
            <h1 className="mt-3 max-w-3xl text-balance text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Verify Your First Spam Classifier Before Submitting
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
              Explore the 70/30 stratified split, inspect every cell of the confusion matrix
              ordered <code className="font-mono text-sm">normal, spam</code>, test how threshold
              shifts affect inbox errors, and export your notebook with your own written analysis.
            </p>

            {/* 4-column KPI strip */}
            <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-xs text-slate-500">Dataset &amp; Stratified Split</p>
                <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                  60 rows
                </p>
                <p className="mt-1 text-xs tabular-nums text-slate-600">
                  36 normal · 24 spam (42 / 18)
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-xs text-slate-500">
                  Test Accuracy ({threshold.toFixed(2)})
                </p>
                <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                  {evaluation.accuracy.toFixed(3)}
                </p>
                <p className="mt-1 font-mono text-xs tabular-nums text-slate-600">
                  {evaluation.correct}/{evaluation.total} test messages correct
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-xs text-slate-500">Normal Mail Protection</p>
                <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                  FP = {evaluation.fp}
                </p>
                <p className="mt-1 font-mono text-xs tabular-nums text-slate-600">
                  TN = {evaluation.tn} normal kept safe
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-xs text-slate-500">Spam Detection Recall</p>
                <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                  {evaluation.tp}/7 caught
                </p>
                <p className="mt-1 font-mono text-xs tabular-nums text-slate-600">
                  FN = {evaluation.fn} missed · recall {evaluation.recall.toFixed(3)}
                </p>
              </div>
            </div>
          </div>
        </section>

        <DatasetSplitSection />
        <ConfusionMatrixLab evaluation={evaluation} threshold={threshold} />
        <ThresholdAndTesterLab
          threshold={threshold}
          onThresholdChange={setThreshold}
          evaluation={evaluation}
        />
        <SubmissionPrepSection
          notebook={notebook}
          notebookError={notebookError}
          reflection={reflection}
          onReflectionChange={setReflection}
          onDownloadNotebook={handleDownloadNotebook}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-6 py-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <span>Spam Classifier Lab · Milestone 2 Verification Workspace</span>
          <span>All dataset examples and model outputs match spam-classifier_8ba34648.ipynb</span>
        </div>
      </footer>
    </div>
  );
}
