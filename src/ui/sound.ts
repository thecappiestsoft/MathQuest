// Proste efekty dźwiękowe syntezowane przez Web Audio (bez plików).
let ctx: AudioContext | null = null;
let enabled = true;
export function setSoundEnabled(v: boolean) { enabled = v; }

type Sfx = 'click' | 'correct' | 'wrong' | 'hit' | 'hurt' | 'levelup' | 'victory' | 'defeat' | 'coin' | 'magic';

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.12) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ctx.currentTime + start);
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.05);
}

export function sfx(name: Sfx) {
  if (!enabled) return;
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch { return; }
  switch (name) {
    case 'click': tone(660, 0, 0.06, 'triangle', 0.05); break;
    case 'correct': tone(523, 0, 0.12, 'triangle'); tone(659, 0.08, 0.12, 'triangle'); tone(784, 0.16, 0.2, 'triangle'); break;
    case 'wrong': tone(300, 0, 0.18, 'sawtooth', 0.05); tone(220, 0.12, 0.25, 'sawtooth', 0.05); break;
    case 'hit': tone(180, 0, 0.12, 'square', 0.06); tone(90, 0.04, 0.15, 'square', 0.05); break;
    case 'hurt': tone(140, 0, 0.2, 'sawtooth', 0.06); break;
    case 'levelup': [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.1, 0.25, 'triangle')); break;
    case 'victory': [392, 523, 659, 784, 659, 784].forEach((f, i) => tone(f, i * 0.11, 0.22, 'triangle')); break;
    case 'defeat': [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.3, 'sine')); break;
    case 'coin': tone(988, 0, 0.08, 'square', 0.04); tone(1319, 0.06, 0.15, 'square', 0.04); break;
    case 'magic': [880, 1175, 1568].forEach((f, i) => tone(f, i * 0.05, 0.18, 'sine', 0.06)); break;
  }
}
