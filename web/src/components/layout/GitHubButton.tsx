import { Icon } from '@/components/ui/Icon';
import { REPO } from '@/content/site';
import { getStars } from '@/lib/github';

const compact = new Intl.NumberFormat('en', { notation: 'compact' });

export async function GitHubButton() {
  const stars = await getStars();
  return (
    <a
      href={REPO}
      target="_blank"
      rel="noreferrer"
      className="btn-ink flex h-9 items-center divide-x divide-white/15 rounded-[10px] text-[0.8125rem] font-medium text-white transition-all hover:brightness-125"
    >
      <span className="flex items-center gap-2 px-3">
        <Icon name="github" className="size-3.5" />
        <span className="hidden sm:inline">GitHub</span>
      </span>
      {stars !== undefined && (
        <span className="flex items-center gap-1 px-2.5 text-neutral-200">
          <Icon name="star" className="size-3 text-amber-400" />
          {compact.format(stars)}
        </span>
      )}
    </a>
  );
}
