# Porto: the public page

The public page of **Porto**, the native port that replaces VIctory's console emulation with a native PC backend. Three tabs (**Simple** for everyone, **Advanced** for developers, **Ranking** of contributors), in Portuguese and English.

Live: https://moesuito-dev.github.io/porto-site/

The project itself lives in private repositories; to contribute, join through the [Discord](https://discord.gg/moesuito). The maintainer streams live on [YouTube](https://youtube.com/@moesuito).

## Run

```bash
npm install
npm run dev        # http://localhost:5173/porto-site/
npm run build      # type-checks, then builds dist/
npm run preview    # serves dist/ at http://localhost:4173/porto-site/
```

## Update the content

- **The picture behind the top of the page:** put a new file in `public/hero/` (about 16:9, at most 300 KB, WebP or JPG) and point `heroImage` in `src/content/hero.ts` at it. Gameplay captures or official screenshots (the maintainer's decision), never an image that is only the game's logo; note the source in the PR.
- **Texts:** `src/content/pt.ts` and `src/content/en.ts`. Both follow `src/content/types.ts`, so the build fails if a text exists in one language and not in the other. Inside a text, `**bold**` and `` `code` `` are rendered.
- **Download buttons:** nothing to update. `src/release.ts` reads the releases of `moesuito-dev/porto-releases` when the page opens and picks the newest one by its number: a finished release first, and a beta while there is none. The files must be named `Porto-Setup-*.exe` and `Porto-Portable-*.zip`. If GitHub does not answer, the buttons open the releases page.
- **Progress (tasks and gates): two generated files, never edited by hand.**
  - `src/content/data.json`, the data behind the page;
  - `public/progress.svg`, the progress image. It is served at https://moesuito-dev.github.io/porto-site/progress.svg, and the `porto` README shows it from there, so no `porto` PR carries generated progress.

  The task list shows the plain labels of `advanced.tasks.labels`, in the two text files. A new task without a label shows its track until someone adds one.

  **Normally nobody touches them here:** whoever merges a PR into `porto` runs `pwsh tools/task.ps1 after-merge` there (Porto ADR 0031). It regenerates both files, stamps the image "as of porto `<sha>` · `<date>`", and pushes them to `main`. If another merger pushed first, it fetches, resets to `origin/main`, regenerates and retries once.

  To regenerate only the data by hand, with a checkout of the private `porto` repository next to this one and the `gh` CLI authenticated:

  ```bash
  PORTO_DIR=../porto npm run sync
  ```

  It copies only task IDs, tracks, stages and states, and the gate states. No titles, no links to the private repositories, no paths, no issue text, and no people except the contributor ranking below.

  The same sync computes the **contributor ranking** (`scripts/ranking.mjs`) over the merged PRs of `porto`, `victory-native`, `porto-site`, `victory-native-prd`, `larp` and `porto-re`. Each merged PR is worth 1 to 20 points: its size (0 to 6, computed from the diff), its difficulty (0 to 10) and its tests and evidence (0 to 4). Paperwork (difficulty 0 or 1) is worth 1 point per person and week in all, counted by merge date (Monday to Sunday, UTC). Reviews of someone else's PR are worth 0, 1, 2, 3 or 5 points (a point to fix 1, a real error fixed 3, +2 for a test on the reviewer's own machine). Ties go to the earlier first merge; the maintainer account and bots are left out.

  The difficulty, evidence and review grades are given by AI without seeing the author, and kept outside every repository, in `scores.csv` and `reviews.csv`. The sync reads them from `$RANKING_DIR` (default: `ranking/` next to the `porto` checkout), and only the numbers reach `data.json`: no titles, reasons or text of a PR. A PR without a grade counts only its size and is shown as not graded yet. Without the files, the published grades are kept.

  Only the public login and `https://github.com/<login>.png` are written, never the profile name. If `gh` fails, the previous ranking is kept. The ranking on the page never calls the GitHub API; only the download buttons do. The first sync fetches the file list of every PR (about two minutes); later ones take about ten seconds. The image has one renderer, in `porto`'s `tools/task.ps1`: `pwsh tools/task.ps1 progress -Out <file>` writes a copy wherever you ask. Do not draw it a second time here.

After a change, commit and push to `main`; the workflow in `.github/workflows/pages.yml` publishes the page.

## What never goes in

Nothing that helps anyone obtain the game (links, release names, folders), no personal data or machine paths, no code or strings from the executable, nothing under NDA, no names taken from the executable. Numbers come from the `porto` repository (`PLAN.md`, `docs/STATUS.md`) with their evidence level (measured, estimate, target); an unvalidated result does not go in as a result.

## License

GPL-3.0, like Porto and VIctory.
