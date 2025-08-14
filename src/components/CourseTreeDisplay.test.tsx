import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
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
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it('shows popular searches when no results and no search performed', () => {
    render(<CourseTreeDisplay nodes={[]} hasSearched={false} />);
    
    expect(screen.getByText('Popular Searches')).toBeInTheDocument();
    expect(screen.getByText('"Question"')).toBeInTheDocument();
    expect(screen.getByText('Try searching for one of these terms above')).toBeInTheDocument();
  });

  it('shows "No results found" when no results but search was performed', () => {
    render(<CourseTreeDisplay nodes={[]} hasSearched={true} />);
    
    expect(screen.getByText('No results found.')).toBeInTheDocument();
  });

  it('renders search results when nodes are provided', () => {
    render(<CourseTreeDisplay nodes={mockTreeNodes} hasSearched={true} />);
    
    expect(screen.getByText('Search Results')).toBeInTheDocument();
    expect(screen.getByText('Test Course 1')).toBeInTheDocument();
    // Test Course 2 is a child node (depth 1) and won't show until parent is expanded
    expect(screen.queryByText('Test Course 2')).not.toBeInTheDocument();
    expect(screen.getByText('1 module found')).toBeInTheDocument();
  });

  it('renders search results even when hasSearched is false (edge case)', () => {
    render(<CourseTreeDisplay nodes={mockTreeNodes} hasSearched={false} />);
    
    expect(screen.getByText('Search Results')).toBeInTheDocument();
    expect(screen.getByText('Test Course 1')).toBeInTheDocument();
    // Test Course 2 is a child node (depth 1) and won't show until parent is expanded
    expect(screen.queryByText('Test Course 2')).not.toBeInTheDocument();
    expect(screen.getByText('1 module found')).toBeInTheDocument();
  });

  it('applies correct styling for no results state', () => {
    render(<CourseTreeDisplay nodes={[]} hasSearched={true} />);
    
    const noResultsDiv = screen.getByText('No results found.');
    expect(noResultsDiv).toHaveClass(
      'text-gray-500',
      'text-center',
      'py-8',
      'bg-gray-50',
      'rounded-lg'
    );
  });

  it('cycles through popular search terms', async () => {
    render(<CourseTreeDisplay nodes={[]} hasSearched={false} />);
    
    // Should start with "Question"
    expect(screen.getByText('"Question"')).toBeInTheDocument();
    
    // Fast-forward time to trigger the next search term
    await act(async () => {
      vi.advanceTimersByTime(3500); // 3 seconds + 0.5 second fade out
    });
    
    // Should now show "Module"
    expect(screen.getByText('"Module"')).toBeInTheDocument();
  });

  it('stops cycling when component unmounts', () => {
    const { unmount } = render(<CourseTreeDisplay nodes={[]} hasSearched={false} />);
    
    expect(screen.getByText('"Question"')).toBeInTheDocument();
    
    unmount();
    
    // Should not throw any errors after unmounting
    vi.advanceTimersByTime(10000);
  });

  it('displays correct parent count tally', () => {
    const multiParentNodes: TreeNode[] = [
      { item: { id: 1, name: 'Module 1', parent_id: 0 }, children: [], depth: 0 },
      { item: { id: 2, name: 'Child 1', parent_id: 1 }, children: [], depth: 1 },
      { item: { id: 3, name: 'Module 2', parent_id: 0 }, children: [], depth: 0 },
      { item: { id: 4, name: 'Child 2', parent_id: 3 }, children: [], depth: 1 },
    ];

    render(<CourseTreeDisplay nodes={multiParentNodes} hasSearched={true} />);
    
    expect(screen.getByText('2 modules found')).toBeInTheDocument();
  });

  it('displays singular form for single module', () => {
    const singleParentNode: TreeNode[] = [
      { item: { id: 1, name: 'Module 1', parent_id: 0 }, children: [], depth: 0 },
      { item: { id: 2, name: 'Child 1', parent_id: 1 }, children: [], depth: 1 },
    ];

    render(<CourseTreeDisplay nodes={singleParentNode} hasSearched={true} />);
    
    expect(screen.getByText('1 module found')).toBeInTheDocument();
  });

  it('shows child nodes when parent is expanded', () => {
    render(<CourseTreeDisplay nodes={mockTreeNodes} hasSearched={true} />);
    
    // Initially only parent is visible
    expect(screen.getByText('Test Course 1')).toBeInTheDocument();
    expect(screen.queryByText('Test Course 2')).not.toBeInTheDocument();
    
    // Click on parent to expand
    const parentElement = screen.getByText('Test Course 1').parentElement?.parentElement;
    fireEvent.click(parentElement!);
    
    // Now child should be visible
    expect(screen.getByText('Test Course 1')).toBeInTheDocument();
    expect(screen.getByText('Test Course 2')).toBeInTheDocument();
  });
});
