import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import CourseItemCard from './CourseItemCard.tsx';
import type { TreeNode } from '../types.ts';

const mockTreeNode: TreeNode = {
  item: {
    id: 1,
    name: 'Test Course Item',
    parent_id: 0
  },
  children: [],
  depth: 0
};

const mockNestedTreeNode: TreeNode = {
  item: {
    id: 2,
    name: 'Nested Course Item',
    parent_id: 1
  },
  children: [],
  depth: 2
};

describe('CourseItemCard', () => {
  it('renders course item name', () => {
    render(<CourseItemCard node={mockTreeNode} />);
    
    expect(screen.getByText('Test Course Item')).toBeInTheDocument();
  });

  it('displays no hyphens for depth 0 and applies parent styling', () => {
    render(<CourseItemCard node={mockTreeNode} />);
    
    const container = screen.getByText('Test Course Item').parentElement;
    expect(container).toBeInTheDocument();
    // Should not have any hyphens for depth 0
    expect(container?.textContent).not.toMatch(/-/);
    
    // Check parent node styling
    expect(container).toHaveClass('bg-primary', 'text-white', 'p-2', 'font-semibold');
  });

  it('displays correct number of hyphens for nested items', () => {
    render(<CourseItemCard node={mockNestedTreeNode} />);
    
    const container = screen.getByText('Nested Course Item').parentElement;
    expect(container).toBeInTheDocument();
    // Should have 2 hyphens for depth 2, plus a space, plus the name
    expect(container?.textContent).toBe('-- Nested Course Item');
  });

  it('applies correct CSS classes for parent nodes', () => {
    render(<CourseItemCard node={mockTreeNode} />);
    
    const container = screen.getByText('Test Course Item').parentElement;
    expect(container).toHaveClass(
      'bg-primary',
      'text-white',
      'p-2',
      'font-semibold',
      'hover:bg-purple-600',
      'rounded',
      'transition-colors'
    );
  });

  it('applies correct CSS classes for child nodes', () => {
    render(<CourseItemCard node={mockNestedTreeNode} />);
    
    const container = screen.getByText('Nested Course Item').parentElement;
    expect(container).toHaveClass(
      'text-gray-700', 
      'dark:text-gray-300', 
      'hover:bg-gray-100', 
      'dark:hover:bg-gray-700', 
      'px-2', 
      'py-1', 
      'rounded', 
      'transition-colors'
    );
  });

  it('renders depth indicators with correct styling for child nodes', () => {
    render(<CourseItemCard node={mockNestedTreeNode} />);
    
    const depthSpan = screen.getByText('--');
    expect(depthSpan).toHaveClass('text-gray-400', 'dark:text-gray-500');
  });

  it('renders parent nodes with primary background styling', () => {
    render(<CourseItemCard node={mockTreeNode} />);
    
    // Parent nodes should have primary background and white text
    const container = screen.getByText('Test Course Item').parentElement;
    expect(container).toHaveClass('bg-primary', 'text-white');
  });
});
