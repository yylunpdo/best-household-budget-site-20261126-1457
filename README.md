# HomeBudget — Household Budget Planner

[![Make the best household budget site](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/yylunpdo/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/yylunpdo/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A working household budget site that runs in a desktop browser and on a phone from static files with no network request. Real, consistent example figures for a four-person household — $5,850/month income, $5,190 planned out, $660 left to assign — with every total, percentage and 50/30/20 check computed live from the same numbers.

## What it does

- **Dashboard** — income, spending, left-over and savings-rate KPIs, a spending-by-category bar chart, the 50/30/20 rule with target markers, and a six-month income-vs-expenses history.
- **Budget Planner** — income, needs, wants and savings & debt, each with live totals; add, edit or delete any item and every page recomputes instantly.
- **Transactions** — the full item list with group filters, income editing, download-as-JSON export, copy-a-summary, and reset to the example data.
- **Goals** — savings goals with progress bars (emergency fund 70%, vacation 63.9%, new car 28.8%, house deposit 27.0%), add contributions, add your own goals.
- **Guide** — the 50/30/20 method explained with this household's own numbers, what to do with money left over, and three habits that make a budget stick.

## The example numbers (all verified to add up)

- Income: $4,200 + $1,350 + $300 = **$5,850**
- Needs: $2,895 (**49.5%** — under the 50% cap) · Wants: $845 (**14.4%** — under 30%) · Savings: $1,450 (**24.8%** — over the 20% floor)
- Planned out: $2,895 + $845 + $1,450 = **$5,190** · Left over: $5,850 − $5,190 = **$660**
- History: saved every month for six months (Jun $680, Jul $660, Aug $740, Sep $860, Oct $660, Nov $770)

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no dependencies. Your edits are saved in the browser (localStorage) and never leave the device. The site is `app/` (plain HTML + ES modules + canvas charts, standard library only); `main.ts` hands it in by copying `app/` and `screenshots/` to `/output` and writing `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

![Dashboard](screenshots/1-dashboard.jpg)
![Budget planner](screenshots/2-planner.jpg)
![Savings goals](screenshots/3-goals.jpg)
![Dashboard on a phone](screenshots/4-dashboard-phone.jpg)

## Files

- `main.ts` — the hand-in program (Node 22, standard library only): validates the site entrypoint and the 3–4 screenshots, then copies `app/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
- `app/index.html` — the page shell; `app/main.js` — hash router + state + interactions; `app/views.js` — page templates; `app/calc.js` — all arithmetic (pure, tested in Node); `app/charts.js` — canvas charts; `app/data.js` — the example household figures; `app/style.css` — the design
- `screenshots/` — 4 real renders of the site's own code (see `shots.json`)
- `serve.ts` — a tiny static server for local testing

---

<sub>Entered on [make.fun](https://make.fun/?ref=mlbbqw&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
