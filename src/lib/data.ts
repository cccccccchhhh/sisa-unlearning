// =============================================================================
// data.ts — Precomputed Research Data for SISA Unlearning Studio
// SISA Unlearning Studio
// =============================================================================
// Contains all precomputed experimental results from the SISA unlearning
// research, including model comparison metrics, robustness analysis,
// forget quality measurements, and academic references.
//
// Data is embedded directly to avoid runtime JSON import dependencies.
// All numbers match the published research tables exactly.
// =============================================================================

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

/** Performance metrics for a single model configuration. */
export interface ModelMetrics {
  /** Model name / configuration label. */
  model: string;
  /** Classification accuracy (0–1). */
  accuracy: number;
  /** F1 score (harmonic mean of precision and recall). */
  f1Score: number;
  /** Precision (positive predictive value). */
  precision: number;
  /** Recall (sensitivity / true positive rate). */
  recall: number;
  /** Area under the ROC curve. */
  aucRoc: number;
}

/** A single row from the robustness analysis (varying forget-set size n). */
export interface RobustnessRow {
  /** Number of samples in the forget set. */
  n: number;
  /** Post-unlearning accuracy. */
  accuracy: number;
  /** Change in accuracy relative to the original SISA model. */
  deltaAcc: number;
  /** SISA unlearning time (seconds). */
  tSISA: number;
  /** Full retrain time (seconds). */
  tFullRetrain: number;
  /** Speedup factor (tFullRetrain / tSISA). */
  speedup: number;
}

/** Forget quality metrics comparing prediction distributions. */
export interface ForgetQuality {
  /** Mean absolute error: SISA Original predictions vs Full Retrain. */
  maeOrigVsFR: number;
  /** Mean absolute error: SISA Unlearned predictions vs Full Retrain. */
  maeUnlearnedVsFR: number;
  /** Root mean squared error: SISA Original vs Full Retrain. */
  rmseOrigVsFR: number;
  /** Root mean squared error: SISA Unlearned vs Full Retrain. */
  rmseUnlearnedVsFR: number;
  /** Label consistency: SISA Original vs Full Retrain (0–1). */
  labelConsistencyOrigVsFR: number;
  /** Label consistency: SISA Unlearned vs Full Retrain (0–1). */
  labelConsistencyUnlearnedVsFR: number;
}

/** Complete dataset research results. */
export interface DatasetData {
  /** Dataset identifier. */
  name: string;
  /** Human-readable description. */
  description: string;
  /** Total number of samples. */
  size: number;
  /** Number of features. */
  features: number;
  /** Number of SISA shards (K). */
  shards: number;
  /** Research context / domain description. */
  context: string;
  /** Model comparison results. */
  metrics: ModelMetrics[];
  /** Robustness analysis across varying forget-set sizes. */
  robustness: RobustnessRow[];
  /** SISA unlearning time for the primary scenario (seconds). */
  timingSISA?: number;
  /** Full retrain time for the primary scenario (seconds). */
  timingFullRetrain?: number;
  /** Speedup ratio for the primary scenario. */
  speedup?: number;
}

/** An academic or legal reference. */
export interface Reference {
  /** Short citation key. */
  id: string;
  /** Full author list. */
  authors: string;
  /** Publication year. */
  year: number;
  /** Title of the paper or legal document. */
  title: string;
  /** Where it was published (journal, conference, or legal gazette). */
  venue: string;
  /** Category for grouping references. */
  category: 'framework' | 'dataset' | 'privacy' | 'legal';
}

// -----------------------------------------------------------------------------
// Dataset A — Early Stage Diabetes Risk Prediction (520 samples, K=4)
// -----------------------------------------------------------------------------

const DATASET_A_METRICS: ModelMetrics[] = [
  {
    model: 'Baseline Full Train',
    accuracy: 0.9808,
    f1Score: 0.9841,
    precision: 1.0,
    recall: 0.9688,
    aucRoc: 0.9996,
  },
  {
    model: 'SISA Original (K=4)',
    accuracy: 0.9615,
    f1Score: 0.9677,
    precision: 1.0,
    recall: 0.9375,
    aucRoc: 0.9973,
  },
  {
    model: 'SISA Unlearned (n=10)',
    accuracy: 0.9423,
    f1Score: 0.9508,
    precision: 1.0,
    recall: 0.9062,
    aucRoc: 0.9973,
  },
  {
    model: 'Full Retrain (Gold Standard)',
    accuracy: 0.9808,
    f1Score: 0.9841,
    precision: 1.0,
    recall: 0.9688,
    aucRoc: 0.9996,
  },
];

const DATASET_A_ROBUSTNESS: RobustnessRow[] = [
  { n: 5,  accuracy: 0.9615, deltaAcc: -0.0192, tSISA: 0.037, tFullRetrain: 0.069, speedup: 1.9  },
  { n: 10, accuracy: 0.9423, deltaAcc: -0.0385, tSISA: 0.028, tFullRetrain: 0.063, speedup: 2.3  },
  { n: 20, accuracy: 0.9423, deltaAcc: -0.0481, tSISA: 0.190, tFullRetrain: 0.064, speedup: 0.3  },
  { n: 30, accuracy: 0.9423, deltaAcc: -0.0385, tSISA: 0.193, tFullRetrain: 0.064, speedup: 0.3  },
  { n: 50, accuracy: 0.9423, deltaAcc: -0.0385, tSISA: 0.195, tFullRetrain: 0.064, speedup: 0.3  },
];

const DATASET_A: DatasetData = {
  name: 'Dataset A',
  description: 'Early Stage Diabetes Risk Prediction',
  size: 520,
  features: 16,
  shards: 4,
  context:
    'Binary classification of early-stage diabetes risk using 16 clinical features ' +
    '(Age, Gender, and 14 symptom indicators). Based on the UCI dataset by Islam et al. (2020).',
  metrics: DATASET_A_METRICS,
  robustness: DATASET_A_ROBUSTNESS,
  timingSISA: 0.0289,
  timingFullRetrain: 0.0652,
  speedup: 2.26,
};

// -----------------------------------------------------------------------------
// Dataset B — Diabetes 130-US Hospitals (large-scale)
// -----------------------------------------------------------------------------

const DATASET_B_METRICS: ModelMetrics[] = [
  {
    model: 'Baseline Full Train',
    accuracy: 0.6491,
    f1Score: 0.2817,
    precision: 0.1829,
    recall: 0.6130,
    aucRoc: 0.6781,
  },
  {
    model: 'SISA Original (K=40)',
    accuracy: 0.6029,
    f1Score: 0.2555,
    precision: 0.1618,
    recall: 0.6073,
    aucRoc: 0.6478,
  },
  {
    model: 'SISA Unlearned (n=1000)',
    accuracy: 0.5875,
    f1Score: 0.2551,
    precision: 0.1600,
    recall: 0.6295,
    aucRoc: 0.6480,
  },
];

const DATASET_B_ROBUSTNESS: RobustnessRow[] = [
  { n: 100,  accuracy: 0.8605, deltaAcc: +0.2090, tSISA: 0.081, tFullRetrain: 0.771, speedup: 9.5  },
  { n: 250,  accuracy: 0.8602, deltaAcc: +0.2128, tSISA: 0.077, tFullRetrain: 0.761, speedup: 9.9  },
  { n: 500,  accuracy: 0.8619, deltaAcc: +0.2192, tSISA: 0.069, tFullRetrain: 0.913, speedup: 13.2 },
  { n: 750,  accuracy: 0.8631, deltaAcc: +0.2170, tSISA: 0.065, tFullRetrain: 0.759, speedup: 11.7 },
  { n: 1000, accuracy: 0.8599, deltaAcc: +0.2103, tSISA: 0.026, tFullRetrain: 0.746, speedup: 28.7 },
];

const DATASET_B: DatasetData = {
  name: 'Dataset B',
  description: 'Diabetes 130-US Hospitals (1999–2008)',
  size: 101766,
  features: 49,
  shards: 40,
  context:
    'Large-scale hospital readmission prediction using 49 clinical and administrative features. ' +
    'Based on the Strack et al. (2014) dataset from 130 US hospitals over 10 years. ' +
    'Star finding: SISA achieves up to 28.7× speedup at n=1000, with accuracy improvements ' +
    'suggesting beneficial regularization from sharding.',
  metrics: DATASET_B_METRICS,
  robustness: DATASET_B_ROBUSTNESS,
  timingSISA: 0.0289,
  timingFullRetrain: 0.8530,
  speedup: 29.53,
};

// -----------------------------------------------------------------------------
// Forget Quality — Dataset A (n=10)
// -----------------------------------------------------------------------------

const FORGET_QUALITY: ForgetQuality = {
  maeOrigVsFR: 0.1042,
  maeUnlearnedVsFR: 0.1620,
  rmseOrigVsFR: 0.1152,
  rmseUnlearnedVsFR: 0.2081,
  labelConsistencyOrigVsFR: 1.0,
  labelConsistencyUnlearnedVsFR: 1.0,
};

// -----------------------------------------------------------------------------
// References
// -----------------------------------------------------------------------------

const REFERENCES: Reference[] = [
  {
    id: 'bourtoule2021',
    authors: 'Bourtoule, L., Chandrasekaran, V., Choquette-Choo, C. A., et al.',
    year: 2021,
    title: 'Machine Unlearning',
    venue: 'IEEE Symposium on Security and Privacy (SP)',
    category: 'framework',
  },
  {
    id: 'islam2020',
    authors: 'Islam, M. M. F., Ferdousi, R., Rahman, S., & Bushra, H. Y.',
    year: 2020,
    title:
      'Likelihood Prediction of Diabetes at Early Stage Using Data Mining Techniques',
    venue:
      'Computer Vision and Machine Intelligence in Medical Image Analysis (Advances in Intelligent Systems and Computing)',
    category: 'dataset',
  },
  {
    id: 'strack2014',
    authors: 'Strack, B., DeShazo, J. P., Gennings, C., et al.',
    year: 2014,
    title:
      'Impact of HbA1c Measurement on Hospital Readmission Rates: Analysis of 70,000 Clinical Database Patient Records',
    venue: 'BioMed Research International',
    category: 'dataset',
  },
  {
    id: 'carlini2021',
    authors: 'Carlini, N., Tramèr, F., Wallace, E., et al.',
    year: 2021,
    title: 'Extracting Training Data from Large Language Models',
    venue: 'USENIX Security Symposium',
    category: 'privacy',
  },
  {
    id: 'shokri2017',
    authors: 'Shokri, R., Stronati, M., Song, C., & Shmatikov, V.',
    year: 2017,
    title: 'Membership Inference Attacks Against Machine Learning Models',
    venue: 'IEEE Symposium on Security and Privacy (SP)',
    category: 'privacy',
  },
  {
    id: 'sekhari2021',
    authors: 'Sekhari, A., Acharya, J., Kamath, G., & Suresh, A. T.',
    year: 2021,
    title: 'Remember What You Want to Forget: Algorithms for Machine Unlearning',
    venue: 'Advances in Neural Information Processing Systems (NeurIPS)',
    category: 'framework',
  },
  {
    id: 'uupdp2022',
    authors: 'Republik Indonesia',
    year: 2022,
    title:
      'Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP), Pasal 35',
    venue: 'Lembaran Negara Republik Indonesia',
    category: 'legal',
  },
];

// -----------------------------------------------------------------------------
// Public Accessor Functions
// -----------------------------------------------------------------------------

/**
 * Returns the complete precomputed research data for Dataset A
 * (Early Stage Diabetes Risk Prediction, 520 samples, K=4 shards).
 */
export function getDatasetA(): DatasetData {
  return { ...DATASET_A };
}

/**
 * Returns the complete precomputed research data for Dataset B
 * (Diabetes 130-US Hospitals, ~101K samples, K=40 shards).
 */
export function getDatasetB(): DatasetData {
  return { ...DATASET_B };
}

/**
 * Returns the forget quality metrics for Dataset A (n=10 forget set).
 * Compares prediction distributions between the original SISA model,
 * the unlearned SISA model, and the full retrain gold standard.
 */
export function getForgetQuality(): ForgetQuality {
  return { ...FORGET_QUALITY };
}

/**
 * Returns all academic and legal references cited in the research.
 */
export function getAllReferences(): Reference[] {
  return [...REFERENCES];
}
