import { ScoreBadge } from '@/components/ui/ScoreBadge';
import { formatDate } from '@/lib/format';
import { fileUrl } from '@/lib/ipc';
import type { CloneEntry } from '@/lib/types';

const THUMB_WIDTH = 1440;

function thumbnail(clone: CloneEntry): string | undefined {
  const shot = clone.shots.find((candidate) => candidate.width === THUMB_WIDTH) ?? clone.shots[0];
  return fileUrl(shot?.reference ?? null);
}

export function CloneCard({ clone, onOpen }: { clone: CloneEntry; onOpen: () => void }) {
  const src = thumbnail(clone);
  return (
    <button type="button" onClick={onOpen} className="group block w-full text-left">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-neutral-100 ring-1 ring-black/[0.06]">
        {src ? (
          <img
            src={src}
            alt=""
            loading="lazy"
            className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <span className="grid size-full place-items-center font-display text-4xl font-bold text-neutral-300">
            {clone.host.charAt(0).toUpperCase()}
          </span>
        )}
        <ScoreBadge score={clone.lowest} className="absolute right-3 top-3 bg-white/90 backdrop-blur" />
      </div>
      <div className="mt-3 px-1">
        <p className="truncate text-sm font-medium text-ink">{clone.host}</p>
        <p className="mt-0.5 truncate text-xs text-muted">
          {formatDate(clone.createdAt)} · {clone.pages.length} {clone.pages.length === 1 ? 'page' : 'pages'}
          {clone.frameworks.length > 0 && ` · ${clone.frameworks.join(' + ')}`}
        </p>
      </div>
    </button>
  );
}
