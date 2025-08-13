import type { TreeNode } from '../types.ts';

interface CourseItemCardProps {
  node: TreeNode;
}

function CourseItemCard({ node }: CourseItemCardProps) {
  return (
    <div 
      className="text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 px-2 py-1 rounded transition-colors"
    >
      <span className="text-gray-400 dark:text-gray-500">
        {'-'.repeat(node.depth)}
      </span>
      {node.depth > 0 && ' '}
      <span>{node.item.name}</span>
    </div>
  );
}

export default CourseItemCard;
