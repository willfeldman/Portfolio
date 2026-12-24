// Small synthesized sounds. Only call these from something the visitor pressed.
let ctx: AudioContext | null = null;

export function audio() {
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function tone(freqs: number[], { at = 0, length = 0.15, gain = 0.08, type = "sine" as OscillatorType } = {}) {
  const a = audio(), t = a.currentTime + at, g = a.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.006);
  g.gain.setValueAtTime(gain, t + Math.max(0.01, length - 0.03));
  g.gain.linearRampToValueAtTime(0, t + length);
  g.connect(a.destination);
  for (const f of freqs) {
    const o = a.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.connect(g);
    o.start(t);
    o.stop(t + length + 0.02);
  }
}

export function noise({ at = 0, length = 0.08, gain = 0.1, from = 4000, type = "highpass" as BiquadFilterType } = {}) {
  const a = audio(), t = a.currentTime + at;
  const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * length), a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = buffer;
  f.type = type;
  f.frequency.value = from;
  g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t);
}
