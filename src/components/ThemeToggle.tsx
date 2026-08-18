import { useState } from 'react';
import type { Theme } from '../types/course';

export interface ThemeToggleProps { theme?: Theme; initialTheme?: Theme; onChange?: (theme: Theme) => void; }

export function ThemeToggle({ theme: controlledTheme, initialTheme = 'light', onChange }: ThemeToggleProps) {
  const [localTheme, setLocalTheme] = useState<Theme>(initialTheme);
  const theme = controlledTheme ?? localTheme;

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    if (!controlledTheme) setLocalTheme(next);
    onChange?.(next);
  };

  return <button className="button button--quiet theme-toggle" onClick={toggle} aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo noturno'} aria-pressed={theme === 'dark'}><span aria-hidden="true">◐</span>{theme === 'dark' ? 'Dia' : 'Noite'}</button>;
}
