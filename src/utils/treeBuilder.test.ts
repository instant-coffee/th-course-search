import { describe, it, expect } from 'vitest';
import { buildTree, flattenTree } from './treeBuilder.ts';
import type { CourseItem } from '../types.ts';

const mockCourseItems: CourseItem[] = [
  { id: 1, name: 'Module 3: Chemistry', parent_id: 0 },
  { id: 2, name: 'Module 1: Basics', parent_id: 0 },
  { id: 3, name: 'Module 21: Advanced', parent_id: 0 },
  { id: 4, name: 'Question 1.1', parent_id: 2 },
  { id: 5, name: 'Question 3.1', parent_id: 1 },
  { id: 6, name: 'Student Resources', parent_id: 0 }, // Non-module item
];

describe('treeBuilder', () => {
  describe('buildTree', () => {
    it('sorts parent modules in numerical order', () => {
      const tree = buildTree(mockCourseItems);
      
      expect(tree).toHaveLength(4); // 3 modules + 1 non-module
      expect(tree[0].item.name).toBe('Module 1: Basics');
      expect(tree[1].item.name).toBe('Module 3: Chemistry');
      expect(tree[2].item.name).toBe('Module 21: Advanced');
      expect(tree[3].item.name).toBe('Student Resources'); // Non-modules at end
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
    it('flattens tree maintaining hierarchical order', () => {
      const tree = buildTree(mockCourseItems);
      const flattened = flattenTree(tree);
      
      expect(flattened).toHaveLength(6);
      
      // Should maintain parent-child ordering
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
});
