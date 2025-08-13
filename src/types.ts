export interface CourseItem {
  id: number;
  name: string;
  parent_id: number;
}

export interface TreeNode {
  item: CourseItem;
  children: TreeNode[];
  depth: number;
}
