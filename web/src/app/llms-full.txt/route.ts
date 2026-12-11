import { llmsFullTxt, textResponse } from '@/lib/llms';

export const revalidate = 600;

export async function GET(): Promise<Response> {
  return textResponse(await llmsFullTxt());
}
