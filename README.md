# Porto: the public page

The public page of **Porto**, the native port that replaces VIctory's console emulation with a native PC backend. Two tabs (**Simple** for everyone, **Advanced** for developers), in Portuguese and English.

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

- **Texts:** `src/content/pt.ts` and `src/content/en.ts`. Both follow `src/content/types.ts`, so the build fails if a text exists in one language and not in the other. Inside a text, `**bold**` and `` `code` `` are rendered.
- **Progress (tasks and gates): two generated files, never edited by hand.**
  - `src/content/data.json`, the data behind the page;
  - `public/progress.svg`, the progress image. It is served at https://moesuito-dev.github.io/porto-site/progress.svg, and the `porto` README shows it from there, so no `porto` PR carries generated progress.

  **Normally nobody touches them here:** whoever merges a PR into `porto` runs `pwsh tools/task.ps1 after-merge` there (Porto ADR 0031). It regenerates both files, stamps the image "as of porto `<sha>` · `<date>`", and pushes them to `main`. If another merger pushed first, it fetches, resets to `origin/main`, regenerates and retries once.

  To regenerate only the data by hand, with a checkout of the private `porto` repository next to this one and the `gh` CLI authenticated:

  ```bash
  PORTO_DIR=../porto npm run sync
  ```

  It copies only task IDs, titles, tracks, stages and states, and the gate states. No people, no paths, no issue text. The image has one renderer, in `porto`'s `tools/task.ps1`: `pwsh tools/task.ps1 progress -Out <file>` writes a copy wherever you ask. Do not draw it a second time here.

After a change, commit and push to `main`; the workflow in `.github/workflows/pages.yml` publishes the page.

## Test data (Tests tab)

The Tests tab reads `src/content/bench.json`. **Everything in it today is sample data** (the page says so); replace it with real tests, then set `"preview": false`.

Each row has `engine: "victory"` (the baseline: the console emulation) or `engine: "porto"` (the native backend), so the page can show both side by side on the same card.

To bring in tests that were already run on Victory, no typing needed:

```bash
node scripts/bench-import.mjs <logs-folder> --gpu "RTX 4090" --cpu "Ryzen 7 7800X3D" --ram 32 --engine victory > rows.json
```

It reads the game's own logs (`%LOCALAPPDATA%\victory\logs`), keeps only numbers and settings, and prints rows to paste into `sessions`. Paths and file names are not copied. The same form on the **Send a test** tab does this one test at a time.

## What never goes in

Nothing that helps anyone obtain the game (links, release names, folders), no personal data or machine paths, no code or strings from the executable, nothing under NDA, no names taken from the executable. Numbers come from the `porto` repository (`PLAN.md`, `docs/STATUS.md`) with their evidence level (measured, estimate, target); an unvalidated result does not go in as a result.

## License

GPL-3.0, like Porto and VIctory.
