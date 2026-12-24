"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

let audio: AudioContext | undefined;

function beep() {
  if (!audio) return;
  for (let i = 0; i < 30; i++) {
    const osc = audio.createOscillator();
    osc.type = "square";
    osc.frequency.value = i % 2 ? 660 : 990;
    osc.connect(audio.destination);
    osc.start(audio.currentTime + i * 0.3);
    osc.stop(audio.currentTime + i * 0.3 + 0.2);
  }
}

export default function LiveUpdates({ count }: { count: number }) {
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
    <button type="button" onClick={enable} className="underline">🔊 Enable sound / Ativar som</button>
  );
}