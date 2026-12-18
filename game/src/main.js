// main.js — input (mouse + keyboard), the frame loop, and the deterministic
// demo states (#cover / #title / #victory / #defeat) screenshots are taken from.
import * as E from './engine.js';
import { makeCard } from './cards.js';
import { draw, hits } from './render.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let g = E.newCampaign(20261219);

// A real mid-match state, built through the engine's own structures:
// queen 7/12, comb 14/19, top row one card from a 27 burst, sting 16 next.
function demoCover() {
  g = E.newCampaign(20261219);
  g.queenIndex = 6; g.veil = 27; g.wax = 5; g.honey = 14; g.score = 1860;
  g.rowsFilled = 3; g.matchesWon = 6;
  E.startMatch(g);
  const m = g.match;
  m.queenHp = 28; m.turn = 4; m.guard = 6; m.sun = 3;
  m.intents = [
    { kind: 'sting', label: 'STING 16', amount: 16 },
    { kind: 'seal', label: 'SEAL A ROW', amount: 0 },
    { kind: 'drain', label: 'DRAIN 4 WAX', amount: 4 },
  ];
  const put = (r, c, suit, v) => { m.board[r][c].card = makeCard(suit, v); };
  put(0, 0, 'berry', 8); put(0, 1, 'clover', 7);
  put(1, 0, 'sky', 4); put(1, 1, 'amber', 9); put(1, 2, 'clover', 5); put(1, 3, 'berry', 3);
  put(2, 0, 'amber', 2); put(2, 1, 'sky', 8); put(2, 3, 'berry', 9); put(2, 4, 'clover', 4);
  put(3, 1, 'amber', 7); put(3, 2, 'sky', 3);
  put(4, 0, 'clover', 9); put(4, 2, 'berry', 5);
  m.hand = [
    makeCard('amber', 6), makeCard('sky', 9), makeCard('berry', 4),
    makeCard('clover', 8, 'Keeper'), makeCard('amber', 3), makeCard('sky', 5),
  ];
  m.selected = 0;
  g.screen = 'table';
}
function demoVictory() {
  demoCover();
  g.matchesWon = 7; g.score = 2540; g.veil = 27;
  g.draft = { cards: [makeCard('amber', 9, 'Keeper'), makeCard('berry', 10, 'Herald'), makeCard('sky', 8, 'Guard')] };
  g.screen = 'victory';
}
function demoDefeat() {
  demoCover();
  g.veil = 0; g.matchesWon = 6; g.rowsFilled = 11; g.score = 2210; g.honey = 6;
  g.screen = 'defeat';
}
const demo = location.hash.replace('#', '');
if (demo === 'cover') demoCover();
else if (demo === 'victory') demoVictory();
else if (demo === 'defeat') demoDefeat();
else if (demo === 'title') g.screen = 'title';

function act(hit) {
  if (!hit) return;
  if (hit.kind === 'play' || hit.kind === 'restart') { g = E.newCampaign(Date.now() % 100000); E.startMatch(g); return; }
  if (hit.kind === 'draft') { E.takeDraft(g, hit.i); sfx.win(); return; }
  if (g.screen !== 'table') return;
  const m = g.match;
  if (hit.kind === 'hand') m.selected = m.selected === hit.i ? -1 : hit.i;
  else if (hit.kind === 'cell' && m.selected >= 0) {
    const res = E.placeCard(g, m.selected, hit.r, hit.c);
    if (res.ok) (res.burst ? sfx.burst : sfx.place)();
    if (g.screen === 'victory' || g.screen === 'champion') sfx.win();
  } else if (hit.kind === 'smoke') { if (E.smoke(g).ok) sfx.smoke(); }
  else if (hit.kind === 'harvest') { if (E.harvest(g).ok) sfx.harvest(); }
  else if (hit.kind === 'end') { E.endTurn(g); sfx.sting(); if (g.screen === 'defeat') sfx.lose(); }
}
canvas.addEventListener('click', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * 1024 / rect.width;
  const y = (ev.clientY - rect.top) * 640 / rect.height;
  act([...hits].reverse().find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h));
});
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'enter' && g.screen === 'title') act({ kind: 'play' });
  else if (k === 'r' && (g.screen === 'defeat' || g.screen === 'champion')) act({ kind: 'restart' });
  else if (g.screen === 'victory' && ['1', '2', '3'].includes(k)) act({ kind: 'draft', i: +k - 1 });
  else if (g.screen === 'table') {
    if (k >= '1' && k <= '6') act({ kind: 'hand', i: +k - 1 });
    else if (k === 's') act({ kind: 'smoke' });
    else if (k === 'h') act({ kind: 'harvest' });
    else if (k === ' ') { ev.preventDefault(); act({ kind: 'end' }); }
  }
});
function frame(t) { draw(ctx, g, t); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
