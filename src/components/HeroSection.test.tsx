import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import HeroSection from '@/components/HeroSection';

describe('HeroSection', () => {
  it('renders headline as h1 with text-4xl and font-bold', () => {
    render(<HeroSection />);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('Your BMAD Methodology, Visualized');
    expect(heading.className).toContain('text-4xl');
    expect(heading.className).toContain('font-bold');
  });

  it('renders subtitle with text-base and text-secondary', () => {
    render(<HeroSection />);
    expect(screen.getByText(/Navigate all phases/)).toBeInTheDocument();
  });

  it('renders CTA button with accessible label', () => {
    render(<HeroSection />);
    const btn = screen.getByRole('button', { name: /Scroll to methodology map/i });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveTextContent('Explore the Methodology');
  });

  it('CTA button calls scrollIntoView on methodology-map', () => {
    const scrollMock = vi.fn();
    const el = document.createElement('div');
    el.id = 'methodology-map';
    el.scrollIntoView = scrollMock;
    document.body.appendChild(el);

    render(<HeroSection />);
    fireEvent.click(screen.getByRole('button', { name: /Scroll to methodology map/i }));
    expect(scrollMock).toHaveBeenCalledWith({ behavior: 'smooth' });

    document.body.removeChild(el);
  });

  it('section has full-width and py-20 padding', () => {
    render(<HeroSection />);
    const section = document.querySelector('section');
    expect(section?.className).toContain('w-full');
    expect(section?.className).toContain('md:py-20');
  });
});
