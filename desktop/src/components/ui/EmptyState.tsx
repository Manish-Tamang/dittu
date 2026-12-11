import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

interface EmptyStateProps {
  icon: IconName;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl bg-wash px-6 py-16 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-white text-ink shadow-sm ring-1 ring-line">
        <Icon name={icon} className="size-5" />
      </span>
      <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
