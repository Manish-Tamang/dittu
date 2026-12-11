import { type ReactNode, createContext, use, useMemo, useState } from 'react';

export type View =
  | { name: 'library' }
  | { name: 'new'; jobId?: string }
  | { name: 'clone'; outDir: string }
  | { name: 'settings' };

interface Navigation {
  view: View;
  navigate: (view: View) => void;
}

const NavigationContext = createContext<Navigation | null>(null);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<View>({ name: 'library' });
  const value = useMemo<Navigation>(() => ({ view, navigate: setView }), [view]);
  return <NavigationContext value={value}>{children}</NavigationContext>;
}

export function useNavigation(): Navigation {
  const context = use(NavigationContext);
  if (!context) throw new Error('useNavigation must be used inside NavigationProvider');
  return context;
}
