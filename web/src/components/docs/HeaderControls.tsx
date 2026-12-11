'use client';

import { Icon } from '@/components/ui/Icon';
import { useDocsUi } from './DocsUiProvider';

export function SidebarToggle() {
  const { toggleSidebar } = useDocsUi();
  return (
    <button
      type="button"
      onClick={toggleSidebar}
      aria-label="Toggle navigation"
      className="-ml-1 grid size-8 place-items-center rounded-md text-neutral-600 hover:bg-neutral-100 hover:text-ink lg:hidden"
    >
      <Icon name="menu" className="size-5" />
    </button>
  );
}

export function SearchTrigger() {
  const { setSearchOpen } = useDocsUi();
  return (
    <button
      type="button"
      onClick={() => setSearchOpen(true)}
      className="ml-auto flex h-8 items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 text-[0.8125rem] text-neutral-500 transition-colors hover:border-neutral-300 hover:text-neutral-700 sm:w-64 lg:ml-0"
    >
      <Icon name="search" className="size-3.5" />
      <span className="hidden sm:inline">Search docs…</span>
      <kbd className="ml-auto hidden rounded border border-neutral-200 px-1.5 font-sans text-[0.6875rem] sm:inline">⌘K</kbd>
    </button>
  );
}
