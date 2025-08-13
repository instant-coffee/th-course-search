import type { TreeNode } from '../types.ts';

interface CourseTreeDisplayProps {
  nodes: TreeNode[];
}

function CourseTreeDisplay({ nodes }: CourseTreeDisplayProps) {
  if (nodes.length === 0) {
    return <div>No results found.</div>;
  }

  return (
    <div className="course-tree">
      {nodes.map(node => (
        <div key={node.item.id} className="tree-item">
          {'-'.repeat(node.depth)} {node.item.name}
        </div>
      ))}
    </div>
  );
}

export default CourseTreeDisplay;
