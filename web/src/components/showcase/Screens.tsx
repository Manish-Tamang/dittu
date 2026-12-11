import Image from 'next/image';
import { WindowDots } from '@/components/ui/WindowDots';
import type { Clone } from '@/lib/showcase';

export function Screens({ clone }: { clone: Clone }) {
  const { full, mobile } = clone.images;
  return (
    <section className="container-x border-x border-t border-line bg-wash px-5 py-12 sm:px-6">
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_300px]">
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/[0.06]">
          <div className="flex items-center gap-3 border-b border-neutral-100 px-4 py-3">
            <WindowDots />
            <span className="truncate rounded-md bg-neutral-100 px-3 py-1 text-xs text-neutral-500">{clone.url}</span>
          </div>
          <div className="max-h-[720px] overflow-y-auto">
            {full && (
              <Image
                src={full}
                alt={`${clone.host} at 1440px, top of the page`}
                width={720}
                height={2100}
                sizes="(min-width: 1024px) 900px, 100vw"
                priority
                className="w-full"
              />
            )}
          </div>
        </div>
        {mobile && (
          <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-[36px] bg-white p-2 shadow-sm ring-1 ring-black/[0.08]">
            <Image
              src={mobile}
              alt={`${clone.host} at 390px`}
              width={390}
              height={844}
              sizes="300px"
              className="w-full rounded-[28px]"
            />
          </div>
        )}
      </div>
      <p className="mt-4 text-center text-xs text-neutral-400">
        Reference screenshots taken by dittu before cloning. Scroll the desktop frame.
      </p>
    </section>
  );
}
