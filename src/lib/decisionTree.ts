// =============================================================================
// decisionTree.ts — Lightweight CART Binary Decision Tree Classifier
// SISA Unlearning Studio
// =============================================================================
// Pure TypeScript implementation of a binary classification decision tree
// using Gini impurity for split selection. Zero external dependencies.
// =============================================================================

/**
 * A leaf node in the decision tree.
 * Stores the probability of the positive class and the sample count.
 */
export interface LeafNode {
  type: 'leaf';
  probability: number;
  count: number;
}

/**
 * An internal (split) node in the decision tree.
 * Splits on `featureIndex` at `threshold`: left child gets samples where
 * feature <= threshold, right child gets samples where feature > threshold.
 */
export interface InternalNode {
  type: 'internal';
  featureIndex: number;
  threshold: number;
  left: TreeNode;
  right: TreeNode;
}

/** A node is either an internal split node or a leaf node. */
export type TreeNode = InternalNode | LeafNode;

/**
 * The trained decision tree model, containing the root node
 * and the hyperparameters used during training.
 */
export interface DecisionTreeModel {
  root: TreeNode;
  maxDepth: number;
  minSamplesSplit: number;
  featureCount: number;
}

/**
 * Configuration options for the decision tree training process.
 */
export interface DecisionTreeConfig {
  /** Maximum depth of the tree. Default: 5. */
  maxDepth?: number;
  /** Minimum number of samples required to attempt a split. Default: 5. */
  minSamplesSplit?: number;
}

// -----------------------------------------------------------------------------
// Gini Impurity
// -----------------------------------------------------------------------------

/**
 * Computes the Gini impurity for a set of binary labels.
 *
 * Gini = 1 - p_0^2 - p_1^2
 *
 * Returns 0 for a pure node, 0.5 for a perfectly mixed node.
 */
function giniImpurity(labels: number[]): number {
  if (labels.length === 0) return 0;

  let positiveCount = 0;
  for (let i = 0; i < labels.length; i++) {
    positiveCount += labels[i];
  }

  const p1 = positiveCount / labels.length;
  const p0 = 1 - p1;
  return 1 - p0 * p0 - p1 * p1;
}

// -----------------------------------------------------------------------------
// Best Split Search
// -----------------------------------------------------------------------------

interface SplitCandidate {
  featureIndex: number;
  threshold: number;
  giniWeighted: number;
  leftIndices: number[];
  rightIndices: number[];
}

/**
 * Finds the best binary split across all features and all possible thresholds.
 * Uses the CART algorithm: for each feature, sort unique values and try
 * midpoints between consecutive unique values as thresholds.
 *
 * Returns null if no valid split can reduce impurity.
 */
function findBestSplit(
  features: number[][],
  labels: number[],
  indices: number[]
): SplitCandidate | null {
  const n = indices.length;
  if (n === 0) return null;

  const numFeatures = features[0].length;
  let bestSplit: SplitCandidate | null = null;
  let bestGini = Infinity;

  for (let f = 0; f < numFeatures; f++) {
    // Collect unique values for this feature among active indices
    const valuesSet = new Set<number>();
    for (let i = 0; i < n; i++) {
      valuesSet.add(features[indices[i]][f]);
    }

    const uniqueValues = Array.from(valuesSet).sort((a, b) => a - b);

    if (uniqueValues.length < 2) continue; // Cannot split on a single value

    // Try midpoints between consecutive unique values
    for (let v = 0; v < uniqueValues.length - 1; v++) {
      const threshold = (uniqueValues[v] + uniqueValues[v + 1]) / 2;

      const leftIndices: number[] = [];
      const rightIndices: number[] = [];

      for (let i = 0; i < n; i++) {
        const idx = indices[i];
        if (features[idx][f] <= threshold) {
          leftIndices.push(idx);
        } else {
          rightIndices.push(idx);
        }
      }

      // Skip if either side is empty
      if (leftIndices.length === 0 || rightIndices.length === 0) continue;

      // Compute weighted Gini impurity
      const leftLabels = leftIndices.map((i) => labels[i]);
      const rightLabels = rightIndices.map((i) => labels[i]);

      const giniLeft = giniImpurity(leftLabels);
      const giniRight = giniImpurity(rightLabels);
      const giniWeighted =
        (leftIndices.length / n) * giniLeft +
        (rightIndices.length / n) * giniRight;

      if (giniWeighted < bestGini) {
        bestGini = giniWeighted;
        bestSplit = {
          featureIndex: f,
          threshold,
          giniWeighted,
          leftIndices,
          rightIndices,
        };
      }
    }
  }

  return bestSplit;
}

// -----------------------------------------------------------------------------
// Recursive Tree Builder
// -----------------------------------------------------------------------------

/**
 * Creates a leaf node from the given label indices.
 */
function makeLeaf(labels: number[], indices: number[]): LeafNode {
  let positiveCount = 0;
  for (let i = 0; i < indices.length; i++) {
    positiveCount += labels[indices[i]];
  }
  return {
    type: 'leaf',
    probability: indices.length > 0 ? positiveCount / indices.length : 0,
    count: indices.length,
  };
}

/**
 * Recursively builds the decision tree using the CART algorithm.
 */
function buildTree(
  features: number[][],
  labels: number[],
  indices: number[],
  depth: number,
  maxDepth: number,
  minSamplesSplit: number
): TreeNode {
  // Base case: max depth reached
  if (depth >= maxDepth) {
    return makeLeaf(labels, indices);
  }

  // Base case: too few samples to split
  if (indices.length < minSamplesSplit) {
    return makeLeaf(labels, indices);
  }

  // Base case: pure node (all same label)
  const firstLabel = labels[indices[0]];
  let allSame = true;
  for (let i = 1; i < indices.length; i++) {
    if (labels[indices[i]] !== firstLabel) {
      allSame = false;
      break;
    }
  }
  if (allSame) {
    return makeLeaf(labels, indices);
  }

  // Find the best split
  const split = findBestSplit(features, labels, indices);

  // No valid split found
  if (split === null) {
    return makeLeaf(labels, indices);
  }

  // Check if split actually reduces impurity compared to current node
  const currentGini = giniImpurity(indices.map((i) => labels[i]));
  if (split.giniWeighted >= currentGini) {
    return makeLeaf(labels, indices);
  }

  // Recurse
  const leftChild = buildTree(
    features,
    labels,
    split.leftIndices,
    depth + 1,
    maxDepth,
    minSamplesSplit
  );
  const rightChild = buildTree(
    features,
    labels,
    split.rightIndices,
    depth + 1,
    maxDepth,
    minSamplesSplit
  );

  return {
    type: 'internal',
    featureIndex: split.featureIndex,
    threshold: split.threshold,
    left: leftChild,
    right: rightChild,
  };
}

// -----------------------------------------------------------------------------
// Public API
// -----------------------------------------------------------------------------

/**
 * Trains a binary decision tree classifier on the given labeled data.
 *
 * @param data - Array of training samples, each with a `features` vector
 *               and a binary `label` (0 or 1).
 * @param config - Optional hyperparameters for tree construction.
 * @returns A trained `DecisionTreeModel` that can be used with `predict()`.
 *
 * @example
 * ```ts
 * const model = train([
 *   { features: [1.0, 0], label: 0 },
 *   { features: [5.0, 1], label: 1 },
 * ]);
 * ```
 */
export function train(
  data: { features: number[]; label: number }[],
  config?: DecisionTreeConfig
): DecisionTreeModel {
  const maxDepth = config?.maxDepth ?? 5;
  const minSamplesSplit = config?.minSamplesSplit ?? 5;

  // Edge case: empty dataset
  if (data.length === 0) {
    return {
      root: { type: 'leaf', probability: 0.5, count: 0 },
      maxDepth,
      minSamplesSplit,
      featureCount: 0,
    };
  }

  const features = data.map((d) => d.features);
  const labels = data.map((d) => d.label);
  const indices = Array.from({ length: data.length }, (_, i) => i);

  const root = buildTree(
    features,
    labels,
    indices,
    0,
    maxDepth,
    minSamplesSplit
  );

  return {
    root,
    maxDepth,
    minSamplesSplit,
    featureCount: features[0].length,
  };
}

/**
 * Predicts the probability of the positive class (label=1) for a single
 * feature vector using the trained decision tree model.
 *
 * @param model - A trained `DecisionTreeModel`.
 * @param features - The feature vector to classify.
 * @returns A probability value between 0 and 1.
 */
export function predict(model: DecisionTreeModel, features: number[]): number {
  let node: TreeNode = model.root;

  while (node.type === 'internal') {
    if (features[node.featureIndex] <= node.threshold) {
      node = node.left;
    } else {
      node = node.right;
    }
  }

  return node.probability;
}

/**
 * Predicts the probability of the positive class for a batch of samples.
 *
 * @param model - A trained `DecisionTreeModel`.
 * @param data - Array of samples, each containing a `features` vector.
 * @returns Array of probability values between 0 and 1, one per sample.
 */
export function predictBatch(
  model: DecisionTreeModel,
  data: { features: number[] }[]
): number[] {
  return data.map((d) => predict(model, d.features));
}
