import type { TreeNode } from '../types.ts';

interface CourseTreeDisplayProps {
  nodes: TreeNode[];
}

function CourseTreeDisplay({ nodes }: CourseTreeDisplayProps) {
  if (nodes.length === 0) {
    return (
      <div className="text-gray-500 dark:text-gray-400 text-center py-8 bg-gray-50 dark:bg-gray-800 rounded-lg">
        No results found.
      </div>
    );
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Search Results</h2>
      <div className="font-mono space-y-1 text-sm">
        {nodes.map(node => (
          <div 
            key={node.item.id} 
            className="text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 px-2 py-1 rounded transition-colors"
          >
            <span className="text-gray-400 dark:text-gray-500">
              {'-'.repeat(node.depth)}
            </span>
            {node.depth > 0 && ' '}
            <span>{node.item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CourseTreeDisplay;
