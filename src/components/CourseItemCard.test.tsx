import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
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
  const mockOnToggle = vi.fn();

  beforeEach(() => {
    mockOnToggle.mockClear();
  });

  it('renders course item name', () => {
    render(<CourseItemCard node={mockTreeNode} hasChildren={false} isExpanded={false} onToggle={mockOnToggle} />);
    
    expect(screen.getByText('Test Course Item')).toBeInTheDocument();
  });

  it('displays no hyphens for depth 0 and applies parent styling', () => {
    render(<CourseItemCard node={mockTreeNode} hasChildren={true} isExpanded={false} onToggle={mockOnToggle} />);
    
    const container = screen.getByText('Test Course Item').parentElement?.parentElement;
    expect(container).toBeInTheDocument();
    // Should have expand arrow for items with children
    expect(screen.getByText('▶')).toBeInTheDocument();
    
    // Check parent node styling
    expect(container).toHaveClass('bg-primary', 'text-white', 'p-5', 'font-semibold');
  });

  it('displays correct number of hyphens for nested items', () => {
    render(<CourseItemCard node={mockNestedTreeNode} hasChildren={false} isExpanded={false} onToggle={mockOnToggle} />);
    
    const container = screen.getByText('Nested Course Item').parentElement?.parentElement;
    expect(container).toBeInTheDocument();
    // Should have 2 hyphens for depth 2, plus a space, plus the name
    expect(container?.textContent).toMatch(/-- Nested Course Item/);
  });

  it('applies correct CSS classes for parent nodes', () => {
    render(<CourseItemCard node={mockTreeNode} hasChildren={true} isExpanded={false} onToggle={mockOnToggle} />);
    
    const container = screen.getByText('Test Course Item').parentElement?.parentElement;
    expect(container).toHaveClass(
      'bg-primary',
      'text-white',
      'p-5',
      'font-semibold',
      'hover:bg-purple-600',
      'rounded',
      'cursor-pointer'
    );
  });

  it('applies correct CSS classes for child nodes', () => {
    render(<CourseItemCard node={mockNestedTreeNode} hasChildren={false} isExpanded={false} onToggle={mockOnToggle} />);
    
    const container = screen.getByText('Nested Course Item').parentElement?.parentElement;
    expect(container).toHaveClass(
      'text-gray-700', 
      'bg-gray-100',
      'hover:bg-gray-200', 
      'px-3', 
      'py-2', 
      'rounded', 
      'cursor-default',
      'animate-slide-in'
    );
  });

  it('renders depth indicators with correct styling for child nodes', () => {
    render(<CourseItemCard node={mockNestedTreeNode} hasChildren={false} isExpanded={false} onToggle={mockOnToggle} />);
    
    const depthSpan = screen.getByText('--');
    expect(depthSpan).toHaveClass('text-gray-400');
  });

  it('renders parent nodes with primary background styling', () => {
    render(<CourseItemCard node={mockTreeNode} hasChildren={false} isExpanded={false} onToggle={mockOnToggle} />);
    
    // Parent nodes should have primary background and white text
    const container = screen.getByText('Test Course Item').parentElement?.parentElement;
    expect(container).toHaveClass('bg-primary', 'text-white');
  });

  it('calls onToggle when clicked if hasChildren is true', () => {
    render(<CourseItemCard node={mockTreeNode} hasChildren={true} isExpanded={false} onToggle={mockOnToggle} />);
    
    const container = screen.getByText('Test Course Item').parentElement?.parentElement;
    fireEvent.click(container!);
    
    expect(mockOnToggle).toHaveBeenCalledTimes(1);
  });

  it('does not call onToggle when clicked if hasChildren is false', () => {
    render(<CourseItemCard node={mockTreeNode} hasChildren={false} isExpanded={false} onToggle={mockOnToggle} />);
    
    const container = screen.getByText('Test Course Item').parentElement?.parentElement;
    fireEvent.click(container!);
    
    expect(mockOnToggle).not.toHaveBeenCalled();
  });

  it('shows expanded arrow when isExpanded is true', () => {
    render(<CourseItemCard node={mockTreeNode} hasChildren={true} isExpanded={true} onToggle={mockOnToggle} />);
    
    const arrow = screen.getByText('▶');
    expect(arrow).toHaveClass('rotate-90');
  });
});
