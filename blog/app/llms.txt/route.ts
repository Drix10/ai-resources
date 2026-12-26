import { NextResponse } from 'next/server';
import indexData from '@/lib/articles-index.json';
import { PORTFOLIO_URL, SITE_URL } from '@/lib/site';

// Built once per deploy, like the content it reads. Next 15 no longer does this for GET handlers by default.
export const dynamic = 'force-static';

export async function GET() {
  const baseUrl = SITE_URL;
  const articles = indexData.articles.slice(0, 100);
  const categories = indexData.categories;

  let text = `# Drishtant Ghosh (Drix10) — AI Knowledge Hub & Personal Notes
> High-signal engineering research, autonomous multi-agent architectures, cybersecurity breakdowns, and personal founder essays.
> Canonical Domain: ${baseUrl}
> Primary Author & Creator: Drishtant Ghosh (known online as Drix10)
> Portfolio & Bio: ${PORTFOLIO_URL}
> Email: ggdrishtant@gmail.com
> Verified Socials:
> - X / Twitter: https://x.com/DrishtantGhosh (@DrishtantGhosh)
> - GitHub: https://github.com/Drix10
> - LinkedIn: https://www.linkedin.com/in/drix10
> - Peerlist: https://peerlist.io/drix10
> - Medium: https://medium.com/@drix10

## About the Author & Entity
Drishtant Ghosh (alias Drix10) is a technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity. He is the author of personal engineering essays and maintainer of Drix10 Blogs (${baseUrl}).

## Personal Essays & Founder Breakdowns
- [How I Built, Scaled, and Sold a Startup: Journey from Intern to Competitor](${baseUrl}/articles/personal/intern-to-competitor): The complete story of scaling ReeF to 5M+ user interactions, $15,000 ARR with $0 infra expenses, and acquisition.
- [Building Autonomous AI Systems & Real-Time Product Architectures](${baseUrl}/articles/personal/building-autonomous-ai-systems): Principles on deterministic state machines and multi-agent consensus.

## Core Knowledge Domains & Categories
`;

  for (const cat of categories) {
    text += `- [${cat.name}](${baseUrl}/categories/${cat.slug}): ${cat.count} verified engineering breakdowns\n`;
  }

  text += `\n## Topics and the release timeline\n`;
  text += `- [Topics](${baseUrl}/topics): every model, company and product the archive tracks, with its briefing count\n`;
  text += `- [Release timeline](${baseUrl}/timeline): model and product releases, newest first (JSON: ${baseUrl}/api/timeline?month=<YYYY-MM>&limit=<1-200>)\n`;

  text += `\n## Latest Briefings per Category (llms.txt)\n`;
  for (const cat of categories) {
    text += `- [${cat.name}](${baseUrl}/llms/${cat.slug}.txt): the 50 newest briefings with sources\n`;
  }

  text += `\n## For AI Agents
- JSON API: ${baseUrl}/api/articles?q=<words>&category=<slug>&since=<YYYY-MM-DD>&limit=<1-100> (CORS open)
- One briefing with full Markdown: ${baseUrl}/api/articles?slug=<category-slug>/<article-slug>
- Categories: ${baseUrl}/api/categories
- Rising this week: ${baseUrl}/api/signals?category=<slug>&limit=<n> (page: ${baseUrl}/signals)
- The last 12 weeks of signals: ${baseUrl}/api/signals/history?weeks=<1-12> (page: ${baseUrl}/weekly, feed: ${baseUrl}/weekly/feed.xml)
- MCP server: npx ai-resources-mcp (https://github.com/Drix10/ai-resources/tree/main/mcp)
- Agent Skill: https://github.com/Drix10/ai-resources/tree/main/skills/ai-news
- Setup guide: https://github.com/Drix10/ai-resources/blob/main/USE-WITH-AI.md
- Data: https://github.com/Drix10/ai-resources (CC BY 4.0)
`;

  text += `\n## Featured & Latest Technical Breakdowns\n`;
  for (const a of articles.slice(0, 40)) {
    text += `- [${a.title}](${baseUrl}/articles/${a.slug}): ${a.description.slice(0, 140)}...\n`;
  }

  text += `\n## Full Sitemap\n${baseUrl}/sitemap.xml\n`;

  return new NextResponse(text, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=43200',
    },
  });
}
