'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import type { SidebarSection } from '@/lib/docs/types';
import { useDocsUi } from './DocsUiProvider';

function SidebarLink({ href, title }: { href: Route; title: string }) {
  const active = usePathname() === href;
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'block rounded-md px-3 py-1.5 text-sm transition-colors',
        active ? 'bg-neutral-100 font-medium text-ink' : 'text-neutral-600 hover:bg-neutral-50 hover:text-ink',
      )}
    >
      {title}
    </Link>
  );
}

export function DocsSidebar({ sections }: { sections: readonly SidebarSection[] }) {
  const { sidebarOpen } = useDocsUi();
  return (
    <aside
      className={cn(
        'fixed inset-x-0 bottom-0 top-14 z-20 overflow-y-auto border-r border-neutral-200 bg-white px-4 py-8 lg:sticky lg:block lg:h-[calc(100vh-3.5rem)] lg:px-5',
        sidebarOpen ? 'block' : 'hidden',
      )}
    >
      <nav className="space-y-8">
        <ul>
          <li>
            <SidebarLink href="/docs" title="Introduction" />
          </li>
        </ul>
        {sections.map((section) => (
          <div key={section.title}>
            <p className="mb-2 px-3 text-xs font-medium text-neutral-500">{section.title}</p>
            <ul className="space-y-0.5">
              {section.links.map((link) => (
                <li key={link.href}>
                  <SidebarLink href={link.href} title={link.title} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
