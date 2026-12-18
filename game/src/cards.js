// cards.js — the 96-card comb deck: four colour-and-shape suits, court cards,
// and the row-burst arithmetic the whole game is priced around.
export const SUITS = [
  { id: 'amber', name: 'Amber', shape: 'circle', glyph: '●', colour: '#e8890c', soft: '#ffe3b3' },
  { id: 'clover', name: 'Clover', shape: 'triangle', glyph: '▲', colour: '#1e9e57', soft: '#c9f2d8' },
  { id: 'berry', name: 'Berry', shape: 'diamond', glyph: '◆', colour: '#c2185b', soft: '#ffd3e4' },
  { id: 'sky', name: 'Sky', shape: 'square', glyph: '■', colour: '#1565c0', soft: '#cfe6ff' },
];
export const COURT_KINDS = ['Keeper', 'Smoker', 'Dancer', 'Guard', 'Forager', 'Herald'];
export const suitById = (id) => SUITS.find((s) => s.id === id);
export const sunCost = (value) => (value <= 3 ? 1 : value <= 6 ? 2 : 3);

let nextId = 1;
export function makeCard(suit, value, kind = 'pip') {
  const s = suitById(suit);
  const name = kind === 'pip' ? `${s.name} ${value}` : `${s.name} ${kind}`;
  return { uid: nextId++, suit, value, kind, name, cost: sunCost(value) };
}

// 72 pip cards (4 suits x values 1-9 x 2 copies) + 24 court cards
// (4 suits x 6 court kinds, values 7-12) = 96 cards, all real and drawable.
export function buildFullSet() {
  const cards = [];
  for (const s of SUITS) {
    for (let v = 1; v <= 9; v++) { cards.push(makeCard(s.id, v)); cards.push(makeCard(s.id, v)); }
    COURT_KINDS.forEach((kind, i) => cards.push(makeCard(s.id, 7 + i, kind)));
  }
  return cards;
}

// A completed row bursts: card values + 2 per cell (the ring bonus)
// + 3 for every neighbouring pair that shares a suit.
export function rowBurst(cards) {
  const sum = cards.reduce((a, c) => a + c.value, 0);
  let pairs = 0;
  for (let i = 1; i < cards.length; i++) if (cards[i].suit === cards[i - 1].suit) pairs++;
  const ring = 2 * cards.length;
  const pairBonus = 3 * pairs;
  return { sum, ring, pairs, pairBonus, total: sum + ring + pairBonus };
}

// Honey a placement earns: 1 base, +3 per same-suit neighbour already placed.
export function placementHoney(card, neighbours) {
  return 1 + 3 * neighbours.filter((c) => c && c.suit === card.suit).length;
}
