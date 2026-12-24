// Browser only. The siren is generated here, so there is no audio file to host.
let audio: AudioContext | undefined;
let osc: OscillatorNode | undefined;

/** Call from a tap. Returns true when the browser lets us play sound. */
export async function unlockSound() {
  try {
    // iPhone (Safari 16.4+): play even with the silent switch on.
    const session = (navigator as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = "playback";
    audio ??= new AudioContext();
    // resume() never settles while the browser still blocks sound, so do not wait forever.
    await Promise.race([audio.resume(), new Promise((r) => setTimeout(r, 300))]);
    return audio.state === "running";
  } catch { return false; }
}

/** Two-tone siren. Stops by itself after `seconds`. */
export function startSiren(seconds = 60) {
  if (!audio) return;
  stopSiren();
  const t = audio.currentTime;
  const volume = audio.createGain();
  volume.gain.value = 0.8;
  volume.connect(audio.destination);
  osc = audio.createOscillator();
  osc.type = "square";
  // Scheduled ahead on the audio clock, so a background tab cannot slow it down.
  for (let s = 0; s < seconds; s += 0.4) osc.frequency.setValueAtTime(Math.round(s / 0.4) % 2 ? 740 : 980, t + s);
  osc.connect(volume);
  osc.start();
  osc.stop(t + seconds);
}

export function stopSiren() {
  osc?.stop();
  osc?.disconnect();
  osc = undefined;
}
