// MOONTERRACE audio: tiny synthesized sounds with WebAudio, no files.
// Water plips, a coin chime, a harvest pop, a soft click.

let ctx = null;

function ac() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur);
}

export function playSound(name) {
  if (name === 'water') {
    tone(520, 0.09, 'sine', 0.06, 0);
    tone(660, 0.09, 'sine', 0.05, 0.07);
    tone(780, 0.12, 'sine', 0.05, 0.14);
  } else if (name === 'harvest') {
    tone(392, 0.1, 'triangle', 0.09, 0);
    tone(523, 0.14, 'triangle', 0.09, 0.08);
  } else if (name === 'coin') {
    tone(988, 0.08, 'sine', 0.07, 0);
    tone(1319, 0.16, 'sine', 0.07, 0.07);
  } else if (name === 'buy') {
    tone(659, 0.08, 'triangle', 0.07, 0);
  } else if (name === 'bad') {
    tone(220, 0.18, 'sawtooth', 0.04, 0);
    tone(185, 0.22, 'sawtooth', 0.04, 0.1);
  } else {
    tone(440, 0.05, 'sine', 0.04, 0);
  }
}
