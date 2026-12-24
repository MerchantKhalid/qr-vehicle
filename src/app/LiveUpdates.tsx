"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

let audio: AudioContext | undefined;

function beep() {
  if (!audio) return;
  // Two short notes.
  [880, 1175].forEach((freq, i) => {
    const osc = audio!.createOscillator();
    osc.frequency.value = freq;
    osc.connect(audio!.destination);
    osc.start(audio!.currentTime + i * 0.18);
    osc.stop(audio!.currentTime + i * 0.18 + 0.15);
  });
}

export default function LiveUpdates({ count, pt }: { count: number; pt: boolean }) {
  const router = useRouter();
  const last = useRef(count);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(audio?.state === "running");
    const timer = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(timer);
  }, [router]);

  useEffect(() => {
    if (count > last.current) {
  beep();
  navigator.vibrate?.([800, 200, 800, 200, 800]);
}
    last.current = count;
  }, [count]);

  async function enable() {
    audio ??= new AudioContext();
    await audio.resume();
    setReady(true);
    beep();
  }

  return ready ? null : (
    <button type="button" onClick={enable} className="btn secondary">{pt ? "Ativar som" : "Turn on sound"}</button>
  );
}