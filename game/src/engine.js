// engine.js — campaign, comb board, priced options (smoke / place / harvest),
// the queen's face-up intent, draft, victory and defeat. Pure logic, no DOM.
import { buildFullSet, makeCard, rowBurst, placementHoney, SUITS } from './cards.js';
import { QUEENS, CONTRACTS, TOOLS, intentCycle } from './queens.js';

export const ROW_SIZES = [3, 4, 5, 4, 3]; // 19 comb cells
export const CELL_COUNT = ROW_SIZES.reduce((a, b) => a + b, 0);

function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function shuffle(list, rand) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function newCampaign(seed = 20261219) {
  const rand = rng(seed);
  const deck = shuffle(buildFullSet().filter((c) => c.value <= 9), rand).slice(0, 36);
  return {
    screen: 'title', seed, rand, queenIndex: 0,
    veil: 36, veilMax: 36, wax: 5, honey: 0, score: 0,
    deck, discard: [], tools: TOOLS.slice(0, 3), contract: CONTRACTS[0],
    rowsFilled: 0, matchesWon: 0, match: null, draft: null, log: [],
  };
}

export function emptyBoard() {
  return ROW_SIZES.map((n) => Array.from({ length: n }, () => ({ card: null, sealed: false })));
}

export function startMatch(g) {
  const queen = QUEENS[g.queenIndex];
  g.contract = CONTRACTS[g.queenIndex % CONTRACTS.length];
  g.match = {
    queen, queenHp: queen.hp, board: emptyBoard(), hand: [], sun: 4, turn: 1,
    guard: 0, smoked: false, selected: -1, bursts: 0, honeyEarned: 0,
    intents: intentCycle(queen, 0), lastBurst: null, placedThisTurn: 0,
  };
  drawTo(g, 6);
  g.screen = 'table';
  g.log = [`${queen.name} — ${queen.title}. Fill a row to burst it.`];
  return g.match;
}

export function drawTo(g, n) {
  const m = g.match;
  while (m.hand.length < n) {
    if (!g.deck.length) { g.deck = shuffle(g.discard, g.rand); g.discard = []; }
    if (!g.deck.length) break;
    m.hand.push(g.deck.pop());
  }
}

export function boardFilled(m) {
  return m.board.flat().filter((c) => c.card).length;
}
export function neighboursOf(m, r, c) {
  const row = m.board[r];
  return [row[c - 1]?.card, row[c + 1]?.card].filter(Boolean);
}
// What completing row r with `card` in its last empty cell would burst for.
export function previewBurst(m, r, card) {
  const cells = m.board[r].map((cell) => cell.card);
  const empty = cells.filter((x) => !x).length;
  if (empty !== 1 || !card) return null;
  return rowBurst(cells.map((x) => x || card));
}

export function placeCard(g, handIndex, r, c) {
  const m = g.match;
  const card = m.hand[handIndex];
  const cell = m.board[r]?.[c];
  if (!card || !cell || cell.card || cell.sealed) return { ok: false, why: 'cell blocked' };
  if (card.cost > m.sun) return { ok: false, why: 'not enough sun' };
  m.sun -= card.cost;
  m.hand.splice(handIndex, 1);
  cell.card = card;
  m.selected = -1; m.placedThisTurn++;
  const honey = placementHoney(card, neighboursOf(m, r, c));
  g.honey += honey; m.honeyEarned += honey;
  g.score += honey * 10;
  let burst = null;
  if (m.board[r].every((x) => x.card)) {
    burst = rowBurst(m.board[r].map((x) => x.card));
    m.queenHp -= burst.total;
    m.bursts++; g.rowsFilled++;
    g.honey += Math.floor(burst.sum / 2);
    g.score += burst.total * 20;
    m.lastBurst = { row: r, ...burst };
    for (const x of m.board[r]) { g.discard.push(x.card); x.card = null; x.sealed = false; }
    g.log.unshift(`ROW BURST ${burst.total} — ${queenName(g)} reels!`);
  } else {
    g.log.unshift(`Placed ${card.name} (+${honey} honey).`);
  }
  if (m.queenHp <= 0) winMatch(g);
  return { ok: true, honey, burst };
}

const queenName = (g) => g.match.queen.name;

// Option 1 — SMOKE: pay 2 wax, her next sting drops to 7, gain 2 guard.
export function smoke(g) {
  const m = g.match;
  if (g.wax < 2 || m.smoked) return { ok: false, why: 'need 2 wax' };
  g.wax -= 2; m.smoked = true; m.guard += 4;
  g.log.unshift('Smoked her sting down to 7 (+2 guard).');
  return { ok: true };
}
export const smokedSting = (m) => (m.smoked ? Math.min(7, m.intents[0].amount || 7) : m.intents[0].amount);

// Option 3 — HARVEST: cash all honey for veil and wax, the comb clears,
// but she seals the row you were building. Greedy early harvests starve bursts.
export function harvest(g) {
  const m = g.match;
  if (g.honey < 4) return { ok: false, why: 'need 4 honey' };
  const heal = Math.floor(g.honey * 3 / 4);
  g.veil = Math.min(g.veilMax, g.veil + heal);
  g.wax += 2; g.score += g.honey * 5; g.honey = 0;
  let cleared = 0;
  for (const row of m.board) for (const cell of row) {
    if (cell.card) { g.discard.push(cell.card); cell.card = null; cleared++; }
    cell.sealed = false;
  }
  g.log.unshift(`Harvested ${cleared} cells: +${heal} veil, +2 wax.`);
  return { ok: true, heal, cleared };
}

export function endTurn(g) {
  const m = g.match;
  const intent = m.intents[0];
  if (intent.kind === 'sting') {
    const amount = m.smoked ? Math.min(7, intent.amount) : intent.amount;
    const through = Math.max(0, amount - m.guard);
    g.veil -= through; m.guard = 0;
    g.log.unshift(`${queenName(g)} stings for ${amount} — ${through} through your veil.`);
  } else if (intent.kind === 'seal') {
    // She seals the fullest unfinished row: those cells lock until harvested.
    let best = -1, bestCount = -1;
    m.board.forEach((row, r) => {
      const n = row.filter((c) => c.card).length;
      if (n > bestCount && n < row.length) { bestCount = n; best = r; }
    });
    if (best >= 0) for (const cell of m.board[best]) if (!cell.card) cell.sealed = true;
    g.log.unshift(`${queenName(g)} seals row ${best + 1}. Harvest to clear it.`);
  } else {
    const taken = Math.min(g.wax, intent.amount);
    g.wax -= taken;
    g.log.unshift(`${queenName(g)} drains ${taken} wax.`);
  }
  m.smoked = false; m.placedThisTurn = 0;
  if (g.veil <= 0) { g.veil = 0; g.screen = 'defeat'; return; }
  m.turn++; m.sun = 4;
  m.intents = intentCycle(m.queen, m.turn - 1);
  drawTo(g, 6);
}

function winMatch(g) {
  g.matchesWon++;
  g.score += 500 + g.veil * 10;
  g.veil = Math.min(g.veilMax, g.veil + 10);
  g.wax += 3;
  if (g.queenIndex >= QUEENS.length - 1) { g.screen = 'champion'; return; }
  const suits = shuffle(SUITS, g.rand).slice(0, 3);
  g.draft = { cards: suits.map((s, i) => makeCard(s.id, 8 + i, ['Keeper', 'Herald', 'Guard'][i])) };
  g.screen = 'victory';
}

export function takeDraft(g, index) {
  if (g.draft?.cards[index]) g.deck.push(g.draft.cards[index]);
  g.draft = null;
  g.queenIndex++;
  startMatch(g);
}
