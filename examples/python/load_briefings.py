# %% [markdown]
# # Load the AI Resources archive into pandas
# Data by [Drishtant Ghosh / Drix10](https://github.com/Drix10/ai-resources),
# licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
#
# Install the packages in `examples/python/requirements.txt` and run this
# example from anywhere inside a clone of the repository. Each row represents
# one news item. A digest usually contains several items.

# %%
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pandas as pd
import requests

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

COLUMNS = ["category", "digest", "headline", "summary", "key_points", "source_links"]
API = "https://blogs.drix10.com/api/articles"

# %% [markdown]
# ## Read the local Markdown
# Early digests use bullet dots and often contain only pictures. Leave missing
# links empty and skip the author's closing section.

# %%
INLINE_MARKER = (
    r"(?:🔗[ \t]*)?(?:resources|sources|source links):(?=[ \t]*(?:[-*•]|\[|https?://|$))"
    r"|key points:"
)


def split_inline_markers(markdown):
    # Newer digests run "Key Points:", "🔗 Resources:" and bullets together on one
    # line. Put each marker and bullet on its own line so they parse as sections.
    lines = []
    for line in markdown.splitlines():
        if not line.startswith("#"):
            line = re.sub(rf"(?i)[ \t]*(?<!\S)({INLINE_MARKER})(?!\*)[ \t]*", r"\n\1\n", line)
            line = re.sub(r"(?<=\S)[ \t]+- (?=\*\*)", "\n- ", line)
        lines.append(line)
    return "\n".join(lines)


def parse_section(body):
    summary, points, links = [], [], []
    section = "summary"
    for raw in body.splitlines():
        line = raw.strip()
        if not line or line == "---":
            continue
        label = line.strip("# *:🔗").casefold()
        if label == "key points":
            section = "points"
        elif label in {"resources", "sources", "source links"}:
            section = "links"
        elif re.fullmatch(r"(?:[^\w\s]+\s*)?implementation", label):
            section = "other"
        elif section == "summary":
            summary.append(line)
        elif section == "points" and line.startswith(("- ", "• ", "* ")):
            points.append(line[2:])
        if section == "links":
            if line.startswith("!"):
                continue
            links.extend(re.findall(r"(?<!!)\[[^\]]*\]\((https?://[^\s)]+)\)", line))

            # Some older entries give the source as a plain URL after a bullet.
            links.extend(re.findall(r"(?:^|\s)(https?://[^\s<>]+)", line))
    return " ".join(summary), points, list(dict.fromkeys(links))


def parse_digest(markdown, category, digest):
    # Some digests write "### 🔗 Resources:" or "### Key Points:" as headings;
    # those belong to the item above, so they must not start a new row. The same
    # goes for a heading that is only "### 🚀 Implementation".
    sections = re.split(
        r"(?im)^###[ \t]+(?!(?:🔗\s*)?(?:resources|sources|source links|key points)\b"
        r"|(?:[^\w\s]+[ \t]*)?implementation[ \t:]*$)([^\n]+)\n",
        split_inline_markers(markdown) + "\n",
    )
    for headline, body in zip(sections[1::2], sections[2::2]):
        if headline.strip(" ⭐️🌐").casefold() in {
            "support", "read more & connect", "read on the ai knowledge hub & connect"
        }:
            continue

        # A "###" container may hold numbered "#### Article N: title" items. Each
        # article is its own row; an empty container is not a row.
        intro, *articles = re.split(r"(?im)^####[ \t]+Article[ \t]+\d+:[ \t]*([^\n]+)\n", body)
        items = [
            (title, text) for title, text in zip(articles[::2], articles[1::2])
            if any(line.strip() not in {"", "---"} for line in text.splitlines())
        ]
        if not items or intro.strip() not in {"", "---"}:
            items.insert(0, (headline, intro))

        for title, text in items:
            summary, points, links = parse_section(text)
            yield category, digest, title.strip(), summary, points, links


def read_digest(path):
    return path.read_text(encoding="utf-8-sig")


def archive_rows(root):
    paths = sorted(
        path for path in root.glob("*/resources-*.md")
        if path.stem.removeprefix("resources-").isdecimal()
    )
    # Overlap reads of thousands of small files, keeping the rows in path order.
    with ThreadPoolExecutor(max_workers=12) as readers:
        for path, markdown in zip(paths, readers.map(read_digest, paths)):
            number = int(path.stem.removeprefix("resources-"))
            yield from parse_digest(markdown, path.parent.name, number)


# %%
root = next(path for path in (Path.cwd(), *Path.cwd().parents) if (path / "USE-WITH-AI.md").is_file())
archive = pd.DataFrame.from_records(archive_rows(root), columns=COLUMNS)
print(f"{len(archive):,} briefings in {archive['category'].nunique()} categories")
print(archive[["category", "digest", "headline"]].head().to_string(index=False))

# %% [markdown]
# ## Read the newest articles from the API
# The listing describes whole digests. Fetch their Markdown to keep summaries,
# points and source links attached to the right headline.

# %%
def latest_briefings(limit=3):
    rows = []
    with requests.Session() as session:
        response = session.get(API, params={"limit": limit}, timeout=5)
        response.raise_for_status()
        for item in response.json()["items"]:
            response = session.get(API, params={"slug": item["slug"]}, timeout=5)
            response.raise_for_status()
            details = response.json()["items"]
            if not details:
                continue
            article = details[0]
            suffix = item["slug"].rsplit("-", 1)[-1]
            number = int(suffix) if suffix.isdecimal() else None
            rows.extend(parse_digest(article["content"], item["category"], number))
    return pd.DataFrame.from_records(rows, columns=COLUMNS)


try:
    latest = latest_briefings()
except (requests.RequestException, ValueError, KeyError, TypeError, IndexError) as error:
    print(f"Live API unavailable: {error}")
else:
    print(latest[["category", "digest", "headline"]].head().to_string(index=False))

# %% [markdown]
# ## Hugging Face dataset: coming soon

# %% [markdown]
# ## Which categories have the most briefings with source links?
# Count rows with at least one link. A briefing that cites several sources
# still contributes one to its category.

# %%
linked = archive.loc[archive["source_links"].str.len() > 0]
print(linked["category"].value_counts().head(10).to_string())
