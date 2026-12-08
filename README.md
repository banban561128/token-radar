# token-radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/banban561128/token-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/banban561128/token-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Entry for the make.fun competition **"Build the best token launch radar"**
(`token-radar-01`, $1,325, deadline 2026-12-14 10:00 UTC).
See the [bounty page](https://make.fun/bounty/token-radar-01).

## What it is

**Token Radar** — every protocol that records no token, ranked by what its
launch would be worth. One rule: **the price comes only from the protocol's
own record — its TVL, its seven-day growth, and how long it has run with no
token.**

- **178 pre-token rows, watchlist 40 / 40.** The board covers every protocol
  on the snapshot's watchlist, plus every rankable pre-token protocol below
  the $50M floor. The 48 wrapped, staked and bridged products the starter
  ranked as launches (Bitget SOL, Citrea Bridge, Definity Staked SOL and
  more) are set aside with their reason, never ranked — WBTC is Bitcoin on
  Ethereum, not a protocol still waiting on a launch of its own.
- **A calibrated value model, not a flat multiple.** Each category's
  multiple is the median mcap/TVL of the live-token protocols in that
  category, in the same snapshot — each ratio winsorized at 1.0x, shrunk
  toward the global median (x0.24) with a prior weight of 8 live protocols,
  clamped to [0.05, 1.0]. Lending prices at x0.17, Dexs at x0.30, Basis
  Trading at x0.43; a category with no live protocol takes the global
  median. Growth is clamped (-60%, +120%) at half weight; maturity runs
  0.6 to 1.0 over three years with no token. The dashboard states every
  multiple and how many live protocols set it, and recomputes each row.
- **A farm plan for every row.** Six steps per protocol, derived from its
  category, chains, TVL and age, each with a cost and a time: a fresh
  wallet, the category's action (supply, provide liquidity, deposit into a
  vault, mint, stake), a weekly qualifying action, a hold of 30–60 days,
  a claim step that never pays to claim, and a farm log.
- **A dashboard a reader can use.** Sortable and filterable by category
  and chain, a detail view for every protocol with the model's own inputs
  and its farm plan, a live-token view showing what each category already
  trades at, and a set-aside view naming what was left out and why. Dark
  radar-room theme, no network, no framework.

## Run it

`main.ts` (Node 22, standard library only) reads the sealed snapshot,
writes the ranked board to `/output/board.json`, the dashboard's data to
`/output/data.js`, copies `dashboard/` and `screenshots/` to `/output`, and
writes `/output/dossier.json` with the kit's vendored library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input <snapshot.json>
```

Open `out/dashboard/index.html` beside `out/data.js` in a browser. The
page renders with no network.

## Screenshots

`1-board.jpg` the board, `2-detail.jpg` the detail view for rank 1
(Steakhouse Financial) with its model breakdown and farm plan,
`3-filtered.jpg` the board filtered to Risk Curators. The cloud computer's
Chrome is blocked from opening, so each is a render of the dashboard's own
data and design by `tools/render-shots.mjs` (node canvas, `@napi-rs/canvas`),
the same method the Charge Pass entry used for its game frames.

## License

MIT. See [LICENSE](LICENSE).
