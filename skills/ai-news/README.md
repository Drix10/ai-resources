# Using the ai-news Skill in chat apps

The Skill in [SKILL.md](SKILL.md) works natively in Claude Code and other agents that read Skill folders. ChatGPT and Gemini cannot load it as a folder, but they can follow the same instructions, and a chat app that can make real requests can use the public JSON API (`https://blogs.drix10.com`, no key needed).

All tests were run on 16 December 2026 on free accounts, with the same two questions:

1. "What did Anthropic announce this week? Cite the sources."
2. "What's trending in AI this week?"

**Short version:** only Grok, given the minimal prompt below, fetched the JSON API and answered from the briefings. Free ChatGPT and free Gemini did not fetch it.

## ChatGPT (free)

### Plugin with the Skill (made with Plugin Creator)

1. In ChatGPT, open the Plugin Creator.
2. Paste the body of `SKILL.md` into the conversation and ask it to build a plugin with one skill from it. Remove the "MCP server installed" branch from "Pick the access path" first, since it does not apply in Chat.
3. Check the plugin under Settings, Plugins, and make sure the skill is switched on.
4. Start a new chat and ask your question.

**Tested:** 16 December 2026, ChatGPT Free. With the plugin installed and its skill enabled, ChatGPT referred to the AI Resources briefing API in both answers but said it could not retrieve the live briefings or the trending signals. The Anthropic answer cited Anthropic's own pages and news sites, and the trending answer was a general summary with no `rising` names or counts. ChatGPT labelled it "a qualitative synthesis". Both answers still ended with the "Data: github.com/Drix10/ai-resources" line.

### Custom GPT with the OpenAPI Action

[openapi.yaml](../../openapi.yaml) is meant to be imported as an Action in a custom GPT.

**Tested:** not tested. A custom GPT builder was not available in my free ChatGPT account.

## Gemini (Gem)

1. Open Gems and choose New Gem.
2. Paste the body of `SKILL.md` without the MCP branch.
3. Ask your question.

Gems cannot import an OpenAPI file.

**Tested:** 16 December 2026, Gemini free, Fast model. The Gem said it could not run live JSON API calls. It read the site's HTML category pages instead and reported dated items with links, but only up to 14 December, and said the 15 and 16 December briefings were not indexed yet. For the trending question it gave a topic list with no `rising` counts. It said what it could not fetch and did not fill gaps from memory.

**Plain Gemini chat, no Gem:** the answers did not use the briefings. They came from Anthropic's pages and other news sites.

## Any other chat app with web access

Paste this prompt, then ask your question:

> You can read the web. For questions about recent AI news, fetch live data from this free JSON API before answering (no key needed):
> - Latest: https://blogs.drix10.com/api/articles?limit=10
> - Search: https://blogs.drix10.com/api/articles?q=<1-3 words>&limit=10
> - Trending this week: https://blogs.drix10.com/api/signals
>
> Each item has title, url, date, description, headlines and sources. If you can't fetch JSON, use https://blogs.drix10.com/llms.txt instead. Only report what the data says, with dates; link the briefing url for every claim; say when the data doesn't cover something; end with "Data: github.com/Drix10/ai-resources (CC BY 4.0)".

**Tested:** 16 December 2026, Grok (free, with thinking), with the prompt above. Grok fetched `api/articles` and `api/signals` and cited those URLs. Its trending answer listed Nano Banana, HappyWan, GPT-6.3 Astra, Atlas and NemesIIS with story counts, and the most covered names (Claude, Google, Gemini). These matched the `/api/signals` response I opened in a browser the same day.

## Known limits

- Free ChatGPT and free Gemini did not fetch the JSON API in my tests. Their answers came from other sources, or from the site's HTML pages in Gemini's Gem. For briefing-based answers or weekly `rising` counts, use an app that can fetch URLs directly, the MCP server, or an agent with HTTP access.
- ChatGPT added the "Data: github.com/Drix10/ai-resources" line to answers that did not use the briefings. Check the cited links to see where an answer came from.
- Gemini's answers lagged the API by a day or two, because it read indexed web pages.
- I tested only free accounts and one model each. Paid plans or other models may behave differently.