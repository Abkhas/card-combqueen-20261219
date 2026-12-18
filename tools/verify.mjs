// verify.mjs — counts from the data tables + a greedy bot through the real
// engine: smoke heavy stings, complete rows for bursts, harvest to heal.
import { buildFullSet, rowBurst } from '../game/src/cards.js';
import { QUEENS, CONTRACTS, TOOLS } from '../game/src/queens.js';
import * as E from '../game/src/engine.js';

console.log(`cards ${buildFullSet().length} queens ${QUEENS.length} contracts ${CONTRACTS.length} tools ${TOOLS.length} cells ${E.CELL_COUNT}`);

function bestPlacement(g) {
  const m = g.match;
  let best = null;
  m.hand.forEach((card, hi) => {
    if (card.cost > m.sun) return;
    m.board.forEach((row, r) => row.forEach((cell, c) => {
      if (cell.card || cell.sealed) return;
      const preview = E.previewBurst(m, r, card);
      const rowCount = row.filter((x) => x.card).length;
      const pair = E.neighboursOf(m, r, c).some((n) => n.suit === card.suit) ? 3 : 0;
      const value = preview ? preview.total * 3 : rowCount * 4 + card.value + pair;
      if (!best || value > best.value) best = { hi, r, c, value, preview };
    }));
  });
  return best;
}

function botCampaign(seed) {
  const g = E.newCampaign(seed);
  E.startMatch(g);
  let guard = 0;
  while (!['champion', 'defeat'].includes(g.screen) && guard++ < 3000) {
    if (g.screen === 'victory') {
      const i = g.draft.cards.reduce((b, c, j) => (c.value > g.draft.cards[b].value ? j : b), 0);
      E.takeDraft(g, i);
      continue;
    }
    const m = g.match;
    const intent = m.intents[0];
    if (intent.kind === 'sting' && intent.amount - m.guard >= 10 && g.wax >= 2) E.smoke(g);
    if (g.veil <= 10 && g.honey >= 10) E.harvest(g);
    let placed = true;
    while (placed && g.screen === 'table') {
      const move = bestPlacement(g);
      if (!move) break;
      // hold a burst-completing card only if it is not yet lethal-value
      placed = E.placeCard(g, move.hi, move.r, move.c).ok;
    }
    if (g.screen === 'table') {
      if (g.honey >= 16 && g.veil <= 16) E.harvest(g);
      E.endTurn(g);
    }
  }
  return { screen: g.screen, won: g.matchesWon, veil: g.veil, score: g.score, rows: g.rowsFilled };
}

let champions = 0, queensBeaten = 0;
for (let seed = 1; seed <= 20; seed++) {
  const r = botCampaign(seed);
  queensBeaten += r.won;
  if (r.screen === 'champion') champions++;
  console.log(`seed ${seed}: ${r.screen} queens ${r.won}/12 veil ${r.veil} rows ${r.rows} score ${r.score}`);
}
console.log(`BOT: ${queensBeaten}/240 queens beaten, champion ${champions}/20`);
const demo = rowBurst([{ value: 8, suit: 'berry' }, { value: 7, suit: 'clover' }, { value: 6, suit: 'amber' }]);
console.log(`cover row 8+7+6 burst = ${demo.total} (sum ${demo.sum} + ring ${demo.ring})`);
