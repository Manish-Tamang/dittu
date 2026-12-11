import type { Route } from 'next';
import { Icon } from '@/components/ui/Icon';
import { type Href, SmartLink, isExternal } from '@/components/ui/SmartLink';
import { AUTHOR, NPM, REPO } from '@/content/site';
import { getDocs } from '@/lib/docs';
import { clones } from '@/lib/showcase';

interface FooterColumn {
  title: string;
  links: { name: string; href: Href }[];
}

const DOC_LINKS = 6;
const SHOWCASE_LINKS = 4;

async function footerColumns(): Promise<FooterColumn[]> {
  const docs = (await getDocs()).slice(0, DOC_LINKS);
  return [
    {
      title: 'Product',
      links: [
        { name: 'How it works', href: '/#how-it-works' },
        { name: 'Benchmarks', href: '/#benchmarks' },
        { name: 'Coding agents', href: '/#agents' },
        { name: 'FAQ', href: '/#faq' },
      ],
    },
    {
      title: 'Showcase',
      links: [
        { name: 'All clones', href: '/showcase' },
        ...clones.slice(0, SHOWCASE_LINKS).map((clone) => ({ name: clone.host, href: `/showcase/${clone.slug}` as Route })),
      ],
    },
    { title: 'Docs', links: docs.map((doc) => ({ name: doc.title, href: `/docs/${doc.id}` as Route })) },
    {
      title: 'Project',
      links: [
        { name: 'GitHub', href: REPO },
        { name: 'npm', href: NPM },
        { name: 'Releases', href: `${REPO}/releases` },
        { name: 'Changelog', href: `${REPO}/blob/main/CHANGELOG.md` },
      ],
    },
    {
      title: 'Legal',
      links: [
        { name: 'Disclaimer', href: `${REPO}/blob/main/DISCLAIMER.md` },
        { name: 'Contributing', href: `${REPO}/blob/main/CONTRIBUTING.md` },
        { name: 'Security', href: `${REPO}/blob/main/SECURITY.md` },
        { name: 'MIT License', href: `${REPO}/blob/main/LICENSE` },
      ],
    },
  ];
}

export async function Footer() {
  const columns = await footerColumns();
  return (
    <footer className="container-x px-5 pb-12 pt-20 sm:px-6">
      <div className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-5">
        {columns.map((column) => (
          <div key={column.title}>
            <h2 className="text-[0.9375rem] text-muted">{column.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  <SmartLink
                    href={link.href}
                    className="inline-flex items-center gap-1 text-[0.9375rem] font-medium text-ink transition-colors hover:text-brand-ink"
                  >
                    {link.name}
                    {isExternal(link.href) && <Icon name="arrow" className="size-3" />}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-20 flex flex-col gap-4 border-t border-neutral-200 pt-8 text-[0.9375rem] text-muted md:flex-row md:items-center md:justify-between">
        <p>© {new Date().getFullYear()} dittu · MIT licensed. Cloning a site doesn&apos;t give you rights to its brand, copy or code.</p>
        <p className="flex items-center gap-4">
          <a href={AUTHOR.href} target="_blank" rel="noreferrer" className="text-ink hover:text-brand-ink">
            {AUTHOR.handle}
          </a>
          <a href={REPO} target="_blank" rel="noreferrer" aria-label="GitHub" className="text-neutral-500 hover:text-ink">
            <Icon name="github" className="size-4" />
          </a>
          <a href={NPM} target="_blank" rel="noreferrer" className="text-neutral-500 hover:text-ink">
            npm
          </a>
        </p>
      </div>
    </footer>
  );
}
