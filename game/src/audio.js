// All sound is WebAudio, synthesised here — no audio files, no network.
// The context is created lazily on the first user gesture, so browsers
// that block autoplay before an interaction never complain.

export function createAudio() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(frequency, seconds, type, gainValue, when) {
    const ctx = ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    const start = ctx.currentTime + (when || 0);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.05);
  }

  function cheer(seconds) {
    const ctx = ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      const fade = Math.min(1, i / (ctx.sampleRate * 0.15)) * (1 - i / length);
      data[i] = (Math.random() * 2 - 1) * 0.25 * fade;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900;
    filter.Q.value = 0.6;
    const gain = ctx.createGain();
    gain.gain.value = 0.9;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }

  return {
    click() {
      tone(660, 0.09, 'sine', 0.12);
    },
    kick() {
      tone(140, 0.12, 'sine', 0.22);
      tone(90, 0.1, 'triangle', 0.16, 0.01);
    },
    bounce() {
      tone(220, 0.06, 'sine', 0.07);
    },
    save() {
      tone(392, 0.1, 'triangle', 0.12);
      tone(523, 0.14, 'triangle', 0.12, 0.08);
    },
    whistle(times) {
      for (let i = 0; i < times; i += 1) {
        tone(2350, 0.28, 'square', 0.05, i * 0.38);
        tone(2480, 0.28, 'square', 0.04, i * 0.38 + 0.02);
      }
    },
    goal() {
      const notes = [523, 659, 784, 1047, 784, 1047];
      notes.forEach((note, index) => tone(note, 0.22, 'triangle', 0.13, index * 0.11));
      cheer(1.4);
    },
  };
}
