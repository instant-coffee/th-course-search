import type { CourseItem, TreeNode } from '../types.ts';

// ----------------------------------------------------------------------------
// Functional, typed, and defensive tree utilities
// - No in-place mutation of input arrays
// - Optional comparators for roots/siblings
// - Orphan handling policy
// - Cycle detection guard
// - Iterative flatten to avoid call-stack risk
// ----------------------------------------------------------------------------

type Comparator<T> = (a: T, b: T) => number;

// Precompiled regex to avoid re-allocation on each call
const MODULE_RE = /Module (\d+):/;

/** Extracts the module number from names like "Module 12:"; non-modules => +Infinity. */
function extractModuleNumber(name: string): number {
  const m = MODULE_RE.exec(name);
  return m ? Number.parseInt(m[1]!, 10) : Number.POSITIVE_INFINITY;
}

/** Default comparator: module number asc, then name asc for stability. */
const byModuleThenName: Comparator<CourseItem> = (a, b) => {
  const an = extractModuleNumber(a.name);
  const bn = extractModuleNumber(b.name);
  if (an !== bn) return an - bn;
  return a.name.localeCompare(b.name);
};

/** Groups items by parent_id without mutating the input. */
function groupByParent(items: readonly CourseItem[]): Map<number, CourseItem[]> {
  const childrenMap = new Map<number, CourseItem[]>();
  for (const item of items) {
    const arr = childrenMap.get(item.parent_id);
    if (arr) arr.push(item);
    else childrenMap.set(item.parent_id, [item]);
  }
  return childrenMap;
}

/** Index items by id for validation and quick lookups. */
function indexById(items: readonly CourseItem[]): Map<number, CourseItem> {
  const byId = new Map<number, CourseItem>();
  for (const it of items) byId.set(it.id, it);
  return byId;
}

export interface BuildTreeOptions {
  /** Optional comparator for root items. Defaults to module number then name. */
  rootComparator?: Comparator<CourseItem>;
  /** Optional comparator for each sibling group. If omitted, keeps insertion order. */
  siblingComparator?: Comparator<CourseItem>;
  /**
   * Orphan policy for items whose parent_id is neither 0 nor present as an id:
   *  - 'attach-to-root' (default): treat as roots
   *  - 'drop': exclude them
   *  - 'keep': keep them under their missing parent bucket
   */
  orphanPolicy?: 'attach-to-root' | 'drop' | 'keep';
  /** Safety guard against pathological depth; children are cut at this depth. */
  maxDepth?: number;
  /** Skip cycle detection if input is trusted. */
  skipCycleDetection?: boolean;
}

/** Detect cycles via DFS from each node; returns a Set of cyclic ids. */
function detectCycles(items: readonly CourseItem[]): Set<number> {
  const byId = indexById(items);
  const childrenByParent = groupByParent(items);
  const visiting = new Set<number>();
  const visited = new Set<number>();
  const cyclic = new Set<number>();

  const dfs = (id: number) => {
    if (visited.has(id) || cyclic.has(id)) return;
    if (visiting.has(id)) {
      cyclic.add(id);
      return;
    }
    visiting.add(id);
    const children = childrenByParent.get(id) ?? [];
    for (const child of children) {
      if (!byId.has(child.id)) continue; // defensive
      dfs(child.id);
    }
    visiting.delete(id);
    visited.add(id);
  };

  for (const it of items) dfs(it.id);
  return cyclic;
}

export function buildTree(
  items: CourseItem[],
  {
    rootComparator = byModuleThenName,
    siblingComparator,
    orphanPolicy = 'attach-to-root',
    maxDepth = 10_000,
    skipCycleDetection = false,
  }: BuildTreeOptions = {}
): TreeNode[] {
  // Index and group once
  const byId = indexById(items);
  const childrenMap = groupByParent(items);

  // Roots start as parent_id === 0
  const roots: CourseItem[] = [...(childrenMap.get(0) ?? [])];

  // Handle orphans based on policy
  if (orphanPolicy !== 'keep') {
    for (const [pid, arr] of childrenMap) {
      if (pid === 0) continue;
      if (!byId.has(pid)) {
        if (orphanPolicy === 'attach-to-root') {
          roots.push(...arr);
        }
        // orphanPolicy === 'drop' => exclude by not linking
        childrenMap.delete(pid);
      }
    }
  }

  // Sort roots without mutating the adjacency buckets
  const sortedRoots = rootComparator ? [...roots].sort(rootComparator) : roots;

  // Optionally pre-sort siblings (copy before sorting to avoid mutating buckets)
  const sortedChildrenMap: Map<number, CourseItem[]> =
    siblingComparator
      ? new Map(
          [...childrenMap.entries()].map(([pid, kids]) => [
            pid,
            pid === 0 ? kids : [...kids].sort(siblingComparator),
          ])
        )
      : childrenMap;

  // Cycle detection (can be skipped for perf if upstream validates data)
  const cyclicIds = skipCycleDetection ? new Set<number>() : detectCycles(items);
  const isCyclic = (id: number) => cyclicIds.has(id);

  // Build nodes iteratively (depth-guarded) to avoid call stack issues on deep trees.
  type EnterFrame = { type: 'enter'; item: CourseItem; depth: number; parent: TreeNode | null };
  type ExitFrame = { type: 'exit'; node: TreeNode };

  const rootsOut: TreeNode[] = [];
  const stack: (EnterFrame | ExitFrame)[] = [];

  // Seed stack with roots (process in order; push in reverse so first root is processed first)
  for (let i = sortedRoots.length - 1; i >= 0; i--) {
    stack.push({ type: 'enter', item: sortedRoots[i]!, depth: 0, parent: null });
  }

  while (stack.length) {
    const frame = stack.pop()!;
    if (frame.type === 'enter') {
      const { item, depth, parent } = frame;
      const node: TreeNode = { item, children: [], depth };

      if (parent) parent.children.push(node);
      else rootsOut.push(node);

      // Finalize the node after children are processed
      stack.push({ type: 'exit', node });

      // Depth / cycle guards – cut children if exceeded or cyclic
      if (depth >= maxDepth) continue;
      if (isCyclic(item.id)) continue;

      const rawChildren = sortedChildrenMap.get(item.id) ?? [];
      // Push children in reverse to preserve left-to-right order
      for (let i = rawChildren.length - 1; i >= 0; i--) {
        const child = rawChildren[i]!;
        stack.push({ type: 'enter', item: child, depth: depth + 1, parent: node });
      }
    } else {
      // Freeze to enforce immutability post-build
      Object.freeze(frame.node.children);
      Object.freeze(frame.node);
    }
  }

  return rootsOut;
}

export function flattenTree(nodes: TreeNode[]): TreeNode[] {
  const out: TreeNode[] = [];
  // Iterative DFS to avoid maximum call stack for deep trees
  const stack: TreeNode[] = [...nodes].reverse();

  while (stack.length) {
    const node = stack.pop()!;
    out.push(node);
    const kids = node.children || [];
    for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]!);
  }
  return out;
}

// Optional: generator for lazy traversal without allocating a flat array
export function* iterateTree(nodes: TreeNode[]): Generator<TreeNode> {
  const stack: TreeNode[] = [...nodes].reverse();
  while (stack.length) {
    const node = stack.pop()!;
    yield node;
    const kids = node.children || [];
    for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]!);
  }
}


// Here’s what changed and why:
// •	No hidden mutation: copy before sorting; avoid mutating adjacency buckets.
// •	Optional behaviors via BuildTreeOptions
// •	rootComparator, siblingComparator (defaults to module-number then name for roots).
// •	orphanPolicy: 'attach-to-root' | 'drop' | 'keep' (default attach).
// •	maxDepth guard and skipCycleDetection flag.
// •	Cycle detection: prevents runaway recursion on bad data.
// •	Iterative flattenTree: avoids call‑stack overflow on deep trees.
// •	Micro‑perf: precompiled regex for module extraction.
// •	Extra utility: iterateTree generator for lazy traversal (useful for streaming large trees).