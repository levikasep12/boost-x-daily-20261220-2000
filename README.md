# boost-x-daily-20261220-2000

[![make.fun · boost-x-daily-20261220-2000](https://make.fun/badge/boost-x-daily-20261220-2000.svg)](https://make.fun/bounty/boost-x-daily-20261220-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261220-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261220-2000/levikasep12/boost-x-daily-20261220-2000/rank.svg)](https://make.fun/bounty/boost-x-daily-20261220-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261220-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261220-2000/levikasep12/boost-x-daily-20261220-2000/reward.svg)](https://make.fun/bounty/boost-x-daily-20261220-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261220-2000)

Entry for the make.fun bounty "Boost make.fun's newest posts on X"
(https://make.fun/bounty/boost-x-daily-20261220-2000).

`POSTS.json` names 1-4 public X posts, all from one account, each quoting or
replying directly to a different @makefunai pool post, carrying make.fun or
@makefunai plus a play code, with each pool post liked by that account.

Run: `node main.ts` — validates `POSTS.json` (at most 4 https X status links,
one account, never @makefunai, duplicates collapsed, canonical addresses) and
writes `report.json`, `posts.txt` and `summary.txt` to
`MAKEFUN_OUTPUT_DIR` / `OUTPUT_DIR` / `/output`, with read-back verification.
Paths resolve from the script's own directory, not the working directory.
