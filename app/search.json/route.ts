// /search.json: the nav search's index, written out as a static file at build time
import { searchIndex } from '@/lib/search';

export const dynamic = 'force-static';

export function GET() {
  return Response.json(searchIndex());
}
