import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Navigation from './Navigation.tsx';

describe('Navigation', () => {
  it('renders navigation with app title', () => {
    render(<Navigation />);
    
    expect(screen.getByText('Top Hat University')).toBeInTheDocument();
  });

  it('renders navigation items', () => {
    render(<Navigation />);
    
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Course Work')).toBeInTheDocument();
  });

  it('highlights home as current by default', () => {
    render(<Navigation />);
    
    const homeButton = screen.getByText('Home');
    const courseWorkButton = screen.getByText('Course Work');
    
    expect(homeButton).toHaveClass('bg-gray-900', 'text-white');
    expect(courseWorkButton).toHaveClass('text-gray-300');
  });

  it('changes active item when clicked', () => {
    render(<Navigation />);
    
    const homeButton = screen.getByText('Home');
    const courseWorkButton = screen.getByText('Course Work');
    
    // Initially home is active
    expect(homeButton).toHaveClass('bg-gray-900', 'text-white');
    
    // Click Course Work
    fireEvent.click(courseWorkButton);
    
    // Now Course Work should be active
    expect(courseWorkButton).toHaveClass('bg-gray-900', 'text-white');
    expect(homeButton).toHaveClass('text-gray-300');
  });

  it('applies correct styling classes', () => {
    render(<Navigation />);
    
    const nav = screen.getByRole('navigation');
    expect(nav).toHaveClass('bg-purple');
  });
});
