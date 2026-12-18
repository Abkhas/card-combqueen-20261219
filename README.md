# COMB & CROWN

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card-combqueen-20261219/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card-combqueen-20261219/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

**Fill her row — or eat the sting she is already showing you.**

Twelve bee queens guard a 19-cell honeycomb. Her next three moves are
face-up (NEXT STING 16 · THEN SEAL A ROW · THEN DRAIN 4 WAX), and every
turn is one priced choice:

1. **SMOKE her sting** — pay 2 wax, STING 16 → 7, gain +4 guard.
2. **PLACE a card in the comb** — sun-priced by value; complete a row and
   it BURSTS for its sum + ring bonus + same-suit pairs, printed on the
   table (`8 + 7 + ●6 + RING 6 = 27 BURST`). Same-suit neighbours drip
   +3 honey each, so where a card lands matters as much as its value.
3. **HARVEST your honey** — cash it for veil and wax, but the comb
   clears: harvest early and the burst you were building is gone.

Four suits told apart by colour **and** shape — Amber ●, Clover ▲,
Berry ◆, Sky ■ — values 1–9 in two copies plus 24 court cards
(Keeper, Smoker, Dancer, Guard, Forager, Herald) worth 7–12. Beat a
queen and draft 1 of 3 cards into your deck; every match signs a
contract (burst for 27+, harvest at 14+ honey, win untouched…) and
keeper tools accumulate toward the final queen, THE COMB QUEEN.
She seals your fullest row and drains your wax between stings, so
blind placement fills cells she then locks: negative-EV.

**96 cards, 12 queens, 24 contracts, 18 tools, 19 comb cells** — every
count summed from the game data by `tools/verify.mjs`, which also runs
a greedy bot (smokes heavy stings, completes rows, harvests to heal)
through the real engine: **228/240 queens beaten, champion in 8/20
campaigns**.

Play: 1–6 pick a hand card, click a comb cell to place it, S smoke,
H harvest, SPACE ends the turn and takes her move. Serve the folder
and open `game/index.html` in a desktop browser; no network, no build,
sound synthesized in `game/src/audio.js`. Verify with
`node tools/verify.mjs`.
