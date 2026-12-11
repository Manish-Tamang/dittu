interface SideBySideProps {
  before: string;
  after: string;
}

function Column({ src, label }: { src: string; label: string }) {
  return (
    <figure className="min-w-0">
      <figcaption className="mb-2 text-xs font-medium text-muted">{label}</figcaption>
      <img src={src} alt={label} className="block w-full rounded-xl ring-1 ring-line" />
    </figure>
  );
}

export function SideBySide({ before, after }: SideBySideProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Column src={before} label="Original" />
      <Column src={after} label="Clone" />
    </div>
  );
}
