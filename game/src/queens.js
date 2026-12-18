// queens.js — the 12-queen ladder, her readable intent cycle, and the
// 24 contracts / 18 keeper tools that price every turn.
export const QUEENS = [
  { name: 'Princess Pip', title: 'First Flight', hp: 14, sting: 5, drain: 2, colour: '#f2b705', quote: 'My comb, my rules!' },
  { name: 'Aunt Bramble', title: 'Hedge Keeper', hp: 16, sting: 5, drain: 2, colour: '#7cb342', quote: 'Mind the thorns, keeper.' },
  { name: 'Sister Sorrel', title: 'Sour Bloom', hp: 19, sting: 6, drain: 3, colour: '#26a69a', quote: 'Taste it. I dare you.' },
  { name: 'Madame Mallow', title: 'Soft Tyrant', hp: 21, sting: 7, drain: 3, colour: '#ec407a', quote: 'Sweetness is a weapon.' },
  { name: 'Countess Clover', title: 'Green Court', hp: 23, sting: 8, drain: 3, colour: '#43a047', quote: 'Luck favours my hive.' },
  { name: 'Baroness Borage', title: 'Blue Star', hp: 26, sting: 9, drain: 4, colour: '#5e35b1', quote: 'Count my stars. Then run.' },
  { name: 'Mother Vespa', title: 'The Wasp Aunt', hp: 28, sting: 10, drain: 4, colour: '#fb8c00', quote: 'Fill my ring, or feel it.' },
  { name: 'Duchess Dahlia', title: 'Petal Blade', hp: 30, sting: 11, drain: 4, colour: '#d81b60', quote: 'Every petal cuts.' },
  { name: 'Queen Quince', title: 'Orchard Crown', hp: 33, sting: 12, drain: 5, colour: '#c0a000', quote: 'The orchard bows to me.' },
  { name: 'Empress Elder', title: 'White Blossom', hp: 36, sting: 13, drain: 5, colour: '#8e24aa', quote: 'Age is just more venom.' },
  { name: 'Sovereign Saffron', title: 'Golden Court', hp: 39, sting: 14, drain: 6, colour: '#f57f17', quote: 'Gold stings deepest.' },
  { name: 'THE COMB QUEEN', title: 'Mother of Rings', hp: 44, sting: 16, drain: 6, colour: '#b71c1c', quote: 'Every ring ends with me.' },
];

// Her next three moves are always face-up: sting, seal a row, drain wax,
// then a heavier sting. Readable, counterable, never a surprise.
export function intentCycle(queen, turn) {
  const kinds = [
    { kind: 'sting', label: `STING ${queen.sting + Math.floor(turn / 4)}`, amount: queen.sting + Math.floor(turn / 4) },
    { kind: 'seal', label: 'SEAL A ROW', amount: 0 },
    { kind: 'drain', label: `DRAIN ${queen.drain} WAX`, amount: queen.drain },
    { kind: 'sting', label: `STING ${queen.sting + 5 + Math.floor(turn / 4)}`, amount: queen.sting + 5 + Math.floor(turn / 4) },
  ];
  return [0, 1, 2].map((i) => kinds[(turn + i) % kinds.length]);
}

export const CONTRACTS = [
  'Fill 2 rows before turn 8', 'Earn 20 honey in one match', 'Burst a row of one suit',
  'Smoke 2 stings', 'Harvest at 14+ honey', 'Place 3 court cards',
  'Win with veil above 15', 'Burst for 27 or more', 'Fill the 5-cell row',
  'Earn 9 honey in one turn', 'Never let wax hit 0', 'Burst twice in a match',
  'Place a 12-value Herald', 'Win before turn 10', 'Guard 10 sting damage',
  'Fill a row with 3 suits', 'Hold 8 wax at once', 'Burst the top row',
  'Place 6 cards in 2 turns', 'Win with honey to spare', 'Smoke the heavy sting',
  'Complete 3 suit pairs', 'Harvest twice in a match', 'Beat her untouched',
].map((text, i) => ({ id: i, text, rewardWax: 2 + (i % 4) }));

export const TOOLS = [
  'Brass Smoker', 'Linen Veil', 'Hive Ladder', 'Wax Knife', 'Queen Cage',
  'Honey Gate', 'Bee Brush', 'Frame Grip', 'Pollen Trap', 'Propolis Jar',
  'Smoker Fuel', 'Spare Frames', 'Royal Jelly', 'Wax Stamp', 'Comb Fork',
  'Sun Dial', 'Rain Hood', 'Golden Hive Tool',
].map((name, i) => ({ id: i, name }));
