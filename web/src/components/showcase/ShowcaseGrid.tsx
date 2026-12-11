import type { Clone } from '@/lib/showcase';
import { ShowcaseCard } from './ShowcaseCard';

export function ShowcaseGrid({ items }: { items: readonly Clone[] }) {
  return (
    <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((clone) => (
        <ShowcaseCard key={clone.slug} clone={clone} />
      ))}
    </div>
  );
}
