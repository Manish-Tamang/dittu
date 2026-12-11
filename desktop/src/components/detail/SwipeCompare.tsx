import { type PointerEvent, useRef, useState } from 'react';

interface SwipeCompareProps {
  before: string;
  after: string;
  width: number;
}

const START = 50;

export function SwipeCompare({ before, after, width }: SwipeCompareProps) {
  const [position, setPosition] = useState(START);
  const area = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const moveTo = (clientX: number) => {
    const rect = area.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    moveTo(event.clientX);
  };

  return (
    <div className="space-y-3">
      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label="Swipe between original and clone"
        className="w-full accent-sky-500"
      />
      <div
        ref={area}
        onPointerDown={onPointerDown}
        onPointerMove={(event) => dragging.current && moveTo(event.clientX)}
        onPointerUp={() => (dragging.current = false)}
        className="relative mx-auto cursor-ew-resize touch-none overflow-hidden rounded-xl ring-1 ring-line"
        style={{ maxWidth: width }}
      >
        <img src={before} alt="Original" draggable={false} className="block w-full" />
        <img
          src={after}
          alt="Clone"
          draggable={false}
          className="absolute inset-0 block w-full"
          style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        />
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-brand shadow-[0_0_0_1px_white]" style={{ left: `${position}%` }} />
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-ink/80 px-2 py-0.5 text-xs text-white">Original</span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-brand px-2 py-0.5 text-xs text-white">Clone</span>
      </div>
    </div>
  );
}
