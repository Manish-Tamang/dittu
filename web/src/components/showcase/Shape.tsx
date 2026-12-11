import type { Clone } from '@/lib/showcase';
import { DetailTitle } from './DetailSection';

const radiusValue = (value: string) => (value === 'full' ? '9999px' : value);

function Radii({ radii }: { radii: Clone['system']['radii'] }) {
  return (
    <div className="px-5 py-20 sm:px-16 lg:border-r lg:border-line">
      <DetailTitle>Radii</DetailTitle>
      {radii.length === 0 ? (
        <p className="mt-6 text-muted">No rounded corners: this site is square.</p>
      ) : (
        <div className="mt-8 grid grid-cols-3 gap-4">
          {radii.map((radius) => (
            <div key={radius.value}>
              <div className="aspect-square border-2 border-ink/80 bg-sky-50" style={{ borderRadius: radiusValue(radius.value) }} />
              <p className="mt-2 font-mono text-xs text-ink">{radius.value}</p>
              <p className="text-xs text-muted">{radius.count} uses</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Shadows({ shadows }: { shadows: Clone['system']['shadows'] }) {
  return (
    <div className="border-t border-line bg-wash px-5 py-20 sm:px-16 lg:border-t-0">
      <DetailTitle>Shadows</DetailTitle>
      {shadows.length === 0 ? (
        <p className="mt-6 text-muted">No box shadows: this site is flat.</p>
      ) : (
        <div className="mt-8 space-y-5">
          {shadows.map((shadow) => (
            <div key={shadow.value} className="rounded-2xl bg-white p-5" style={{ boxShadow: shadow.value }}>
              <p className="break-all font-mono text-xs text-muted">{shadow.value}</p>
              <p className="mt-1 text-xs text-neutral-400">{shadow.count} uses</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function Shape({ clone }: { clone: Clone }) {
  return (
    <section className="container-x grid border-x border-t border-line lg:grid-cols-2">
      <Radii radii={clone.system.radii} />
      <Shadows shadows={clone.system.shadows} />
    </section>
  );
}
