import CourseItemCard from './CourseItemCard.tsx';
import type { TreeNode } from '../types.ts';

interface CourseTreeDisplayProps {
  nodes: TreeNode[];
  hasSearched: boolean;
}

function CourseTreeDisplay({ nodes, hasSearched }: CourseTreeDisplayProps) {
  if (nodes.length === 0 && hasSearched) {
    return (
      <div className="text-gray-500 dark:text-gray-400 text-center py-8 bg-gray-50 dark:bg-gray-800 rounded-lg">
        No results found.
      </div>
    );
  }

  if (nodes.length === 0) {
    return null;
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Search Results</h2>
      <div className="font-mono space-y-1 text-sm">
        {nodes.map(node => (
          <CourseItemCard key={node.item.id} node={node} />
        ))}
      </div>
    </div>
  );
}

export default CourseTreeDisplay;
