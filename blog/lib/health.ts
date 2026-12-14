export function archiveHealth(articles: readonly { date: string }[], signalsAsOf: string | null) {
  let newestBriefing: string | null = null;
  for (const { date } of articles) {
    const day = date.slice(0, 10);
    if (day && (newestBriefing === null || day > newestBriefing)) newestBriefing = day;
  }
  return { ok: true, newestBriefing, briefings: articles.length, signalsAsOf };
}
