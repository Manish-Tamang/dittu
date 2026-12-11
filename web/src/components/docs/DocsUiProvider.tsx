'use client';

import { usePathname } from 'next/navigation';
import { type ReactNode, createContext, use, useEffect, useMemo, useState } from 'react';

interface DocsUi {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
}

const DocsUiContext = createContext<DocsUi | null>(null);

export function DocsUiProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => setSidebarOpen(false), [pathname]);

  useEffect(() => {
    document.body.classList.toggle('overflow-hidden', sidebarOpen);
  }, [sidebarOpen]);

  const value = useMemo<DocsUi>(
    () => ({ sidebarOpen, toggleSidebar: () => setSidebarOpen((open) => !open), searchOpen, setSearchOpen }),
    [sidebarOpen, searchOpen],
  );

  return <DocsUiContext value={value}>{children}</DocsUiContext>;
}

export function useDocsUi(): DocsUi {
  const context = use(DocsUiContext);
  if (!context) throw new Error('useDocsUi must be used inside DocsUiProvider');
  return context;
}
