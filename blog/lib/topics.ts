import fs from 'node:fs';
import path from 'node:path';

export interface TopicItem {
  date: string; // YYYY-MM-DD, or '' if the briefing is undated
  title: string;
  category: string; // the category's name, e.g. "AI Developer Tools"
  briefing: string; // the digest link on GitHub; lib/signals.ts briefingHref() turns it into this blog's URL
}

export interface Topic {
  slug: string;
  name: string;
  about: string;
  count: number; // every briefing that mentions it; items holds the newest 100
  newest: string;
  items: TopicItem[];
}

export interface TopicsFile {
  topics: Topic[];
  timeline: TopicItem[]; // model and product releases, newest first
}

const isText = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
const isItem = (x: unknown): x is TopicItem => {
  const i = x as TopicItem;
  return !!i && typeof i.date === 'string' && isText(i.title) && isText(i.category) && isText(i.briefing);
};
const isTopic = (x: unknown): x is Topic => {
  const t = x as Topic;
  return !!t && /^[a-z0-9-]+$/.test(String(t.slug)) && isText(t.name) && isText(t.about) && Number.isFinite(t.count) && typeof t.newest === 'string' && Array.isArray(t.items);
};

// A malformed topic or item is dropped rather than taking a page down; null when there is no usable data.
export function parseTopics(raw: unknown): TopicsFile | null {
  const file = raw as TopicsFile;
  if (!file || !Array.isArray(file.topics) || !Array.isArray(file.timeline)) return null;
  return {
    topics: file.topics.filter(isTopic).map((t) => ({ ...t, items: t.items.filter(isItem) })),
    timeline: file.timeline.filter(isItem),
  };
}

// The topics and the release timeline. Written with every daily build by the pipeline (src/services/kbTopics.js);
// a missing or corrupt file reads as "no data yet".
export function getTopics(): TopicsFile | null {
  try {
    return parseTopics(JSON.parse(fs.readFileSync(path.join(process.cwd(), 'lib', 'topics.json'), 'utf8')));
  } catch {
    return null;
  }
}

export interface TopicReference {
  slug: string;
  name: string;
}

// Index each exact GitHub briefing URL once so article pages can find their topics cheaply.
const topicsByBriefing = new Map<string, TopicReference[]>();
for (const topic of getTopics()?.topics ?? []) {
  for (const item of topic.items) {
    const matches = topicsByBriefing.get(item.briefing);
    if (matches) {
      if (!matches.some((match) => match.slug === topic.slug)) matches.push({ slug: topic.slug, name: topic.name });
    } else {
      topicsByBriefing.set(item.briefing, [{ slug: topic.slug, name: topic.name }]);
    }
  }
}

export function topicsFor(briefing: string): TopicReference[] {
  return topicsByBriefing.get(briefing) ?? [];
}

// The count sentence the Markdown topic pages use: "All 23 briefings", "The 100 newest of 2,421 briefings", "The one briefing".
export function topicSummary(shown: number, count: number): string {
  const which = shown >= count ? (count === 1 ? 'The one briefing' : `All ${count.toLocaleString('en-US')} briefings`) : `The ${shown.toLocaleString('en-US')} newest of ${count.toLocaleString('en-US')} briefings`;
  return `${which} that ${count === 1 ? 'mentions' : 'mention'} it, from every category, newest first.`;
}
