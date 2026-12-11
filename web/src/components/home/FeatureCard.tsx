import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type Mesh = 'mesh-pink' | 'mesh-sky' | 'mesh-mint' | 'mesh-lime';

interface FeatureCardProps {
  mesh: Mesh;
  title: string;
  description: ReactNode;
  className?: string;
  children: ReactNode;
}

export function FeatureCard({ mesh, title, description, className, children }: FeatureCardProps) {
  return (
    <div>
      <div className={cn('relative aspect-[6/5] overflow-hidden rounded-2xl', mesh, className)}>{children}</div>
      <p className="mt-5 px-4 text-[0.9375rem]/6 text-muted">
        <span className="font-medium text-ink">{title}</span> {description}
      </p>
    </div>
  );
}

export function GlassPanel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'absolute inset-x-6 bottom-6 rounded-xl bg-white/75 p-4 font-mono text-xs text-ink/80 shadow-sm ring-1 ring-white backdrop-blur',
        className,
      )}
    >
      {children}
    </div>
  );
}
