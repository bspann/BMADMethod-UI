import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import ThemeToggle from '@/components/ThemeToggle';

const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: vi.fn((key: string) => { delete store[key]; }),
    clear: vi.fn(() => { store = {}; }),
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

describe('ThemeToggle', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.documentElement.classList.remove('dark');
  });

  it('renders a button with an aria-label', () => {
    render(<ThemeToggle />);
    const btn = screen.getByRole('button');
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveAttribute('aria-label');
  });

  it('initializes as dark mode when document has "dark" class', async () => {
    document.documentElement.classList.add('dark');
    await act(async () => { render(<ThemeToggle />); });
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Switch to light mode');
  });

  it('initializes as light mode when document lacks "dark" class', async () => {
    await act(async () => { render(<ThemeToggle />); });
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Switch to dark mode');
  });

  it('toggles from light to dark on click', async () => {
    await act(async () => { render(<ThemeToggle />); });
    const btn = screen.getByRole('button');
    expect(btn).toHaveAttribute('aria-label', 'Switch to dark mode');
    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-label', 'Switch to light mode');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('toggles from dark to light on click', async () => {
    document.documentElement.classList.add('dark');
    await act(async () => { render(<ThemeToggle />); });
    const btn = screen.getByRole('button');
    expect(btn).toHaveAttribute('aria-label', 'Switch to light mode');
    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-label', 'Switch to dark mode');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('calls localStorage.setItem with "theme" key when toggling to dark', async () => {
    await act(async () => { render(<ThemeToggle />); });
    fireEvent.click(screen.getByRole('button'));
    expect(localStorageMock.setItem).toHaveBeenCalledWith('theme', 'dark');
  });

  it('calls localStorage.setItem with "theme" key when toggling to light', async () => {
    document.documentElement.classList.add('dark');
    await act(async () => { render(<ThemeToggle />); });
    fireEvent.click(screen.getByRole('button'));
    expect(localStorageMock.setItem).toHaveBeenCalledWith('theme', 'light');
  });

  it('shows sun icon (dark mode) when aria-label is "Switch to light mode"', async () => {
    document.documentElement.classList.add('dark');
    await act(async () => { render(<ThemeToggle />); });
    const btn = screen.getByRole('button', { name: 'Switch to light mode' });
    // Sun icon has a <circle> element; moon icon does not
    expect(btn.querySelector('circle')).toBeInTheDocument();
  });

  it('shows moon icon (light mode) when aria-label is "Switch to dark mode"', async () => {
    await act(async () => { render(<ThemeToggle />); });
    const btn = screen.getByRole('button', { name: 'Switch to dark mode' });
    // Moon icon has a <path> element; sun icon does not
    expect(btn.querySelector('path')).toBeInTheDocument();
  });
});
