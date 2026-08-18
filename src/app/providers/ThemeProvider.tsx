import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Theme } from '../../types/course';
import { ThemeToggle } from '../../components/ThemeToggle';
interface ThemeContextValue { theme: Theme; setTheme(theme: Theme): void }
const ThemeContext = createContext<ThemeContextValue | null>(null);
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('forma-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('forma-theme', theme); }, [theme]);
  const value = useMemo(() => ({ theme, setTheme }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
export function AppThemeToggle() { const context = useContext(ThemeContext); if (!context) throw new Error('AppThemeToggle deve estar dentro de ThemeProvider.'); return <ThemeToggle theme={context.theme} onChange={context.setTheme}/>; }
