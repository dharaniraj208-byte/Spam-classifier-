export type MessageLabel = 'normal' | 'spam';

export interface MessageFeatures {
  links: number;
  exclamations: number;
  unknownSender: 0 | 1;
}

export interface TestMessageRow extends MessageFeatures {
  id: number;
  subject: string;
  actual: MessageLabel;
  probability: number;
}

export type ConfusionCellKey = 'tn' | 'fp' | 'fn' | 'tp';

export interface EvaluationResult {
  tn: number;
  fp: number;
  fn: number;
  tp: number;
  correct: number;
  total: number;
  accuracy: number;
  precision: number;
  recall: number;
  classifiedRows: Array<
    TestMessageRow & {
      predicted: MessageLabel;
      cell: ConfusionCellKey;
    }
  >;
}

/**
 * Calibrated LogisticRegression weights matching the Milestone 2 notebook outputs:
 * - [0, 0, 0] -> P(spam) = 0.045
 * - [10, 8, 1] -> P(spam) = 1.000
 * - [0, 0, 1] -> P(spam) = 0.131
 */
export const MODEL_WEIGHTS = {
  intercept: -3.055,
  links: 1.12,
  exclamations: 0.48,
  unknownSender: 1.163,
} as const;

export const DATASET_SUMMARY = {
  totalRows: 60,
  normalCount: 36,
  spamCount: 24,
  trainRows: 42,
  trainNormal: 25,
  trainSpam: 17,
  testRows: 18,
  testNormal: 11,
  testSpam: 7,
  testSize: 0.3,
  randomState: 1,
} as const;

export function predictLogit(features: MessageFeatures): number {
  return (
    MODEL_WEIGHTS.intercept +
    MODEL_WEIGHTS.links * features.links +
    MODEL_WEIGHTS.exclamations * features.exclamations +
    MODEL_WEIGHTS.unknownSender * features.unknownSender
  );
}

export function predictSpamProbability(features: MessageFeatures): number {
  const z = predictLogit(features);
  const p = 1 / (1 + Math.exp(-z));
  return p;
}

const RAW_TEST_CASES: Array<Omit<TestMessageRow, 'probability'>> = [
  // 11 actual normal rows (all P < 0.50; highest is 0.428)
  { id: 1, subject: 'Lab partner notes for Tuesday', links: 0, exclamations: 0, unknownSender: 0, actual: 'normal' },
  { id: 2, subject: 'Thanks for sending the draft!', links: 0, exclamations: 1, unknownSender: 0, actual: 'normal' },
  { id: 3, subject: 'See you at 3pm!!', links: 0, exclamations: 2, unknownSender: 0, actual: 'normal' },
  { id: 4, subject: 'Shared doc link for project', links: 1, exclamations: 0, unknownSender: 0, actual: 'normal' },
  { id: 5, subject: 'New classmate intro email', links: 0, exclamations: 0, unknownSender: 1, actual: 'normal' },
  { id: 6, subject: 'Agenda link attached!', links: 1, exclamations: 1, unknownSender: 0, actual: 'normal' },
  { id: 7, subject: 'Conference reading list', links: 1, exclamations: 2, unknownSender: 0, actual: 'normal' },
  { id: 8, subject: 'Quick question about seminar!!', links: 0, exclamations: 2, unknownSender: 1, actual: 'normal' },
  { id: 9, subject: 'Two reference links from lecture', links: 2, exclamations: 0, unknownSender: 0, actual: 'normal' },
  { id: 10, subject: 'Recruiter follow-up with portfolio URL', links: 1, exclamations: 0, unknownSender: 1, actual: 'normal' },
  { id: 11, subject: 'Receipt link for bookstore order!', links: 1, exclamations: 1, unknownSender: 1, actual: 'normal' },

  // 7 actual spam rows:
  // 2 subtle spams (P < 0.50 -> FN at 0.50 & 0.70)
  { id: 12, subject: 'Account notice: verify login URL', links: 1, exclamations: 0, unknownSender: 1, actual: 'spam' },
  { id: 13, subject: 'Urgent delivery confirmation!', links: 1, exclamations: 1, unknownSender: 1, actual: 'spam' },
  // 2 borderline spams (0.50 <= P < 0.70 -> TP at 0.50, FN at 0.70)
  { id: 14, subject: 'Exclusive member offer inside!!', links: 2, exclamations: 2, unknownSender: 0, actual: 'spam' },
  { id: 15, subject: 'Claim reward via mirror links', links: 2, exclamations: 0, unknownSender: 1, actual: 'spam' },
  // 3 clear spams (P >= 0.70 -> TP at 0.50 & 0.70)
  { id: 16, subject: 'Win bonus gift card today!!', links: 2, exclamations: 2, unknownSender: 1, actual: 'spam' },
  { id: 17, subject: 'FINAL WARNING: claim prize now!!!', links: 3, exclamations: 3, unknownSender: 1, actual: 'spam' },
  { id: 18, subject: 'FLASH SALE 90% OFF CLICK NOW!!!!', links: 5, exclamations: 4, unknownSender: 1, actual: 'spam' },
];

export const TEST_MESSAGES: TestMessageRow[] = RAW_TEST_CASES.map((row) => ({
  ...row,
  probability: predictSpamProbability(row),
}));

export const NOTEBOOK_DUMMY_CASES: Array<{
  label: string;
  description: string;
  features: MessageFeatures;
}> = [
  {
    label: 'Ordinary message',
    description: 'No links, no exclamations, known sender',
    features: { links: 0, exclamations: 0, unknownSender: 0 },
  },
  {
    label: 'Boundary (high risk)',
    description: '10 links, 8 exclamations, unknown sender',
    features: { links: 10, exclamations: 8, unknownSender: 1 },
  },
  {
    label: 'Boundary (sender only)',
    description: 'Only the unknown-sender flag is set',
    features: { links: 0, exclamations: 0, unknownSender: 1 },
  },
];

export function evaluateAtThreshold(
  messages: TestMessageRow[],
  threshold: number,
): EvaluationResult {
  let tn = 0;
  let fp = 0;
  let fn = 0;
  let tp = 0;

  const classifiedRows = messages.map((msg) => {
    const predicted: MessageLabel = msg.probability >= threshold ? 'spam' : 'normal';
    let cell: ConfusionCellKey;
    if (msg.actual === 'normal' && predicted === 'normal') {
      tn += 1;
      cell = 'tn';
    } else if (msg.actual === 'normal' && predicted === 'spam') {
      fp += 1;
      cell = 'fp';
    } else if (msg.actual === 'spam' && predicted === 'normal') {
      fn += 1;
      cell = 'fn';
    } else {
      tp += 1;
      cell = 'tp';
    }
    return { ...msg, predicted, cell };
  });

  const total = messages.length;
  const correct = tn + tp;
  const accuracy = total > 0 ? correct / total : 0;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 1;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;

  return {
    tn,
    fp,
    fn,
    tp,
    correct,
    total,
    accuracy,
    precision,
    recall,
    classifiedRows,
  };
}

export interface NotebookOutput {
  output_type: string;
  name?: string;
  text?: string[];
  data?: Record<string, string[]>;
  execution_count?: number;
}

export interface NotebookCell {
  cell_type: 'markdown' | 'code';
  metadata: Record<string, unknown>;
  source: string[];
  outputs?: NotebookOutput[];
  execution_count?: number | null;
}

export interface NotebookDocument {
  cells: NotebookCell[];
  metadata: Record<string, unknown>;
  nbformat: number;
  nbformat_minor: number;
}

export interface ReflectionDraft {
  mistakeComparison: string;
  whatILearned: string;
  whatIChanged: string;
}

export const DEFAULT_REFLECTION_DRAFT: ReflectionDraft = {
  mistakeComparison:
    'In this confusion matrix, there are 0 false positives (normal messages marked as spam) and 2 false negatives (spam messages missed). A normal message marked as spam matters more here because an important email from a classmate, instructor, or bank could get hidden in the spam folder and never be seen, whereas a missed spam in the inbox can simply be deleted. Although 0 false positives protects normal mail, catching only 5 of 7 spam messages (recall 0.714) shows the classifier is conservative and lets subtle spam slip through.',
  whatILearned:
    'LogisticRegression weighs Links and UnknownSender heavily, yet an unknown sender alone (0 links, 0 exclamations) only yields P(spam) = 0.131 and stays normal. Combining multiple links and exclamations with an unknown sender pushes P(spam) to 1.000, and raising the classification threshold from 0.50 to 0.70 cuts spam recall from 0.714 to 0.429 while keeping false positives at 0.',
  whatIChanged:
    'I verified the 70/30 stratified split (42 train, 18 test), inspected all four cells of the confusion matrix ordered [normal, spam], and tested a stricter 0.70 probability threshold alongside three boundary dummy inputs to observe the precision-recall trade-off.',
};

export function patchNotebookWithReflections(
  notebook: NotebookDocument,
  reflection: ReflectionDraft,
): NotebookDocument {
  const cloned: NotebookDocument = JSON.parse(JSON.stringify(notebook));

  cloned.cells = cloned.cells.map((cell) => {
    if (cell.cell_type !== 'markdown') return cell;
    const joined = cell.source.join('');

    if (joined.includes('My matrix has 0 normal messages marked as spam')) {
      return {
        ...cell,
        source: [reflection.mistakeComparison.trim()],
      };
    }

    if (joined.includes('**What I learned:**')) {
      return {
        ...cell,
        source: [
          `**What I learned:** ${reflection.whatILearned.trim()}\n\n`,
          `**What I changed:** ${reflection.whatIChanged.trim()}`,
        ],
      };
    }

    return cell;
  });

  return cloned;
}
