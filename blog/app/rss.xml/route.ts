import { getAllArticles } from '@/lib/markdown';
import { archiveFeed } from '@/lib/archive-feed';

export function GET() {
  return archiveFeed(getAllArticles());
}
