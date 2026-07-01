// Dynamic vintage sound effects generated via Web Audio API
// This ensures no external audio assets are required and works offline.

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    // Standard audio context
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

// Countdown beep: a warm retro synth beep
export function playBeep(pitch: number = 880, duration: number = 0.12): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  // Resume context if suspended (browser security policy)
  if (ctx.state === "suspended") {
    ctx.resume();
  }

  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(pitch, ctx.currentTime);

  // Smooth volume envelope to prevent pops
  gainNode.gain.setValueAtTime(0, ctx.currentTime);
  gainNode.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.02);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
}

// Vintage mechanical shutter click:
// Simulates mirror flip (noise burst), shutter curtains (filtered noise + pitch drop)
export function playShutter(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === "suspended") {
    ctx.resume();
  }

  const now = ctx.currentTime;

  // Create white noise buffer
  const bufferSize = ctx.sampleRate * 0.25; // 0.25 seconds of sound
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  // Noise source
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  // Filter to make the noise sound more mechanical
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1000, now);
  filter.frequency.exponentialRampToValueAtTime(200, now + 0.15);
  filter.Q.setValueAtTime(3, now);

  // Envelope for mechanical double click (shutter open & close)
  const gainNode = ctx.createGain();
  gainNode.gain.setValueAtTime(0, now);
  
  // First click (shutter opening)
  gainNode.gain.linearRampToValueAtTime(0.5, now + 0.01);
  gainNode.gain.exponentialRampToValueAtTime(0.05, now + 0.04);
  
  // Shutter hold noise
  gainNode.gain.setValueAtTime(0.05, now + 0.04);
  gainNode.gain.linearRampToValueAtTime(0.1, now + 0.06);

  // Second click (shutter closing)
  gainNode.gain.linearRampToValueAtTime(0.6, now + 0.07);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

  // Metal spring ring (oscillator)
  const metallicRing = ctx.createOscillator();
  const ringGain = ctx.createGain();
  metallicRing.type = "triangle";
  metallicRing.frequency.setValueAtTime(600, now);
  metallicRing.frequency.exponentialRampToValueAtTime(150, now + 0.12);

  ringGain.gain.setValueAtTime(0, now);
  ringGain.gain.linearRampToValueAtTime(0.15, now + 0.07); // trigger on closing
  ringGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

  // Connections
  noise.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);

  metallicRing.connect(ringGain);
  ringGain.connect(ctx.destination);

  // Start & Stop
  noise.start(now);
  noise.stop(now + 0.25);

  metallicRing.start(now);
  metallicRing.stop(now + 0.25);
}

// Sparkle sound: for completion
export function playSparkle(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === "suspended") {
    ctx.resume();
  }

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6

  notes.forEach((freq, idx) => {
    const time = now + idx * 0.08;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);

    gainNode.gain.setValueAtTime(0, time);
    gainNode.gain.linearRampToValueAtTime(0.15, time + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, time + 0.35);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(time);
    osc.stop(time + 0.4);
  });
}
