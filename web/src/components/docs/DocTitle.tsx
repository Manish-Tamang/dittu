import type { ReactNode } from 'react';

interface DocTitleProps {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function DocTitle({ eyebrow, title, description, actions }: DocTitleProps) {
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-neutral-500">{eyebrow}</p>
          <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">{title}</h1>
        </div>
        {actions}
      </div>
      {description && <p className="mt-3 text-lg/8 text-neutral-600">{description}</p>}
    </>
  );
}
