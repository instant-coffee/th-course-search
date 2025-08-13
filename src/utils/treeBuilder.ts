import type { CourseItem, TreeNode } from '../types.ts';

export function buildTree(items: CourseItem[]): TreeNode[] {
  const itemMap = new Map<number, CourseItem>();
  const childrenMap = new Map<number, CourseItem[]>();

  // Create maps for fast lookup
  items.forEach(item => {
    itemMap.set(item.id, item);
    if (!childrenMap.has(item.parent_id)) {
      childrenMap.set(item.parent_id, []);
    }
    childrenMap.get(item.parent_id)!.push(item);
  });

  function createTreeNode(item: CourseItem, depth: number): TreeNode {
    const children = childrenMap.get(item.id) || [];
    return {
      item,
      children: children.map(child => createTreeNode(child, depth + 1)),
      depth
    };
  }

  // Start with root items (parent_id: 0)
  const rootItems = childrenMap.get(0) || [];
  return rootItems.map(item => createTreeNode(item, 0));
}

export function flattenTree(nodes: TreeNode[]): TreeNode[] {
  const result: TreeNode[] = [];
  
  function traverse(node: TreeNode) {
    result.push(node);
    node.children.forEach(traverse);
  }
  
  nodes.forEach(traverse);
  return result;
}
