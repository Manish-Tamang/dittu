import type { JsonLdObject } from '@/lib/seo';

export function JsonLd({ data }: { data: readonly JsonLdObject[] }) {
  return data.map((item, i) => (
    <script
      key={i}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(item).replaceAll('<', '\\u003c') }}
    />
  ));
}
