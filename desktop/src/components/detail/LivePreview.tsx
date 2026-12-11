import { useEffect, useRef, useState } from 'react';
import { Segmented } from '@/components/ui/Segmented';
import type { PageRef } from '@/lib/types';

const DEVICES = [
  { value: 1440, label: 'Desktop' },
  { value: 1024, label: 'Tablet' },
  { value: 390, label: 'Mobile' },
] as const;

const FRAME_HEIGHT = 900;

type DeviceWidth = (typeof DEVICES)[number]['value'];

function useContainerWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

export function LivePreview({ origin, pages }: { origin: string; pages: readonly PageRef[] }) {
  const [device, setDevice] = useState<DeviceWidth>(1440);
  const [route, setRoute] = useState(pages[0]?.route ?? '/');
  const { ref, width } = useContainerWidth();
  const scale = width > 0 ? Math.min(1, width / device) : 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {pages.length > 1 && (
            <select
              aria-label="Page"
              value={route}
              onChange={(event) => setRoute(event.target.value)}
              className="h-8 rounded-lg bg-white px-2.5 text-[0.8125rem] text-ink outline-none ring-1 ring-line"
            >
              {pages.map((page) => (
                <option key={page.route} value={page.route}>
                  {page.route}
                </option>
              ))}
            </select>
          )}
          <span className="truncate font-mono text-xs text-muted">{`${origin}${route}`}</span>
        </div>
        <Segmented label="Device" options={DEVICES} value={device} onChange={setDevice} />
      </div>
      <div ref={ref} className="checker overflow-hidden rounded-xl ring-1 ring-line">
        <div className="mx-auto" style={{ width: device * scale, height: FRAME_HEIGHT * scale }}>
          <iframe
            title="Clone preview"
            src={`${origin}${route}`}
            className="origin-top-left border-0 bg-white"
            style={{ width: device, height: FRAME_HEIGHT, transform: `scale(${scale})` }}
          />
        </div>
      </div>
    </div>
  );
}
