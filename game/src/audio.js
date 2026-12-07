// Tiny synthesized sound effects for The Last Light of Gull Rock.
// WebAudio oscillators only: no audio files, no network, nothing to load.
// Every effect is a short blip or two, created on first user gesture.

let audioContext = null;

function context() {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  } catch {
    return null;
  }
  return audioContext;
}

/** Play one soft tone. */
function tone(freq, startIn, length, type, volume) {
  const ctx = context();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ctx.currentTime + startIn;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

/** Named effects used by the game. `name` comes from state.interact. */
export function playSound(name) {
  switch (name) {
    case 'click':
      tone(660, 0, 0.07, 'sine', 0.12);
      break;
    case 'pickup':
      tone(523, 0, 0.09, 'triangle', 0.16);
      tone(784, 0.08, 0.12, 'triangle', 0.16);
      break;
    case 'unlock':
      tone(330, 0, 0.08, 'square', 0.08);
      tone(494, 0.09, 0.14, 'square', 0.08);
      break;
    case 'success':
      tone(523, 0, 0.1, 'triangle', 0.16);
      tone(659, 0.09, 0.1, 'triangle', 0.16);
      tone(784, 0.18, 0.18, 'triangle', 0.18);
      break;
    case 'fail':
      tone(220, 0, 0.12, 'sawtooth', 0.05);
      tone(185, 0.1, 0.16, 'sawtooth', 0.05);
      break;
    case 'talk':
      tone(880, 0, 0.06, 'sine', 0.1);
      tone(1174, 0.07, 0.06, 'sine', 0.1);
      tone(988, 0.14, 0.09, 'sine', 0.1);
      break;
    default:
      tone(440, 0, 0.06, 'sine', 0.1);
      break;
  }
}
