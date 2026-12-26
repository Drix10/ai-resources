import fs from 'fs';
import path from 'path';
import { buildSections, cleanTitle, renderMarkdown, type DigestSection } from './render';
import indexData from './articles-index.json';
import { buildSlugIndex, resolveSlug } from './slug';

export interface ArticleSummary {
  slug: string;
  legacySlug?: string;
  category: string;
  categorySlug: string;
  filename: string;
  filePath: string;
  title: string;
  description: string;
  items?: string[];
  itemCount?: number;
  searchKeywords: string;
  date: string;
  isoTimestamp?: string;
  sortOrder?: number;
  readingTimeMinutes: number;
  wordCount: number;
  canonicalUrl: string;
  isPersonal?: boolean;
}

export interface Article extends ArticleSummary {
  content: string;
  htmlContent: string;
  // Present when the file is a multi-item digest; empty for single essays.
  sections: DigestSection[];
}

const articlesList: ArticleSummary[] = indexData.articles as ArticleSummary[];
const categoriesList = indexData.categories as { name: string; slug: string; count: number }[];
const slugMap = buildSlugIndex(articlesList);

function resolveContentRootDir(): string {
  const cwd = process.cwd();
  if (fs.existsSync(path.join(cwd, 'content'))) return path.join(cwd, 'content');
  if (fs.existsSync(path.join(cwd, 'blog/content'))) return path.join(cwd, 'blog/content');
  return path.join(cwd, 'content');
}

export function getAllArticles(): ArticleSummary[] {
  return articlesList;
}

export function getArticleSummaries(): ArticleSummary[] {
  return articlesList;
}

export { cleanTitle };
export type { DigestSection };

export function getAllCategories() {
  return categoriesList;
}

// "2026-10-05" -> "Oct 5, 2026" (UTC so server and client agree).
export function formatDate(iso: string): string {
  const d = new Date(`${String(iso).slice(0, 10)}T00:00:00Z`);
  if (isNaN(d.getTime())) return String(iso || '');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

// Resolves any known address of a digest (current slug, bare slug, counter slug) to its index entry.
export function findSummary(slugPath: string[]): ArticleSummary | null {
  return resolveSlug(slugMap, slugPath);
}

// The raw Markdown file behind a digest (falls back to its title and description).
export function getArticleSource(summary: ArticleSummary): string {
  const contentDir = resolveContentRootDir();
  try {
    return fs.readFileSync(path.join(contentDir, summary.category, summary.filename), 'utf8');
  } catch (err) {
    try {
      // Ignored by the bundler: it cannot tell which files this reads, so it would ship the whole project.
      return fs.readFileSync(path.join(/* turbopackIgnore: true */ process.cwd(), summary.filePath), 'utf8');
    } catch (e) {
      return '# ' + summary.title + '\n\n' + summary.description;
    }
  }
}

// The static GitHub promo footer is replaced on the web by the author card.
export const stripFooter = (content: string) =>
  content.replace(/(?:\r?\n)+\s*---\s*###\s*(?:🌐\s*)?(?:Read on the AI Knowledge Hub|Read More & Connect|⭐️\s*Support)[\s\S]*$/i, '').trim();

export function getArticleBySlug(slugPath: string[]): Article | null {
  const summary = findSummary(slugPath);
  if (!summary) return null;

  const content = getArticleSource(summary);
  const cleanContentForWeb = stripFooter(content);

  const sections = summary.isPersonal || summary.category.toLowerCase() === 'personal' ? [] : buildSections(cleanContentForWeb);

  return {
    ...summary,
    content,
    htmlContent: renderMarkdown(cleanContentForWeb),
    sections,
  };
}
