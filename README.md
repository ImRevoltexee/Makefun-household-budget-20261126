# HearthLedger — Household Budget

[![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ImRevoltexee/Makefun-household-budget-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ImRevoltexee/Makefun-household-budget-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HearthLedger is a household budget site that keeps one month of a family's money in view: what came in, where it went, what is still owed, and what is being saved for. It ships with a realistic sample month (the Hartley household, November 2026) that you can edit in place — every figure on the page follows your changes.

## What is inside

- **Dashboard** — income versus spending for the month, a donut of spending by category, spent-against-budget bars, money left to spend, and the savings rate.
- **Budget planner** — a monthly budget for each of nine categories with editable amounts and progress bars, plus a 50/30/20 needs-wants-saving comparison against income.
- **Transactions** — every payment of the month, newest first, with a form to add a payment and a button to remove one; the dashboard totals and charts update immediately.
- **Bills & goals** — upcoming bills with due dates, amounts and paid/unpaid toggles, and three savings goals with progress bars and an add-funds control.

The site is plain static files with no build step and no network requests: charts are inline SVG drawn by the site's own JavaScript, and the layout adapts to phone screens.

## How to run it

Serve the `app/` folder with the bundled server (Node 22):

```sh
node serve.ts          # http://localhost:8080
node serve.ts --port 9000
```

Any static file server pointed at `app/` works just as well. To build the make.fun hand-in (copies `app/` and `screenshots/` to the output directory and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/index.html` — page shell and navigation
- `app/data.js` — the sample household month and the arithmetic over it
- `app/charts.js` — inline SVG donut, bars and the 50/30/20 stacked bar
- `app/views.js` — one render function per page
- `app/main.js` — hash routing and the controls that change the figures
- `app/style.css` — the warm-paper look
- `main.ts` — builds the dossier for the hand-in
- `serve.ts` — tiny static server for local viewing
