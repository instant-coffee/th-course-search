import type { TreeNode } from '../types.ts';

interface CourseItemCardProps {
  node: TreeNode;
  hasChildren: boolean;
  isExpanded: boolean;
  onToggle: () => void;
}

function CourseItemCard({ node, hasChildren, isExpanded, onToggle }: CourseItemCardProps) {
  const isParent = node.depth === 0;

  return (
    <div 
      onClick={hasChildren ? onToggle : undefined}
      className={`${
        isParent 
          ? 'bg-primary text-white p-5 rounded font-semibold hover:bg-purple-600' 
          : 'text-gray-700 hover:bg-gray-100 px-3 py-1'
      } rounded transition-all duration-300 transform ${
        hasChildren ? 'cursor-pointer' : 'cursor-default'
      } ${
        node.depth > 0 ? 'ml-4 border-l-2 border-gray-200 pl-3 animate-slide-in' : ''
      }`}
    >
      <div className="flex items-center">
        {hasChildren && (
          <span className={`mr-2 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}>
            ▶
          </span>
        )}
        <span className={isParent ? 'text-purple-200' : 'text-gray-400'}>
          {'-'.repeat(node.depth)}
        </span>
        {node.depth > 0 && ' '}
        <span>{node.item.name}</span>
      </div>
    </div>
  );
}

export default CourseItemCard;
