import type { Route } from 'next';
import Link from 'next/link';
import { cn } from '@/lib/cn';
import { GitHubButton } from './GitHubButton';
import { Logo } from './Logo';

const LINKS: readonly { name: string; href: Route }[] = [
  { name: 'How it works', href: '/#how-it-works' },
  { name: 'Showcase', href: '/showcase' },
  { name: 'Benchmarks', href: '/#benchmarks' },
  { name: 'Docs', href: '/docs' },
];

export function Nav({ overlay = false }: { overlay?: boolean }) {
  return (
    <header
      className={cn(
        'z-30',
        overlay ? 'absolute inset-x-0 top-0' : 'sticky top-0 border-b border-line bg-white/80 backdrop-blur-lg',
      )}
    >
      <nav className={cn('mx-auto flex h-16 items-center justify-between px-5 sm:px-6', !overlay && 'container-x')}>
        <Logo />
        <ul className="hidden items-center gap-2 md:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="rounded-lg px-3.5 py-2 text-[0.9375rem] font-medium text-ink/85 transition-colors hover:text-ink"
              >
                {link.name}
              </Link>
            </li>
          ))}
        </ul>
        <GitHubButton />
      </nav>
    </header>
  );
}
