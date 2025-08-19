import { useState, useEffect, memo, useMemo, useCallback } from 'react';
import CourseItemCard from './CourseItemCard.tsx';
import type { TreeNode } from '../types.ts';

const POPULAR_SEARCHES = [
  "Question",
  "Module", 
  "Chemical",
  "Kinetics",
  "Assignment"
];

interface CourseTreeDisplayProps {
  nodes: TreeNode[];
  hasSearched: boolean;
}

const CourseTreeDisplay = memo(function CourseTreeDisplay({ nodes, hasSearched }: CourseTreeDisplayProps) {
  const [currentSearchIndex, setCurrentSearchIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());
  
  const parentCount = useMemo(() => nodes.filter(node => node.depth === 0).length, [nodes]);

  const toggleExpanded = useCallback((itemId: number) => {
    setExpandedItems(prev => {
      const newExpanded = new Set(prev);
      if (newExpanded.has(itemId)) {
        newExpanded.delete(itemId);
      } else {
        newExpanded.add(itemId);
      }
      return newExpanded;
    });
  }, []);

  const shouldShowNode = useCallback((node: TreeNode): boolean => {
    if (node.depth === 0) return true; // Always show parent nodes
    
    // For child nodes, check if any ancestor is expanded
    let current = nodes.find(n => n.item.id === node.item.parent_id);
    while (current) {
      if (!expandedItems.has(current.item.id)) {
        return false;
      }
      if (current.depth === 0) break;
      current = nodes.find(n => n.item.id === current!.item.parent_id);
    }
    return true;
  }, [nodes, expandedItems]);

  const visibleNodes = useMemo(() => nodes.filter(shouldShowNode), [nodes, shouldShowNode]);

  useEffect(() => {
    if (!hasSearched && nodes.length === 0) {
      const interval = setInterval(() => {
        setIsVisible(false);
        
        setTimeout(() => {
          setCurrentSearchIndex((prev) => (prev + 1) % POPULAR_SEARCHES.length);
          setIsVisible(true);
        }, 500); // Half second fade out before changing
      }, 3000); // Change every 3 seconds

      return () => clearInterval(interval);
    }
  }, [hasSearched, nodes.length]);

  if (nodes.length === 0 && hasSearched) {
    return (
      <div className="text-gray-500 text-center py-8 bg-gray-50 rounded-lg">
        No results found.
      </div>
    );
  }

  if (nodes.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg w-full md:w-2/3 self-center">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">
          Popular Searches
        </h3>
        <div className="text-2xl font-light text-gray-600 h-8 flex items-center justify-center">
          <span 
            className={`transition-opacity duration-500 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
          >
            "{POPULAR_SEARCHES[currentSearchIndex]}"
          </span>
        </div>
        <p className="text-sm text-gray-500 mt-4">
          Try searching for one of these terms above
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 rounded-lg p-6 md:w-2/3 self-center divide-y divide-gray-300">
      <div className="flex justify-between items-center mb-4  py-2.5 ">
        <h2 className="text-xl font-semibold text-gray-800 py-2">Search Results</h2>
        <span className="text-sm text-gray-600 bg-white px-3 py-1 rounded-full border">
          {parentCount} {parentCount === 1 ? 'module' : 'modules'} found
        </span>
      </div>
      <div className="font-mono space-y-1 text-sm">
        {visibleNodes.map(node => {
          const hasChildren = nodes.some(n => n.item.parent_id === node.item.id);
          const isExpanded = expandedItems.has(node.item.id);
          
          return (
            <div key={node.item.id}>
              <CourseItemCard 
                node={node} 
                hasChildren={hasChildren}
                isExpanded={isExpanded}
                onToggle={() => toggleExpanded(node.item.id)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
});

export default CourseTreeDisplay;
