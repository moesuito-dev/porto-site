# Porto: the public site

The site of **Porto**, a free Windows program that runs, on a PC, an open-world game made for the Xbox Series. In Portuguese and English.

Live: https://moesuito-dev.github.io/porto-site/

| Page | Address | What it holds |
|---|---|---|
| Home | `/` | what Porto is, the newest version and its download, what comes next, the PC you need |
| Changelog | `/changelog/` | every version, newest first |
| Native | `/native/` | native rendering: what it is, what we measured, what is still wrong |
| About | `/about/` | how Porto works, its goals, the technical explanation, questions |
| Team | `/contributors/` | the contributor ranking and how to help |

The project itself lives in private repositories; to contribute, join through the [Discord](https://discord.gg/moesuito). The maintainer streams live on [YouTube](https://youtube.com/@moesuito).

## Run

```bash
npm install
npm run dev        # http://localhost:5173/porto-site/
npm run build      # type-checks, then builds dist/
node scripts/pages-server.mjs   # serves dist/ as GitHub Pages does, on port 4173
```

Checks: `npm run test:unit`, `test:head`, `test:bundle` and `test:names` (both after a build), `test:e2e`.

## A new version

The version, the downloads, the changelog and the file sizes **update themselves**: the page reads the public releases of `moesuito-dev/porto-releases` when it opens (`src/release-list.ts`). The newest is chosen by its number: a finished release first, and a beta while there is none. The files must be named `Porto-Setup-*.exe` and `Porto-Portable-*.zip`, and the notes must have a `## Português` and an `## English` half, a first paragraph that sums the version up and points that start with a bold title.

Until GitHub answers, or when it does not, the site shows a snapshot: `src/content/releases/`. The publishing workflow takes a new one before every build (`npm run releases` does it by hand).

What is still by hand is one file, `src/content/site.json`:

- `highlights`: the six points of the newest version on the home page. Without them, the page takes the first points of the notes;
- `next`: what is planned for each coming version. A plan leaves the page by itself once its version is out;
- `native`: the steps of the native work, and the day they were last looked at.

```bash
npm run releases && npm run version:check   # says what is missing there
```

## Change the texts

- **Texts:** `src/content/pt.ts` and `src/content/en.ts`. Both follow `src/content/types.ts`, so the build fails if a text exists in one language and not in the other. Inside a text, `**bold**` and `` `code` `` are rendered.
- **Who reads it:** a PC gamer who knows AMD, NVIDIA, driver, FPS, frame time, VRAM, CPU and GPU, and does not program. Explain every programmer's word on the spot. Short sentences, one idea at a time, a measured figure where there is one. No em dashes in Portuguese.
- **Figures on the Native page:** only measured ones. The bars are in `src/pages/Native.tsx`.
- **Language:** `src/language.ts`. A visitor whose browser is on a Brazilian time zone gets Portuguese, anybody else English; the choice at the top is remembered and wins. GitHub Pages does not know the visitor's country, and we ask nobody else. A host that knows it replaces the function `inBrazil`.
- **Christmas:** lights and snow show from 1 December to 6 January (`src/season.ts`).
- **The picture behind the top of the pages** is our own drawing, after the launcher's background: `node scripts/scene.mjs` writes `public/hero/`.
- **The launcher's window** on the home page: `public/launcher/display-pt.webp` and `display-en.webp`, 1320 x 526.
- **A new page:** add it to `src/routes.ts`, to `meta.pages` in both languages and to `src/App.tsx`. The build writes its folder, because GitHub Pages serves only files.

## Generated files, never edited by hand

`src/content/data.json` (the counts of the tasks and the contributor ranking) and `public/progress.svg` (the progress image the `porto` README shows). Whoever merges a pull request into `porto` runs `pwsh tools/task.ps1 after-merge` there: it writes both and pushes them to `main`. To write only the data, with a checkout of `porto` next to this one and the `gh` CLI signed in:

```bash
PORTO_DIR=../porto npm run sync
```

The site publishes less than the file holds: only the counts of the tasks, and the ranking with the repositories named by what they are for (`publicData` in `vite.config.ts`).

**The ranking** (`scripts/ranking.mjs`) covers the merged pull requests of the project's repositories. Each is worth 1 to 20 points: its size (0 to 6, computed from the diff), its difficulty (0 to 10) and its tests and evidence (0 to 4). Paperwork (difficulty 0 or 1) is worth 1 point per person and week in all, counted by merge date (Monday to Sunday, UTC). Reviews of someone else's pull request are worth 0, 1, 2, 3 or 5 points. Ties go to the earlier first merge; the maintainer account and bots are left out. The difficulty, evidence and review grades are given by AI without seeing the author, and kept outside every repository, in `scores.csv` and `reviews.csv`; the sync reads them from `$RANKING_DIR` (default: `ranking/` next to the `porto` checkout). Without them, or if `gh` fails, the published ranking stays.

After a change, commit and push to `main`; the workflow in `.github/workflows/pages.yml` publishes the site.

## What never goes in

- Nothing that helps anyone obtain the game, and no name of the game, of its publisher, of other ports or of the projects Porto is built on. `npm run test:names` looks for them in what gets published. Their credits and licences are complete in the launcher's folder: say that, and never that Porto was written from scratch.
- No personal data, machine paths, addresses in the game's code, names of the game's files or contents of private repositories. No people but the public GitHub logins of the contributors.
- Nothing fetched from third parties when the page opens but GitHub's public API. No counters, and nothing kept in the browser but the language choice.
- No promise of dates or FPS, no claim that crashes are over, and nothing about cards nobody has tested.

## License

GPL-3.0, like Porto.
