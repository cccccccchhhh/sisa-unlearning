// =============================================================================
// dataset.ts — Synthetic Dataset A: Early Stage Diabetes Risk Prediction
// SISA Unlearning Studio
// =============================================================================
// Generates 520 deterministic patient samples with 16 clinical features using
// a seeded PRNG (mulberry32). Feature correlations with the positive class are
// calibrated to match the original UCI dataset characteristics.
// =============================================================================

/**
 * Represents a single patient record in the diabetes risk dataset.
 */
export interface Patient {
  /** Unique patient identifier in the format 'PAS-XXX'. */
  id: string;
  /** Full name (Indonesian-style first + last name). */
  name: string;
  /** 16-element numeric feature vector (Age + Gender + 14 symptoms). */
  features: number[];
  /** Human-readable names for each feature. */
  featureNames: string[];
  /** Binary classification label: 0 = Negatif, 1 = Positif. */
  label: number;
  /** Patient's age (20–65). */
  age: number;
  /** Gender as a human-readable string: 'Laki-laki' or 'Perempuan'. */
  gender: string;
}

/**
 * Ordered list of the 16 feature names used in Dataset A.
 * Index 0 = Age (numeric, 20–65), Index 1 = Gender (binary),
 * Indices 2–15 = binary symptom indicators.
 */
export const FEATURE_NAMES: string[] = [
  'Age',
  'Gender',
  'Polyuria',
  'Polydipsia',
  'sudden_weight_loss',
  'weakness',
  'Polyphagia',
  'Genital_thrush',
  'visual_blurring',
  'Itching',
  'Irritability',
  'delayed_healing',
  'partial_paresis',
  'muscle_stiffness',
  'Alopecia',
  'Obesity',
];

// -----------------------------------------------------------------------------
// Seeded PRNG — Mulberry32
// -----------------------------------------------------------------------------

/**
 * Creates a mulberry32 pseudo-random number generator with the given seed.
 * Returns a function that produces a float in [0, 1) on each call.
 *
 * @see https://gist.github.com/tommyettinger/46a874533244883189143505d203312c
 */
function mulberry32(seed: number): () => number {
  let state = seed | 0;
  return function () {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// -----------------------------------------------------------------------------
// Indonesian Name Pool
// -----------------------------------------------------------------------------

const FIRST_NAMES_MALE: string[] = [
  'Andi', 'Budi', 'Cahyo', 'Dedi', 'Eko',
  'Fajar', 'Gunawan', 'Hadi', 'Irfan', 'Joko',
  'Kurniawan', 'Lukman', 'Muhammad', 'Nugroho', 'Omar',
  'Putra', 'Rizki', 'Surya', 'Teguh', 'Umar',
  'Wahyu', 'Yusuf', 'Arief', 'Bambang', 'Dimas',
  'Hendro', 'Imam', 'Krisna', 'Nanda', 'Raka',
  'Satria', 'Wisnu',
];

const FIRST_NAMES_FEMALE: string[] = [
  'Siti', 'Dewi', 'Ayu', 'Citra', 'Diana',
  'Eka', 'Fitri', 'Gita', 'Hana', 'Indah',
  'Kartini', 'Lestari', 'Mega', 'Nia', 'Putri',
  'Ratna', 'Sri', 'Tari', 'Utami', 'Vina',
  'Wulan', 'Yanti', 'Zahra', 'Anisa', 'Bunga',
  'Dian', 'Rina', 'Sari', 'Nuri', 'Laras',
  'Melati', 'Puspita',
];

const LAST_NAMES: string[] = [
  'Pratama', 'Rahayu', 'Wijaya', 'Susanto', 'Hidayat',
  'Saputra', 'Nugraha', 'Santoso', 'Permana', 'Kusuma',
  'Utomo', 'Wibowo', 'Setiawan', 'Hartono', 'Suryadi',
  'Firmansyah', 'Ramadhan', 'Purnama', 'Laksana', 'Hermawan',
  'Budiman', 'Syahputra', 'Prasetyo', 'Handoko',
];

// -----------------------------------------------------------------------------
// Name Generator
// -----------------------------------------------------------------------------

/**
 * Generates an Indonesian name from the name pools using the provided PRNG.
 *
 * @param rng - Seeded random number generator.
 * @param gender - 0 for male, 1 for female.
 */
function generateName(rng: () => number, gender: number): string {
  const firstNames = gender === 0 ? FIRST_NAMES_MALE : FIRST_NAMES_FEMALE;
  const firstName = firstNames[Math.floor(rng() * firstNames.length)];
  const lastName = LAST_NAMES[Math.floor(rng() * LAST_NAMES.length)];
  return `${firstName} ${lastName}`;
}

// -----------------------------------------------------------------------------
// Feature Generation Helpers
// -----------------------------------------------------------------------------

/**
 * Generates a binary feature value that is correlated with the patient's label.
 *
 * When `label === 1`, the feature is 1 with probability `positiveCorrelation`.
 * When `label === 0`, the feature is 1 with probability `negativeBaseRate`.
 *
 * @param rng - Seeded random number generator.
 * @param label - The patient's true label (0 or 1).
 * @param positiveCorrelation - P(feature=1 | label=1).
 * @param negativeBaseRate - P(feature=1 | label=0).
 */
function correlatedBinaryFeature(
  rng: () => number,
  label: number,
  positiveCorrelation: number,
  negativeBaseRate: number
): number {
  const p = label === 1 ? positiveCorrelation : negativeBaseRate;
  return rng() < p ? 1 : 0;
}

// -----------------------------------------------------------------------------
// Dataset Generation
// -----------------------------------------------------------------------------

/**
 * Generates Dataset A: a synthetic Early Stage Diabetes Risk Prediction dataset
 * with 520 patient samples and 16 clinical features.
 *
 * The dataset is fully deterministic for a given seed. Class distribution is
 * approximately 61.5% Positive (Diabetes) / 38.5% Negative.
 *
 * Feature predictiveness:
 * - **Highly predictive (85–90%):** Polyuria, Polydipsia
 * - **Moderately predictive (60–70%):** sudden_weight_loss, weakness,
 *   Polyphagia, Genital_thrush, visual_blurring, Irritability,
 *   partial_paresis, muscle_stiffness, Alopecia
 * - **Weakly predictive (~50%):** Obesity, delayed_healing, Itching
 *
 * @param seed - PRNG seed for reproducibility. Default: 42.
 * @returns Array of 520 `Patient` records.
 *
 * @example
 * ```ts
 * const patients = generateDatasetA();
 * console.log(patients.length); // 520
 * console.log(patients[0].id);  // 'PAS-001'
 * ```
 */
export function generateDatasetA(seed: number = 42): Patient[] {
  const rng = mulberry32(seed);
  const patients: Patient[] = [];

  const TOTAL_SAMPLES = 520;
  const POSITIVE_RATIO = 0.615; // ~61.5% positive class
  const POSITIVE_COUNT = Math.round(TOTAL_SAMPLES * POSITIVE_RATIO); // 320

  // Pre-generate label assignments: first POSITIVE_COUNT are positive,
  // then shuffle deterministically.
  const labels: number[] = [];
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    labels.push(i < POSITIVE_COUNT ? 1 : 0);
  }

  // Fisher-Yates shuffle with seeded PRNG
  for (let i = labels.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [labels[i], labels[j]] = [labels[j], labels[i]];
  }

  // Feature correlation configuration
  // [positiveCorrelation, negativeBaseRate]
  //
  // "positiveCorrelation" = P(feature=1 | label=1)
  // "negativeBaseRate"    = P(feature=1 | label=0)
  const featureCorrelations: Record<string, [number, number]> = {
    // Highly predictive features
    Polyuria:            [0.88, 0.15],
    Polydipsia:          [0.85, 0.12],
    // Moderately predictive features
    sudden_weight_loss:  [0.65, 0.30],
    weakness:            [0.70, 0.40],
    Polyphagia:          [0.60, 0.28],
    Genital_thrush:      [0.62, 0.30],
    visual_blurring:     [0.65, 0.32],
    Irritability:        [0.60, 0.25],
    partial_paresis:     [0.68, 0.30],
    muscle_stiffness:    [0.62, 0.35],
    Alopecia:            [0.60, 0.32],
    // Weakly predictive features
    Itching:             [0.52, 0.48],
    delayed_healing:     [0.52, 0.45],
    Obesity:             [0.50, 0.48],
  };

  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    const label = labels[i];
    const patientIndex = i + 1;
    const id = `PAS-${String(patientIndex).padStart(3, '0')}`;

    // Feature 0: Age (20–65)
    // Positive patients tend to be slightly older
    let age: number;
    if (label === 1) {
      age = Math.floor(rng() * 30 + 35); // 35–64
      if (age > 65) age = 65;
    } else {
      age = Math.floor(rng() * 40 + 20); // 20–59
      if (age > 65) age = 65;
    }

    // Feature 1: Gender (0 = male, 1 = female)
    const gender = rng() < 0.5 ? 0 : 1;

    // Features 2–15: Binary symptom features
    const polyuria     = correlatedBinaryFeature(rng, label, ...featureCorrelations['Polyuria']);
    const polydipsia   = correlatedBinaryFeature(rng, label, ...featureCorrelations['Polydipsia']);
    const weightLoss   = correlatedBinaryFeature(rng, label, ...featureCorrelations['sudden_weight_loss']);
    const weakness     = correlatedBinaryFeature(rng, label, ...featureCorrelations['weakness']);
    const polyphagia   = correlatedBinaryFeature(rng, label, ...featureCorrelations['Polyphagia']);
    const thrush       = correlatedBinaryFeature(rng, label, ...featureCorrelations['Genital_thrush']);
    const blurring     = correlatedBinaryFeature(rng, label, ...featureCorrelations['visual_blurring']);
    const itching      = correlatedBinaryFeature(rng, label, ...featureCorrelations['Itching']);
    const irritability = correlatedBinaryFeature(rng, label, ...featureCorrelations['Irritability']);
    const healing      = correlatedBinaryFeature(rng, label, ...featureCorrelations['delayed_healing']);
    const paresis      = correlatedBinaryFeature(rng, label, ...featureCorrelations['partial_paresis']);
    const stiffness    = correlatedBinaryFeature(rng, label, ...featureCorrelations['muscle_stiffness']);
    const alopecia     = correlatedBinaryFeature(rng, label, ...featureCorrelations['Alopecia']);
    const obesity      = correlatedBinaryFeature(rng, label, ...featureCorrelations['Obesity']);

    const features: number[] = [
      age,
      gender,
      polyuria,
      polydipsia,
      weightLoss,
      weakness,
      polyphagia,
      thrush,
      blurring,
      itching,
      irritability,
      healing,
      paresis,
      stiffness,
      alopecia,
      obesity,
    ];

    const name = generateName(rng, gender);

    patients.push({
      id,
      name,
      features,
      featureNames: FEATURE_NAMES,
      label,
      age,
      gender: gender === 0 ? 'Laki-laki' : 'Perempuan',
    });
  }

  return patients;
}
