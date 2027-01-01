# Get new briefings by email, from the RSS feeds

The blog publishes RSS for everything it writes, so an inbox can follow it without a feed reader. There are two ways to do that: a hosted service that does the work for you, or a small scheduled script you own.

Both work with the same feeds:

| What you want | Feed |
| --- | --- |
| Everything | `https://blogs.drix10.com/rss.xml` |
| One category | `https://blogs.drix10.com/categories/<slug>/feed.xml`, e.g. `ai-developer-tools` |
| One topic | `https://blogs.drix10.com/topics/<slug>/feed.xml`, e.g. `openai` |
| One summary a week | `https://blogs.drix10.com/weekly/feed.xml` |

Category slugs are listed at <https://blogs.drix10.com/api/categories>, topic slugs at <https://blogs.drix10.com/api/topics>.

The main feed carries every new digest, often 40 or more in a day (150 entries when this was written), so it is a lot for an inbox. Following one or two categories, or the weekly summary, is usually the better daily email.

## Option 1: a hosted RSS-to-email service

Three services with a free tier, checked on 25 December 2026. Pick one; all of them work the same way: give them a feed URL, confirm your address, and they mail you new posts.

### Feedrabbit

Free "Basic" plan: 10 subscriptions, 20 emails a day, fetching every 3 hours, one delivery address, no ads. Premium is USD 25 a year and raises that to 100 subscriptions, 200 emails a day, hourly fetching, several addresses and subscription filtering.

1. Open <https://feedrabbit.com/> and paste the feed URL into the box on the front page.
2. Confirm the address they send you, then choose how often you want mail (each post, or a digest) on the subscription's settings page.
3. To stop: every email carries an unsubscribe link, and the subscription can be deleted from your account page.

### follow.it

Free plan: up to 100 feeds, keyword, author and tag filters, and every output channel including single email. Paid plans start at USD 5 a month and remove the ads.

1. Open <https://follow.it/>, paste the feed URL, and set the delivery address.
2. Choose "Single Email" (one mail per new post) or a newspaper-style digest.
3. To stop: the "Manage my subscriptions" link at the bottom of every email, or unsubscribe on the site.

### Blogtrottr

Free plan with ads and the basic options; keyword filters, digests, item thumbnails and an ad-free inbox are paid, from EUR 1.33 a month (EUR 15.99 a year).

1. Open <https://blogtrottr.com/> and enter the feed URL and your address.
2. Pick how often it should deliver.
3. To stop: the unsubscribe link in each email, or remove the feed on the site.

All three see which feeds you follow and hold your address. If that matters, use the script below.

## Option 2: a scheduled script you own

This runs in your own GitHub repository on a schedule, keeps track of what it has already sent, and mails only the new briefings through your own mail account. In a private repository, only GitHub and your mail provider see the list of feeds; in a public one, anyone can read it.

### 1. Make the repository

Create a repository (private is fine) and add two files: `rss_to_email.py` below, and the workflow `.github/workflows/rss-to-email.yml`.

### 2. `rss_to_email.py`

```python
"""Email the new entries of a few RSS feeds. Run it on a schedule (see the guide)."""

import json
import os
import pathlib
import smtplib
import ssl
from email.message import EmailMessage

import feedparser

# The feeds to follow. Every one the blog publishes works here: the whole site,
# a category, a topic, or the weekly summary.
FEEDS = {
    "Everything": "https://blogs.drix10.com/rss.xml",
    "AI developer tools": "https://blogs.drix10.com/categories/ai-developer-tools/feed.xml",
    "Weekly summary": "https://blogs.drix10.com/weekly/feed.xml",
}

STATE = pathlib.Path("seen.json")


def entry_key(entry):
    return entry.get("id") or entry.get("link")


def collect():
    """Return (new items, updated state). A feed's first read only fills its state, so it emails nothing."""
    state = json.loads(STATE.read_text()) if STATE.exists() else {}
    fresh = {}
    for name, url in FEEDS.items():
        entries = feedparser.parse(url).entries
        if not entries:  # unreachable or broken: keep what we know, or everything would look new next time
            print(f"skipped {name}: no entries at {url}")
            continue
        for entry in entries:
            if name in state and entry_key(entry) not in state[name]:
                fresh.setdefault(entry_key(entry), (name, entry))  # once, even when two feeds carry it
        state[name] = [entry_key(entry) for entry in entries]
    return list(fresh.values()), state


def save(state):
    STATE.write_text(json.dumps(state, indent=2) + "\n")


def render(items):
    lines = []
    for name, entry in items:
        lines.append(f"[{name}] {entry.get('title', 'untitled')}")
        lines.append(entry.get("link", ""))
        summary = (entry.get("summary") or "").strip()
        if summary:
            lines.append(summary[:300])
        lines.append("")
    return "\n".join(lines).strip()


def send(body):
    message = EmailMessage()
    message["Subject"] = os.environ.get("MAIL_SUBJECT", "New briefings")
    message["From"] = os.environ["MAIL_FROM"]
    message["To"] = os.environ["MAIL_TO"]
    message.set_content(body)
    host = os.environ.get("SMTP_HOST", "smtp.gmail.com")
    port = int(os.environ.get("SMTP_PORT", "587"))
    with smtplib.SMTP(host, port) as smtp:
        smtp.starttls(context=ssl.create_default_context())
        smtp.login(os.environ["MAIL_FROM"], os.environ["SMTP_PASSWORD"])
        smtp.send_message(message)


def main():
    items, state = collect()
    if not items:
        save(state)
        print("nothing new")
        return
    body = render(items)
    if os.environ.get("DRY_RUN"):
        print(body)
        return
    send(body)
    save(state)  # only after the mail went out, so a failed send is retried
    print(f"sent {len(items)} items")


if __name__ == "__main__":
    main()
```

The first run writes `seen.json` and sends nothing, so a fresh install never mails the whole archive. The same goes for a feed you add later.

### 3. `.github/workflows/rss-to-email.yml`

```yaml
name: RSS to email

on:
  schedule:
    - cron: "30 2 * * *"   # 08:00 IST
  workflow_dispatch:

permissions:
  contents: write

# One run at a time, each starting from the latest seen.json: two at once would send the same mail twice.
concurrency: rss-to-email

jobs:
  mail:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ github.ref_name }}
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install feedparser
      - run: python rss_to_email.py
        env:
          MAIL_FROM: ${{ secrets.MAIL_FROM }}
          MAIL_TO: ${{ secrets.MAIL_TO }}
          SMTP_PASSWORD: ${{ secrets.SMTP_PASSWORD }}
      - name: Remember what was sent
        run: |
          if [ -n "$(git status --porcelain seen.json)" ]; then
            git config user.name "rss-to-email"
            git config user.email "actions@users.noreply.github.com"
            git add seen.json
            git commit -m "seen: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
            git push
          fi
```

### 4. Secrets

Add three repository secrets (Settings, Secrets and variables, Actions):

- `MAIL_FROM`: the address that sends the mail.
- `MAIL_TO`: where it should arrive (can be the same address).
- `SMTP_PASSWORD`: an app password for that mailbox, not the account password. Gmail needs two-step verification turned on before it will issue one.

To use another provider, also set `SMTP_HOST` and `SMTP_PORT` in the workflow's `env` (for example `smtp.fastmail.com` on port 587).

### 5. Try it before you trust it

Run the script by hand with `DRY_RUN=1` set. It prints the email it would send instead of sending it, and leaves `seen.json` alone so the real run still sends it. The very first run has nothing to compare with, so it only fills `seen.json`; to see a sample, delete one line from that file (and the comma before it, if it was the last) and run again:

```
pip install feedparser
DRY_RUN=1 python rss_to_email.py
```

### Cost

A run takes a few seconds. GitHub Actions is free for public repositories, and on a private repository a daily run of a few seconds fits well inside the minutes the free plan includes.

## Which one to pick

- Want it working in two minutes, no code: Feedrabbit.
- Many feeds, and filtering by keyword: follow.it.
- Do not want a third party holding your address or feed list: the script.

The hosted services change their free tiers from time to time; the figures above are what their pricing pages said on 25 December 2026.
