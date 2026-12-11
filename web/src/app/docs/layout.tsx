import type { ReactNode } from 'react';
import { DocsHeader } from '@/components/docs/DocsHeader';
import { DocsSidebar } from '@/components/docs/DocsSidebar';
import { DocsUiProvider } from '@/components/docs/DocsUiProvider';
import { SearchDialog } from '@/components/docs/SearchDialog';
import { searchIndex, sidebarSections } from '@/lib/docs/navigation';

export default async function DocsLayout({ children }: { children: ReactNode }) {
  const [sections, index] = await Promise.all([sidebarSections(), searchIndex()]);
  return (
    <DocsUiProvider>
      <DocsHeader />
      <div className="mx-auto max-w-[1440px] lg:grid lg:grid-cols-[280px_1fr]">
        <DocsSidebar sections={sections} />
        <main className="min-w-0">{children}</main>
      </div>
      <SearchDialog items={index} />
    </DocsUiProvider>
  );
}
