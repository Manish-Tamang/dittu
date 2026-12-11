import { getDoc, getDocs } from '@/lib/docs';
import { docMarkdown, textResponse } from '@/lib/llms';

export const revalidate = 600;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return (await getDocs()).map((doc) => ({ slug: doc.id }));
}

export async function GET(_request: Request, { params }: RouteContext<'/docs-md/[slug]'>): Promise<Response> {
  const doc = await getDoc((await params).slug);
  return doc ? textResponse(docMarkdown(doc), 'markdown') : new Response('Not found', { status: 404 });
}
