import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import CourseTreeDisplay from './CourseTreeDisplay.tsx';
import type { TreeNode } from '../types.ts';

const mockTreeNodes: TreeNode[] = [
  {
    item: { id: 1, name: 'Test Course 1', parent_id: 0 },
    children: [],
    depth: 0
  },
  {
    item: { id: 2, name: 'Test Course 2', parent_id: 1 },
    children: [],
    depth: 1
  }
];

describe('CourseTreeDisplay', () => {
  it('renders nothing when no results and no search performed', () => {
    const { container } = render(<CourseTreeDisplay nodes={[]} hasSearched={false} />);
    
    expect(container.firstChild).toBeNull();
  });

  it('shows "No results found" when no results but search was performed', () => {
    render(<CourseTreeDisplay nodes={[]} hasSearched={true} />);
    
    expect(screen.getByText('No results found.')).toBeInTheDocument();
  });

  it('renders search results when nodes are provided', () => {
    render(<CourseTreeDisplay nodes={mockTreeNodes} hasSearched={true} />);
    
    expect(screen.getByText('Search Results')).toBeInTheDocument();
    expect(screen.getByText('Test Course 1')).toBeInTheDocument();
    expect(screen.getByText('Test Course 2')).toBeInTheDocument();
  });

  it('renders search results even when hasSearched is false (edge case)', () => {
    render(<CourseTreeDisplay nodes={mockTreeNodes} hasSearched={false} />);
    
    expect(screen.getByText('Search Results')).toBeInTheDocument();
    expect(screen.getByText('Test Course 1')).toBeInTheDocument();
    expect(screen.getByText('Test Course 2')).toBeInTheDocument();
  });

  it('applies correct styling for no results state', () => {
    render(<CourseTreeDisplay nodes={[]} hasSearched={true} />);
    
    const noResultsDiv = screen.getByText('No results found.');
    expect(noResultsDiv).toHaveClass(
      'text-gray-500',
      'dark:text-gray-400', 
      'text-center',
      'py-8',
      'bg-gray-50',
      'dark:bg-gray-800',
      'rounded-lg'
    );
  });
});
