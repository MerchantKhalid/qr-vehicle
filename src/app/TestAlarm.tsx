"use client";
import { useState } from "react";
import { startSiren, unlockSound } from "@/lib/siren";

export default function TestAlarm({ pt }: { pt: boolean }) {
  const [failed, setFailed] = useState(false);
  async function test() {
    const ok = await unlockSound();
    if (ok) startSiren(3);
    setFailed(!ok);
  }
  return (<>
    <button type="button" className="btn secondary" onClick={test}>{pt ? "Testar alarme" : "Test alarm"}</button>
    {failed && <p role="alert">{pt ? "Este navegador bloqueou o som." : "This browser blocked the sound."}</p>}
  </>);
}
