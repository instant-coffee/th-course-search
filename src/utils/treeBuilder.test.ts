import { describe, it, expect } from 'vitest';
import { buildTree, flattenTree } from './treeBuilder.ts';
import type { CourseItem } from '../types.ts';
import { performance } from 'node:perf_hooks';

const mockCourseItems: CourseItem[] = [
  { id: 1, name: 'Module 3: Chemistry', parent_id: 0 },
  { id: 2, name: 'Module 1: Basics', parent_id: 0 },
  { id: 3, name: 'Module 21: Advanced', parent_id: 0 },
  { id: 4, name: 'Question 1.1', parent_id: 2 },
  { id: 5, name: 'Question 3.1', parent_id: 1 },
  { id: 6, name: 'Student Resources', parent_id: 0 }, // Non-module item
];

describe('treeBuilder', () => {
  describe('buildTree (defaults)', () => {
    it('sorts root modules numerically and places non-modules at the end', () => {
      const tree = buildTree(mockCourseItems);

      expect(tree).toHaveLength(4); // 3 modules + 1 non-module
      expect(tree[0].item.name).toBe('Module 1: Basics');
      expect(tree[1].item.name).toBe('Module 3: Chemistry');
      expect(tree[2].item.name).toBe('Module 21: Advanced');
      expect(tree[3].item.name).toBe('Student Resources');
    });

    it('preserves children under correct parents', () => {
      const tree = buildTree(mockCourseItems);

      const module1 = tree.find(node => node.item.name === 'Module 1: Basics');
      const module3 = tree.find(node => node.item.name === 'Module 3: Chemistry');

      expect(module1?.children).toHaveLength(1);
      expect(module1?.children[0].item.name).toBe('Question 1.1');

      expect(module3?.children).toHaveLength(1);
      expect(module3?.children[0].item.name).toBe('Question 3.1');
    });

    it('assigns correct depth levels', () => {
      const tree = buildTree(mockCourseItems);

      tree.forEach(parentNode => {
        expect(parentNode.depth).toBe(0);
        parentNode.children.forEach(childNode => {
          expect(childNode.depth).toBe(1);
        });
      });
    });
  });

  describe('flattenTree', () => {
    it('flattens tree maintaining parent-child order', () => {
      const tree = buildTree(mockCourseItems);
      const flattened = flattenTree(tree);

      expect(flattened).toHaveLength(6);

      const names = flattened.map(node => node.item.name);
      const module1Index = names.indexOf('Module 1: Basics');
      const question1Index = names.indexOf('Question 1.1');

      expect(question1Index).toBeGreaterThan(module1Index);
    });

    it('preserves depth information in flattened structure', () => {
      const tree = buildTree(mockCourseItems);
      const flattened = flattenTree(tree);

      flattened.forEach(node => {
        if (node.item.parent_id === 0) {
          expect(node.depth).toBe(0);
        } else {
          expect(node.depth).toBeGreaterThan(0);
        }
      });
    });
  });

  describe('options: siblingComparator', () => {
    it('sorts siblings when a comparator is provided', () => {
      const input: CourseItem[] = [
        { id: 10, name: 'Module 5: Siblings', parent_id: 0 },
        { id: 11, name: 'zeta', parent_id: 10 },
        { id: 12, name: 'alpha', parent_id: 10 },
        { id: 13, name: 'gamma', parent_id: 10 },
      ];

      // Without siblingComparator, insertion order is preserved
      const treeDefault = buildTree(input);
      const childrenDefault = treeDefault[0].children.map(c => c.item.name);
      expect(childrenDefault).toEqual(['zeta', 'alpha', 'gamma']);

      // With siblingComparator, expect sorted by name
      const treeSorted = buildTree(input, {
        siblingComparator: (a, b) => a.name.localeCompare(b.name),
      });
      const childrenSorted = treeSorted[0].children.map(c => c.item.name);
      expect(childrenSorted).toEqual(['alpha', 'gamma', 'zeta']);
    });
  });

  describe('options: orphanPolicy', () => {
    const withOrphan: CourseItem[] = [
      { id: 1, name: 'Module 2: B', parent_id: 0 },
      { id: 2, name: 'Module 1: A', parent_id: 0 },
      { id: 100, name: 'Orphan child', parent_id: 999 }, // parent 999 does not exist
    ];

    it('attach-to-root (default): orphans become roots', () => {
      const tree = buildTree(withOrphan);
      // 2 modules + 1 orphan => 3 roots, ordered by module number then orphan last
      expect(tree).toHaveLength(3);
      expect(tree[0].item.name).toBe('Module 1: A');
      expect(tree[1].item.name).toBe('Module 2: B');
      expect(tree[2].item.name).toBe('Orphan child');
    });

    it('drop: orphans are excluded', () => {
      const tree = buildTree(withOrphan, { orphanPolicy: 'drop' });
      expect(tree).toHaveLength(2);
      const names = tree.map(n => n.item.name);
      expect(names).toEqual(['Module 1: A', 'Module 2: B']);
    });

    it("keep: orphans remain under missing parent bucket (won't appear as roots)", () => {
      const tree = buildTree(withOrphan, { orphanPolicy: 'keep' });
      // Only the two modules are roots
      expect(tree).toHaveLength(2);
      const names = tree.map(n => n.item.name);
      expect(names).toEqual(['Module 1: A', 'Module 2: B']);
    });
  });

  describe('options: maxDepth', () => {
    it('cuts off children when depth exceeds maxDepth', () => {
      // Build a 3-deep chain: Root -> A -> B
      const chain: CourseItem[] = [
        { id: 1, name: 'Module 1: Root', parent_id: 0 },
        { id: 2, name: 'A', parent_id: 1 },
        { id: 3, name: 'B', parent_id: 2 },
      ];

      const tree = buildTree(chain, { maxDepth: 1 });
      expect(tree).toHaveLength(1);
      const root = tree[0];
      expect(root.depth).toBe(0);
      // depth=1 nodes exist but have no children due to cutoff
      expect(root.children).toHaveLength(1);
      expect(root.children[0].depth).toBe(1);
      expect(root.children[0].children).toHaveLength(0);
    });
  });

  describe('performance', () => {
    /**
     * What it does: Builds a wide tree (many roots, many shallow children) and flattens it.
     * Why: Exercises the hot path (grouping + optional root sort + iterative flatten)
     *      to ensure work is roughly O(n) and completes within a generous time budget
     *      on typical developer hardware.
     */
    it('handles a wide tree of ~10k nodes within a reasonable time budget', () => {
      const makeWide = (nRoots: number, childrenPerRoot: number): CourseItem[] => {
        const items: CourseItem[] = [];
        let id = 1;
        for (let r = 1; r <= nRoots; r++) {
          const rootId = id++;
          items.push({ id: rootId, name: `Module ${r}: Root ${r}`, parent_id: 0 });
          for (let c = 0; c < childrenPerRoot; c++) {
            items.push({ id: id++, name: `Child ${r}-${c}`, parent_id: rootId });
          }
        }
        return items;
      };

      const items = makeWide(1000, 9); // 1000 roots + 9000 children ≈ 10k total

      const t0 = performance.now();
      const tree = buildTree(items);
      const t1 = performance.now();
      const flat = flattenTree(tree);
      const t2 = performance.now();

      const buildMs = t1 - t0;
      const flattenMs = t2 - t1;

      // Sanity: flatten should contain every node
      expect(flat.length).toBe(items.length);

      // Generous budgets to avoid CI flakiness. Adjust if your CI is very fast/slow.
      expect(buildMs).toBeLessThan(1500);
      expect(flattenMs).toBeLessThan(800);
    });

    /**
     * What it does: Builds a deep chain (depth ≈ 2000) and flattens it.
     * Why: Validates we avoid stack overflows in flatten (iterative) and that
     *      build handles reasonable depths.
     */
    it('handles a deep chain (~2k depth) without RangeError and in good time', () => {
      const makeChain = (n: number): CourseItem[] => {
        const items: CourseItem[] = [{ id: 1, name: 'Module 1: Root', parent_id: 0 }];
        for (let i = 2; i <= n; i++) items.push({ id: i, name: `N${i}`, parent_id: i - 1 });
        return items;
      };

      const N = 2000;
      const items = makeChain(N);

      const t0 = performance.now();
      const tree = buildTree(items);
      const t1 = performance.now();
      const flat = flattenTree(tree);
      const t2 = performance.now();

      expect(flat.length).toBe(N);
      expect(t1 - t0).toBeLessThan(1200); // build time budget
      expect(t2 - t1).toBeLessThan(400);  // flatten time budget
    });

    /**
     * What it does: Compares build time with and without cycle detection on clean data.
     * Why: `skipCycleDetection` should be as fast or faster when data is trusted.
     */
    it('is faster or equal when skipCycleDetection is enabled on clean data', () => {
      const makeWide = (nRoots: number, childrenPerRoot: number): CourseItem[] => {
        const items: CourseItem[] = [];
        let id = 1;
        for (let r = 1; r <= nRoots; r++) {
          const rootId = id++;
          items.push({ id: rootId, name: `Module ${r}: Root ${r}`, parent_id: 0 });
          for (let c = 0; c < childrenPerRoot; c++) {
            items.push({ id: id++, name: `Child ${r}-${c}`, parent_id: rootId });
          }
        }
        return items;
      };

      const items = makeWide(500, 10); // ~5.5k nodes

      const t0 = performance.now();
      buildTree(items); // with cycle detection (default)
      const t1 = performance.now();
      buildTree(items, { skipCycleDetection: true });
      const t2 = performance.now();

      const withCycleMs = t1 - t0;
      const skipMs = t2 - t1;

      // skip should not be significantly slower; allow generous variance
      expect(skipMs).toBeLessThanOrEqual(withCycleMs * 1.5);
    });

    /**
     * What it does: Builds a dataset with a pure cycle (no parent_id=0 roots) and attempts to build.
     * Why: Ensures we complete quickly and exclude cyclic components that have no roots.
     */
    it('finishes quickly and returns no roots for a pure cycle', () => {
      // 1 <- 2 <- 3 <- 1 via parent_id pointers
      const cyc: CourseItem[] = [
        { id: 1, name: 'A', parent_id: 3 },
        { id: 2, name: 'B', parent_id: 1 },
        { id: 3, name: 'C', parent_id: 2 },
      ];

      const t0 = performance.now();
      const tree = buildTree(cyc);
      const t1 = performance.now();

      expect(t1 - t0).toBeLessThan(100);
      // No node has parent_id 0, so there are no roots in the output
      expect(tree.length).toBe(0);
    });
  });
});
