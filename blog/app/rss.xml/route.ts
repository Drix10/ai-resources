import { getAllArticles } from '@/lib/markdown';
import { archiveFeed } from '@/lib/archive-feed';

// Built once per deploy, like the content it reads. Next 15 no longer does this for GET handlers by default.
export const dynamic = 'force-static';

export function GET() {
  return archiveFeed(getAllArticles());
}
