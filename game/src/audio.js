// audio.js — tiny synth blips: place, burst, sting, harvest, win. No assets.
let ctx = null;
function tone(freq, dur = 0.12, type = 'sine', gain = 0.06, when = 0) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + when); o.stop(ctx.currentTime + when + dur);
  } catch { /* audio is decoration */ }
}
export const sfx = {
  place: () => tone(520, 0.08, 'triangle'),
  burst: () => { tone(660, 0.14, 'triangle'); tone(880, 0.18, 'triangle', 0.07, 0.09); tone(1320, 0.22, 'sine', 0.06, 0.18); },
  sting: () => tone(160, 0.25, 'sawtooth', 0.05),
  smoke: () => tone(300, 0.2, 'sine', 0.04),
  harvest: () => { tone(740, 0.12, 'sine'); tone(990, 0.16, 'sine', 0.06, 0.1); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.07, i * 0.13)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.25, 'triangle', 0.06, i * 0.16)),
};
