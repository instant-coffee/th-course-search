import { memo } from 'react';
import type { TreeNode } from '../types.ts';

interface CourseItemCardProps {
  node: TreeNode;
  hasChildren: boolean;
  isExpanded: boolean;
  onToggle: () => void;
}

const CourseItemCard = memo(function CourseItemCard({ node, hasChildren, isExpanded, onToggle }: CourseItemCardProps) {
  const isParent = node.depth === 0;

  return (
    <div 
      onClick={hasChildren ? onToggle : undefined}
      className={`${
        isParent 
          ? 'bg-primary text-white p-5 rounded font-semibold hover:bg-purple-600' 
          : 'text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-2'
      } rounded transition-all duration-300 transform ${
        hasChildren ? 'cursor-pointer' : 'cursor-default'
      } ${
        node.depth > 0 ? 'px-3 animate-slide-in' : ''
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
});

export default CourseItemCard;
