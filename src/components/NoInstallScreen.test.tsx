import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import NoInstallScreen from '@/components/NoInstallScreen';

describe('NoInstallScreen', () => {
  it('renders heading with positive framing', () => {
    render(<NoInstallScreen />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Get Started with BMAD');
  });

  it('does not use error/warning language', () => {
    render(<NoInstallScreen />);
    const text = document.body.textContent ?? '';
    expect(text.toLowerCase()).not.toContain('error');
    expect(text.toLowerCase()).not.toContain('warning');
  });

  it('renders GitHub link with target="_blank" and rel="noopener noreferrer"', () => {
    render(<NoInstallScreen />);
    const link = screen.getByRole('link', { name: /GitHub/i });
    expect(link).toHaveAttribute('href', 'https://github.com/bmad-method/BMAD-METHOD');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('link has aria-label indicating new tab', () => {
    render(<NoInstallScreen />);
    const link = screen.getByRole('link', { name: /GitHub/i });
    expect(link.getAttribute('aria-label')).toContain('new tab');
  });

  it('uses rocket emoji not warning icons', () => {
    render(<NoInstallScreen />);
    expect(screen.getByText('🚀')).toBeInTheDocument();
  });

  it('has full-page centered layout', () => {
    render(<NoInstallScreen />);
    const container = document.querySelector('.min-h-screen');
    expect(container).toBeInTheDocument();
    expect(container?.className).toContain('flex');
    expect(container?.className).toContain('items-center');
    expect(container?.className).toContain('justify-center');
  });
});
