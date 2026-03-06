import path from 'path';

export function normalizePath(...parts: string[]): string {
  return path.join(...parts).replace(/\\/g, '/');
}
