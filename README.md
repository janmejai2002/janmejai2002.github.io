# janmejai.in

Janmejai Singh Minhas's own site: who they are, plain answers to questions about AI, business
news, and an open library. It writes, checks and repairs itself on a schedule: see
[how it runs](https://janmejai.in/how-it-runs/).
Built with Astro 5. Content is controlled from Notion.

## Develop

```
cd site
npm install
npm run dev      # http://localhost:4321
npm run build    # → site/dist
```

## Structure

- `site/src/content/blog/` — articles (Markdown, schema-validated)
- `site/src/data/news.json` — interview news archive, synced from Notion
- `site/src/pages/news/` — card archive with filter/sort/search
- `docs/DESIGN-SYSTEM.md` — the one look every page follows
- `docs/BRAND-VOICE.md` — what the site is and how it sounds

## Sync the news archive

```
node scripts/sync-news.mjs
```

To add checked items without the Google Sheet (the sync keeps them):

```
node scripts/add-news.mjs items.json          # says what is wrong, changes nothing
node scripts/add-news.mjs items.json --write
```

Requires the Notion DB to be shared with the integration holding `NOTION_TOKEN`.

## Notion control plane

- **AI Blog OS Pipeline** — radar ideas with a 100-word pitch; you set Interest Rating + Remarks
- **Article Production** — approved ideas promoted here and drafted

Two scheduled tasks drive it: `daily-ai-seo-radar` (7:10am) and `ai-article-writer` (every 4h).
