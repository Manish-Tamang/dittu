import Link from 'next/link';
import { GitHubButton } from '@/components/layout/GitHubButton';
import { Logo } from '@/components/layout/Logo';
import { NpmLogo } from '@/components/logos';
import { NPM } from '@/content/site';
import { SearchTrigger, SidebarToggle } from './HeaderControls';

const LINK = 'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm text-neutral-600 hover:bg-neutral-100 hover:text-ink';

export function DocsHeader() {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-neutral-200 bg-white/80 backdrop-blur-lg">
      <div className="mx-auto flex h-full max-w-[1440px] items-center gap-4 px-4 sm:px-6">
        <SidebarToggle />
        <div className="flex items-center gap-2.5 lg:w-[240px]">
          <Logo />
          <Link href="/docs" className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-xs font-medium text-neutral-600">
            Docs
          </Link>
        </div>
        <SearchTrigger />
        <nav className="ml-auto hidden items-center gap-1 md:flex">
          <Link href="/showcase" className={LINK}>
            Showcase
          </Link>
          <a href={NPM} target="_blank" rel="noreferrer" className={LINK}>
            <NpmLogo className="size-4" />
            npm
          </a>
        </nav>
        <GitHubButton />
      </div>
    </header>
  );
}
