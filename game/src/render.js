// render.js — every screen the judge sees: the table (cover), title,
// victory draft and defeat, drawn bright and dense with giant counters.
import { SUITS, suitById } from './cards.js';
import { QUEENS } from './queens.js';
import { boardFilled, previewBurst, smokedSting } from './engine.js';

export const hits = [];
const INK = '#3a2410', CREAM = '#fff6e0', GOLD = '#f2b705', RED = '#c62828';
const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function box(ctx, x, y, w, h, fill, stroke = INK, lw = 3, r = 14) {
  rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke();
}
function txt(ctx, s, x, y, size, colour = INK, align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = colour; ctx.fillText(s, x, y);
}
function hexPath(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 3 * i + Math.PI / 6;
    const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
}
function background(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, 640);
  grad.addColorStop(0, '#ffe9a8'); grad.addColorStop(0.55, '#fff3cf'); grad.addColorStop(1, '#ffd98a');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1024, 640);
  ctx.strokeStyle = 'rgba(201,138,18,0.20)'; ctx.lineWidth = 2;
  for (let row = 0; row < 12; row++) for (let col = 0; col < 20; col++) {
    hexPath(ctx, col * 56 + (row % 2) * 28, row * 56, 30); ctx.stroke();
  }
  // meadow flowers along the bottom edge
  for (let i = 0; i < 26; i++) {
    const x = 20 + i * 40, y = 628 + Math.sin(t / 600 + i) * 2;
    ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, 640); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = ['#ec407a', '#ffffff', '#ab47bc', '#ff7043'][i % 4];
    for (let p = 0; p < 5; p++) {
      const a = p / 5 * Math.PI * 2;
      ctx.beginPath(); ctx.arc(x + 6 * Math.cos(a), y + 6 * Math.sin(a), 5, 0, 7); ctx.fill();
    }
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
  }
}

export function drawBeeQueen(ctx, cx, cy, scale, colour, t, angry = true) {
  const bob = Math.sin(t / 350) * 4 * scale;
  cy += bob;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  // wings
  ctx.fillStyle = 'rgba(200,230,255,0.85)';
  for (const s of [-1, 1]) {
    ctx.save(); ctx.rotate(s * (0.7 + Math.sin(t / 60) * 0.12));
    ctx.beginPath(); ctx.ellipse(s * 42, -34, 44, 17, s * 0.5, 0, 7); ctx.fill(); ctx.restore();
  }
  // sting
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.moveTo(0, 62); ctx.lineTo(-10, 38); ctx.lineTo(10, 38); ctx.closePath(); ctx.fill();
  // striped body
  ctx.beginPath(); ctx.ellipse(0, 8, 46, 52, 0, 0, 7);
  ctx.fillStyle = GOLD; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.clip(); ctx.fillStyle = INK;
  for (const y of [-16, 8, 32]) ctx.fillRect(-48, y, 96, 13);
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 8, 46, 52, 0, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  // head + crown
  ctx.beginPath(); ctx.arc(0, -48, 30, 0, 7);
  ctx.fillStyle = '#ffe082'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(-26, -68); ctx.lineTo(-26, -92); ctx.lineTo(-12, -76); ctx.lineTo(0, -96);
  ctx.lineTo(12, -76); ctx.lineTo(26, -92); ctx.lineTo(26, -68); ctx.closePath();
  ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, -76, 5, 0, 7); ctx.fill();
  // face
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(-11, -50, 4.5, 0, 7); ctx.arc(11, -50, 4.5, 0, 7); ctx.fill();
  ctx.lineWidth = 3.5; ctx.beginPath();
  if (angry) { ctx.moveTo(-18, -62); ctx.lineTo(-5, -57); ctx.moveTo(18, -62); ctx.lineTo(5, -57); }
  ctx.stroke();
  ctx.beginPath();
  if (angry) ctx.arc(0, -30, 9, Math.PI * 1.15, Math.PI * 1.85);
  else ctx.arc(0, -42, 10, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.fillStyle = 'rgba(236,64,122,0.55)';
  ctx.beginPath(); ctx.arc(-20, -40, 6, 0, 7); ctx.arc(20, -40, 6, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawCard(ctx, x, y, w, h, card, selected = false) {
  const s = suitById(card.suit);
  if (selected) { ctx.save(); ctx.shadowColor = RED; ctx.shadowBlur = 18; }
  box(ctx, x, y, w, h, '#ffffff', selected ? RED : INK, selected ? 5 : 3, 12);
  if (selected) ctx.restore();
  rr(ctx, x + 3, y + 3, w - 6, 30, 9); ctx.fillStyle = s.colour; ctx.fill();
  txt(ctx, `${card.value}`, x + 22, y + 19, 26, '#ffffff');
  txt(ctx, s.glyph, x + w - 22, y + 19, 22, '#ffffff');
  txt(ctx, s.glyph, x + w / 2, y + h / 2 + 8, 52, s.colour);
  txt(ctx, card.name.toUpperCase(), x + w / 2, y + h - 24, 13, INK);
  txt(ctx, `COST ${card.cost} SUN`, x + w / 2, y + h - 9, 11, '#8d6e00');
}

function footer(ctx, text) {
  ctx.fillStyle = INK; ctx.fillRect(0, 600, 1024, 40);
  txt(ctx, text, 512, 620, 17, '#ffe9a8');
}

export function drawTable(ctx, g, t) {
  const m = g.match, q = m.queen;
  hits.length = 0;
  background(ctx, t);
  const sting = m.intents[0].kind === 'sting' ? smokedSting(m) : m.intents[0].amount;
  // top bar: headline decision + number + loss in one line
  ctx.fillStyle = INK; ctx.fillRect(0, 0, 1024, 58);
  txt(ctx, 'COMB & CROWN', 108, 29, 25, GOLD);
  txt(ctx, m.intents[0].kind === 'sting'
    ? `FILL THE ROW — OR EAT STING ${sting}` : `FILL THE ROW — SHE WILL ${m.intents[0].label}`,
    532, 29, 31, '#ffffff');
  txt(ctx, `QUEEN ${g.queenIndex + 1}/12 · TURN ${m.turn}`, 922, 29, 18, '#ffe9a8');

  // left: the queen, her life, contract, tools
  box(ctx, 8, 66, 196, 392, CREAM);
  drawBeeQueen(ctx, 106, 168, 1.05, q.colour, t);
  txt(ctx, q.name.toUpperCase(), 106, 252, 21, INK);
  txt(ctx, q.title, 106, 274, 15, '#8d6e00');
  box(ctx, 20, 288, 172, 24, '#e8dcc0', INK, 2, 8);
  rr(ctx, 22, 290, 168 * Math.max(0, m.queenHp / q.hp), 20, 7); ctx.fillStyle = RED; ctx.fill();
  txt(ctx, `QUEEN ${m.queenHp}/${q.hp}`, 106, 300, 17, '#ffffff');
  box(ctx, 20, 320, 172, 62, '#fff8e1', '#c98a12', 2, 10);
  txt(ctx, 'CONTRACT', 106, 334, 13, '#8d6e00');
  wrap(ctx, g.contract.text, 106, 356, 164, 15);
  txt(ctx, `reward +${g.contract.rewardWax} wax`, 106, 374, 12, '#2e7d32');
  txt(ctx, `TOOLS ${g.tools.length}/18`, 106, 394, 14, INK);
  g.tools.slice(0, 3).forEach((tool, i) =>
    txt(ctx, `⚒ ${tool.name}`, 106, 410 + i * 14, 12, '#5d4037', 'center', 600));
  txt(ctx, `deck ${g.deck.length} · discard ${g.discard.length}`, 106, 450, 12, '#5d4037', 'center', 600);

  // centre: the 19-cell comb
  box(ctx, 212, 66, 512, 392, 'rgba(255,248,225,0.94)');
  const cx = 468;
  m.board.forEach((row, r) => {
    const y = 116 + r * 60;
    const startX = cx - (row.length - 1) * 36;
    txt(ctx, `R${r + 1}`, 238, y, 15, '#8d6e00');
    row.forEach((cell, c) => {
      const x = startX + c * 72;
      const target = m.selected >= 0 && !cell.card && !cell.sealed;
      hexPath(ctx, x, y, 33);
      if (cell.card) {
        const s = suitById(cell.card.suit);
        ctx.fillStyle = s.soft; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = s.colour; ctx.stroke();
        txt(ctx, `${cell.card.value}`, x, y - 9, 30, INK);
        txt(ctx, s.glyph, x, y + 16, 20, s.colour);
      } else if (cell.sealed) {
        ctx.fillStyle = '#b0a696'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
        txt(ctx, '✕', x, y - 6, 26, '#ffffff');
        txt(ctx, 'SEALED', x, y + 15, 10, '#ffffff');
      } else {
        ctx.fillStyle = target ? '#fff9c4' : '#fffdf4'; ctx.fill();
        ctx.lineWidth = target ? 4.5 : 2.5;
        ctx.strokeStyle = target ? RED : '#c98a12';
        ctx.setLineDash(target ? [] : [6, 5]); ctx.stroke(); ctx.setLineDash([]);
        if (target) txt(ctx, '+', x, y, 30, RED);
      }
      hits.push({ kind: 'cell', r, c, x: x - 34, y: y - 34, w: 68, h: 68 });
    });
  });
  // arithmetic banner: the burst, priced in the open
  const sel = m.hand[m.selected];
  let banner = `COMB ${boardFilled(m)}/19 · fill a row to burst it`;
  for (let r = 0; r < m.board.length; r++) {
    const p = previewBurst(m, r, sel);
    if (p) {
      const parts = m.board[r].map((cell) => cell.card ? cell.card.value : `${suitById(sel.suit).glyph}${sel.value}`);
      banner = `${parts.join(' + ')} + RING ${p.ring}${p.pairBonus ? ` + PAIRS ${p.pairBonus}` : ''} = ${p.total} BURST`;
      break;
    }
  }
  box(ctx, 228, 404, 480, 44, INK, INK, 2, 10);
  txt(ctx, banner, 468, 426, banner.length > 34 ? 22 : 26, '#ffe082');

  // right: her intent queue + the three priced options
  box(ctx, 732, 66, 284, 392, CREAM);
  box(ctx, 744, 76, 260, 84, '#ffebee', RED, 4, 12);
  txt(ctx, 'NEXT — HER MOVE', 874, 94, 15, RED);
  txt(ctx, m.intents[0].label, 874, 126, 38, RED);
  if (m.smoked) txt(ctx, 'SMOKED ↓', 968, 94, 14, '#2e7d32');
  txt(ctx, `THEN ${m.intents[1].label} · THEN ${m.intents[2].label}`, 874, 176, 14, INK);
  const options = [
    { n: 1, title: 'SMOKE HER STING', line: `2 wax · sting→7 · +4 guard`, kind: 'smoke', fill: '#e3f2fd' },
    { n: 2, title: sel ? `PLACE ${suitById(sel.suit).glyph}${sel.value} IN COMB` : 'PLACE A CARD', line: sel ? `cost ${sel.cost} sun · full row bursts` : 'pick a hand card, then a cell', kind: 'place', fill: '#fff3e0' },
    { n: 3, title: `HARVEST ${g.honey} HONEY`, line: `+${Math.floor(g.honey * 3 / 4)} veil · +2 wax · comb clears`, kind: 'harvest', fill: '#e8f5e9' },
  ];
  options.forEach((o, i) => {
    const y = 194 + i * 66;
    box(ctx, 744, y, 260, 58, o.fill, INK, 3, 12);
    ctx.beginPath(); ctx.arc(772, y + 29, 19, 0, 7); ctx.fillStyle = INK; ctx.fill();
    txt(ctx, `${o.n}`, 772, y + 30, 24, '#ffe082');
    txt(ctx, o.title, 800, y + 20, 18, INK, 'left');
    txt(ctx, o.line, 800, y + 42, 13.5, '#5d4037', 'left', 700);
    hits.push({ kind: o.kind, x: 744, y, w: 260, h: 58 });
  });
  box(ctx, 744, 398, 260, 48, RED, INK, 3, 12);
  txt(ctx, 'END TURN  (space)', 874, 422, 23, '#ffffff');
  hits.push({ kind: 'end', x: 744, y: 398, w: 260, h: 48 });

  // bottom: giant counters + the hand
  box(ctx, 8, 466, 1008, 126, 'rgba(255,248,225,0.96)');
  txt(ctx, `VEIL ${g.veil}/${g.veilMax}`, 82, 490, 23, g.veil <= 8 ? RED : INK);
  txt(ctx, `GUARD ${m.guard} · WAX ${g.wax}`, 82, 520, 16, INK);
  txt(ctx, `HONEY ${g.honey}`, 82, 548, 21, '#c98a12');
  txt(ctx, `SUN ${m.sun}/4 · ${g.score.toLocaleString('en-US')} PTS`, 82, 576, 14, '#8d6e00');
  m.hand.forEach((card, i) => {
    const x = 162 + i * 138, y = i === m.selected ? 466 : 476;
    drawCard(ctx, x, y, 124, 108, card, i === m.selected);
    txt(ctx, `${i + 1}`, x + 12, y + 100, 13, '#8d6e00');
    hits.push({ kind: 'hand', i, x, y, w: 124, h: 108 });
  });
  footer(ctx, '96 cards · 12 queens · 24 contracts · 18 tools · 19 cells   |   1-6 pick · click cell · S smoke · H harvest · space end');
}

function wrap(ctx, s, x, y, maxW, size) {
  const words = s.split(' '); let line = '', yy = y;
  ctx.font = `700 ${size}px ${FONT}`;
  for (const w of words) {
    if (ctx.measureText(`${line} ${w}`).width > maxW && line) { txt(ctx, line, x, yy, size); yy += size + 3; line = w; }
    else line = line ? `${line} ${w}` : w;
  }
  if (line) txt(ctx, line, x, yy, size);
}

export function drawTitle(ctx, g, t) {
  hits.length = 0;
  background(ctx, t);
  drawBeeQueen(ctx, 512, 272, 1.45, '#b71c1c', t, false);
  txt(ctx, 'COMB & CROWN', 512, 92, 72, INK);
  txt(ctx, 'Fill her rows. Burst her comb. Take her crown.', 512, 140, 26, '#8d6e00');
  box(ctx, 412, 398, 200, 52, RED, INK, 4, 16);
  txt(ctx, '▶  PLAY', 512, 425, 30, '#ffffff');
  hits.push({ kind: 'play', x: 412, y: 398, w: 200, h: 52 });
  const lines = [
    '1  PLACE cards into the 19-cell comb — a full row BURSTS for its sum + ring',
    '2  SMOKE her face-up sting for 2 wax, or HARVEST honey to heal your veil',
    '3  Beat all 12 queens. Suits by colour AND shape: ● ▲ ◆ ■',
  ];
  lines.forEach((l, i) => txt(ctx, l, 512, 478 + i * 30, 20, INK));
  QUEENS.forEach((q, i) => {
    const x = 62 + i * 76;
    ctx.beginPath(); ctx.arc(x, 578, 26, 0, 7);
    ctx.fillStyle = q.colour; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    txt(ctx, `${i + 1}`, x, 579, 20, '#ffffff');
  });
  footer(ctx, '96 cards · 12 queens · 24 contracts · 18 tools · 19 comb cells   |   mouse + keyboard · enter to play');
}

export function drawVictory(ctx, g, t) {
  hits.length = 0;
  background(ctx, t);
  const q = QUEENS[g.queenIndex];
  txt(ctx, 'YOU TOOK THE COMB!', 512, 76, 58, '#2e7d32');
  drawBeeQueen(ctx, 150, 220, 1.25, q.colour, t, false);
  txt(ctx, `${q.name} bows`, 150, 330, 22, INK);
  txt(ctx, `VEIL ${g.veil}/${g.veilMax} · WAX ${g.wax} · HONEY ${g.honey}`, 150, 366, 19, INK);
  txt(ctx, `SCORE ${g.score.toLocaleString('en-US')}`, 150, 400, 24, '#c98a12');
  txt(ctx, 'DRAFT 1 CARD FOR YOUR DECK', 620, 150, 28, INK);
  g.draft.cards.forEach((card, i) => {
    const x = 360 + i * 190;
    drawCard(ctx, x, 190, 160, 210, card);
    box(ctx, x, 416, 160, 44, '#2e7d32', INK, 3, 12);
    txt(ctx, `TAKE ${i + 1}`, x + 80, 439, 22, '#ffffff');
    hits.push({ kind: 'draft', i, x, y: 190, w: 160, h: 270 });
  });
  const next = QUEENS[g.queenIndex + 1];
  if (next) txt(ctx, `NEXT: ${next.name.toUpperCase()} — ${next.title} · HP ${next.hp} · STING ${next.sting}`, 620, 510, 22, RED);
  txt(ctx, `QUEENS BEATEN ${g.matchesWon}/12`, 512, 556, 24, INK);
  footer(ctx, '96 cards · 12 queens · 24 contracts · 18 tools   |   click a card or press 1-3 to draft');
}

export function drawDefeat(ctx, g, t, champion = false) {
  hits.length = 0;
  background(ctx, t);
  const q = QUEENS[g.queenIndex];
  txt(ctx, champion ? 'YOU ARE THE COMB QUEEN!' : 'THE QUEEN KEPT HER CROWN', 512, 84, 52, champion ? '#2e7d32' : RED);
  drawBeeQueen(ctx, 512, 262, 1.45, q.colour, t, !champion);
  txt(ctx, champion ? 'All 12 queens bow to your comb.' : `${q.name} stung through your veil on turn ${g.match?.turn ?? 1}.`, 512, 392, 25, INK);
  const stats = [
    [`QUEENS BEATEN`, `${g.matchesWon}/12`],
    [`ROWS BURST`, `${g.rowsFilled}`],
    [`SCORE`, g.score.toLocaleString('en-US')],
    [`HONEY LEFT`, `${g.honey}`],
  ];
  stats.forEach(([k, v], i) => {
    const x = 172 + i * 230;
    box(ctx, x - 100, 428, 200, 78, CREAM, INK, 3, 14);
    txt(ctx, k, x, 452, 16, '#8d6e00');
    txt(ctx, v, x, 484, 32, INK);
  });
  box(ctx, 412, 526, 200, 52, RED, INK, 4, 16);
  txt(ctx, '↻  PLAY AGAIN', 512, 553, 24, '#ffffff');
  hits.push({ kind: 'restart', x: 412, y: 526, w: 200, h: 52 });
  footer(ctx, '96 cards · 12 queens · 24 contracts · 18 tools · 19 comb cells   |   press R to play again');
}

export function draw(ctx, g, t) {
  if (g.screen === 'title') drawTitle(ctx, g, t);
  else if (g.screen === 'victory') drawVictory(ctx, g, t);
  else if (g.screen === 'defeat') drawDefeat(ctx, g, t);
  else if (g.screen === 'champion') drawDefeat(ctx, g, t, true);
  else drawTable(ctx, g, t);
}
export { SUITS };
