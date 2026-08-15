// =============================================================================
// sisa.ts — SISA (Sharded, Isolated, Sliced, Aggregated) Unlearning Pipeline
// SISA Unlearning Studio
// =============================================================================
// Implements the SISA machine unlearning framework (Bourtoule et al., 2021).
// Data is partitioned into K shards, each trained independently. To "unlearn"
// a data point, only the shard(s) containing that point need retraining —
// yielding a significant speedup over full model retraining.
// =============================================================================

import {
  train,
  predict,
  predictBatch,
  type DecisionTreeModel,
} from './decisionTree';
import type { Patient } from './dataset';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

/**
 * Represents a single shard in the SISA ensemble, including its data,
 * trained model, training time, and current lifecycle state.
 */
export interface ShardInfo {
  /** Shard index (0-based). */
  id: number;
  /** Patient records assigned to this shard. */
  data: Patient[];
  /** Trained decision tree model for this shard, or null if untrained. */
  model: DecisionTreeModel | null;
  /** Wall-clock training time in seconds. */
  trainTime: number;
  /** Current lifecycle state for UI animations. */
  state: 'idle' | 'training' | 'done' | 'retraining';
}

/**
 * Result of the full SISA ensemble training process.
 */
export interface SISAResult {
  /** All shards after training. */
  shards: ShardInfo[];
  /** Total wall-clock training time across all shards (seconds). */
  totalTrainTime: number;
}

/**
 * Result of the SISA unlearning process.
 */
export interface UnlearnResult {
  /** Indices of shards that contained forget-set patients. */
  affectedShards: number[];
  /** Per-shard retraining times (shard ID → seconds). */
  retrainTimes: Map<number, number>;
  /** Total wall-clock time for the unlearning process (seconds). */
  totalUnlearnTime: number;
  /** Number of shards that were retrained. */
  shardsRetrained: number;
  /** Total number of shards in the ensemble. */
  totalShards: number;
}

// -----------------------------------------------------------------------------
// Internal helpers
// -----------------------------------------------------------------------------

/**
 * Yields to the event loop so UI animations and state updates can render.
 */
async function yieldToEventLoop(): Promise<void> {
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
}

/**
 * Fisher-Yates shuffle (in-place) using Math.random.
 * Used for the 'dispersed' sharding mode.
 */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]; // shallow copy to avoid mutating input
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// -----------------------------------------------------------------------------
// Sharding
// -----------------------------------------------------------------------------

/**
 * Divides patient data into K shards using one of two strategies:
 *
 * - **`localized`**: All patients in the forget set are placed into a single
 *   dedicated shard (the last one). Remaining patients are distributed evenly
 *   across the other K−1 shards. This is the ideal scenario for SISA: only
 *   one shard needs retraining during unlearning.
 *
 * - **`dispersed`**: All data is shuffled randomly and distributed evenly
 *   across all K shards. Forget-set patients end up scattered, simulating the
 *   worst-case scenario where many shards require retraining.
 *
 * @param data - Full patient dataset.
 * @param K - Number of shards to create.
 * @param forgetIds - Patient IDs that will later be unlearned.
 * @param mode - Sharding strategy.
 * @returns Array of K `ShardInfo` objects ready for training.
 */
export async function shardData(
  data: Patient[],
  K: number,
  forgetIds: string[],
  mode: 'localized' | 'dispersed'
): Promise<ShardInfo[]> {
  const shards: ShardInfo[] = [];
  const forgetSet = new Set(forgetIds);

  if (mode === 'localized') {
    // Separate forget-set patients from the rest
    const forgetPatients: Patient[] = [];
    const remainingPatients: Patient[] = [];

    for (const patient of data) {
      if (forgetSet.has(patient.id)) {
        forgetPatients.push(patient);
      } else {
        remainingPatients.push(patient);
      }
    }

    // Distribute remaining patients evenly across K-1 shards
    const shardsForRemaining = Math.max(K - 1, 1);
    const chunkSize = Math.ceil(remainingPatients.length / shardsForRemaining);

    for (let i = 0; i < shardsForRemaining; i++) {
      const start = i * chunkSize;
      const end = Math.min(start + chunkSize, remainingPatients.length);
      shards.push({
        id: i,
        data: remainingPatients.slice(start, end),
        model: null,
        trainTime: 0,
        state: 'idle',
      });
    }

    // Put all forget-set patients into the last shard
    if (K > 1) {
      // Also add some regular patients to the forget shard so it has
      // enough data to train a meaningful model after unlearning
      shards.push({
        id: K - 1,
        data: forgetPatients,
        model: null,
        trainTime: 0,
        state: 'idle',
      });
    } else {
      // K=1: everything in one shard
      shards[0].data = [...remainingPatients, ...forgetPatients];
    }
  } else {
    // mode === 'dispersed': shuffle all data and distribute evenly
    const shuffled = shuffle(data);
    const chunkSize = Math.ceil(shuffled.length / K);

    for (let i = 0; i < K; i++) {
      const start = i * chunkSize;
      const end = Math.min(start + chunkSize, shuffled.length);
      shards.push({
        id: i,
        data: shuffled.slice(start, end),
        model: null,
        trainTime: 0,
        state: 'idle',
      });
    }
  }

  return shards;
}

// -----------------------------------------------------------------------------
// Training
// -----------------------------------------------------------------------------

/**
 * Trains a single shard by fitting a decision tree on its patient data.
 * Measures training time using `performance.now()`.
 *
 * @param shard - The shard to train.
 * @returns The same shard object with `model`, `trainTime`, and `state` updated.
 */
export async function trainShard(shard: ShardInfo): Promise<ShardInfo> {
  shard.state = 'training';

  const trainingData = shard.data.map((p) => ({
    features: p.features,
    label: p.label,
  }));

  const t0 = performance.now();
  const model = train(trainingData);
  const t1 = performance.now();

  shard.model = model;
  shard.trainTime = (t1 - t0) / 1000; // Convert ms → seconds
  shard.state = 'done';

  return shard;
}

/**
 * Trains all shards in the SISA ensemble sequentially. Between each shard
 * training step, yields to the event loop so the UI can render updates.
 *
 * @param shards - Array of shards to train.
 * @param onShardUpdate - Optional callback fired when a shard's state changes.
 *                        Receives the shard ID and new state string.
 * @returns The ensemble training result with total time.
 */
export async function trainSISA(
  shards: ShardInfo[],
  onShardUpdate?: (shardId: number, state: string) => void
): Promise<SISAResult> {
  let totalTrainTime = 0;

  for (const shard of shards) {
    onShardUpdate?.(shard.id, 'training');
    await yieldToEventLoop();

    await trainShard(shard);
    totalTrainTime += shard.trainTime;

    onShardUpdate?.(shard.id, 'done');
    await yieldToEventLoop();
  }

  return { shards, totalTrainTime };
}

// -----------------------------------------------------------------------------
// Prediction (Ensemble)
// -----------------------------------------------------------------------------

/**
 * Predicts using the SISA ensemble by averaging the predicted probabilities
 * across all trained shard models.
 *
 * Shards without a trained model are skipped. If no shards have models,
 * returns 0.5 (maximum uncertainty).
 *
 * @param shards - The trained shard ensemble.
 * @param features - Feature vector to classify.
 * @returns Average predicted probability of the positive class (0–1).
 */
export function predictSISA(shards: ShardInfo[], features: number[]): number {
  let totalProb = 0;
  let modelCount = 0;

  for (const shard of shards) {
    if (shard.model !== null) {
      totalProb += predict(shard.model, features);
      modelCount++;
    }
  }

  return modelCount > 0 ? totalProb / modelCount : 0.5;
}

/**
 * Batch prediction using the SISA ensemble.
 *
 * @param shards - The trained shard ensemble.
 * @param data - Array of samples to classify.
 * @returns Array of average predicted probabilities.
 */
export function predictBatchSISA(
  shards: ShardInfo[],
  data: { features: number[] }[]
): number[] {
  return data.map((d) => predictSISA(shards, d.features));
}

// -----------------------------------------------------------------------------
// Shard Detection
// -----------------------------------------------------------------------------

/**
 * Identifies which shards contain patients in the forget set.
 *
 * @param shards - The shard ensemble.
 * @param forgetIds - Patient IDs to unlearn.
 * @returns Array of shard IDs that contain at least one forget-set patient.
 */
export function detectShards(
  shards: ShardInfo[],
  forgetIds: string[]
): number[] {
  const forgetSet = new Set(forgetIds);
  const affected: number[] = [];

  for (const shard of shards) {
    const hasForgetPatient = shard.data.some((p) => forgetSet.has(p.id));
    if (hasForgetPatient) {
      affected.push(shard.id);
    }
  }

  return affected;
}

// -----------------------------------------------------------------------------
// Unlearning
// -----------------------------------------------------------------------------

/**
 * Performs SISA unlearning by:
 * 1. Detecting which shards contain forget-set patients.
 * 2. Removing those patients from the shard data.
 * 3. Retraining **only** the affected shards.
 *
 * Unaffected shards keep their existing models, providing the key speedup
 * over full retraining.
 *
 * @param shards - The trained shard ensemble (will be mutated).
 * @param forgetIds - Patient IDs to unlearn.
 * @param onShardUpdate - Optional callback for UI state updates.
 * @returns Detailed unlearning result with timing and affected shard info.
 */
export async function unlearnSISA(
  shards: ShardInfo[],
  forgetIds: string[],
  onShardUpdate?: (shardId: number, state: string) => void
): Promise<UnlearnResult> {
  const forgetSet = new Set(forgetIds);
  const affectedShards = detectShards(shards, forgetIds);
  const retrainTimes = new Map<number, number>();
  let totalUnlearnTime = 0;

  for (const shardId of affectedShards) {
    const shard = shards[shardId];

    // Remove forget-set patients from the shard's data
    shard.data = shard.data.filter((p) => !forgetSet.has(p.id));
    shard.model = null;
    shard.state = 'retraining';

    onShardUpdate?.(shard.id, 'retraining');
    await yieldToEventLoop();

    // Retrain the shard on remaining data
    await trainShard(shard);
    retrainTimes.set(shardId, shard.trainTime);
    totalUnlearnTime += shard.trainTime;

    onShardUpdate?.(shard.id, 'done');
    await yieldToEventLoop();
  }

  return {
    affectedShards,
    retrainTimes,
    totalUnlearnTime,
    shardsRetrained: affectedShards.length,
    totalShards: shards.length,
  };
}

// -----------------------------------------------------------------------------
// Full Retrain (Baseline Comparison)
// -----------------------------------------------------------------------------

/**
 * Performs a full retrain of the entire dataset minus the forget set.
 * This is the "gold standard" baseline that SISA aims to match in quality
 * while being faster.
 *
 * @param data - The complete original dataset.
 * @param forgetIds - Patient IDs to exclude from training.
 * @returns The retrained model and the wall-clock training time.
 */
export async function fullRetrain(
  data: Patient[],
  forgetIds: string[]
): Promise<{ model: DecisionTreeModel; time: number }> {
  const forgetSet = new Set(forgetIds);
  const filteredData = data.filter((p) => !forgetSet.has(p.id));

  const trainingData = filteredData.map((p) => ({
    features: p.features,
    label: p.label,
  }));

  await yieldToEventLoop();

  const t0 = performance.now();
  const model = train(trainingData);
  const t1 = performance.now();

  return {
    model,
    time: (t1 - t0) / 1000,
  };
}

// -----------------------------------------------------------------------------
// Evaluation Metrics
// -----------------------------------------------------------------------------

/**
 * Computes the speedup ratio of SISA unlearning over full retraining.
 *
 * @param tFull - Full retrain time (seconds).
 * @param tSISA - SISA unlearn time (seconds).
 * @returns Speedup factor (tFull / tSISA). Returns Infinity if tSISA is 0.
 */
export function computeSpeedup(tFull: number, tSISA: number): number {
  if (tSISA === 0) return Infinity;
  return tFull / tSISA;
}

/**
 * Computes label consistency between two sets of predictions.
 *
 * Label consistency is the percentage of samples where both prediction sets
 * agree on the binary class label (using a 0.5 threshold).
 *
 * @param predsA - First set of predicted probabilities.
 * @param predsB - Second set of predicted probabilities.
 * @returns Consistency as a fraction (0–1). E.g., 1.0 = 100% agreement.
 */
export function labelConsistency(predsA: number[], predsB: number[]): number {
  if (predsA.length === 0 || predsA.length !== predsB.length) return 0;

  let matches = 0;
  for (let i = 0; i < predsA.length; i++) {
    const labelA = predsA[i] >= 0.5 ? 1 : 0;
    const labelB = predsB[i] >= 0.5 ? 1 : 0;
    if (labelA === labelB) {
      matches++;
    }
  }

  return matches / predsA.length;
}
