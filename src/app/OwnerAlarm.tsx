"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { startSiren, stopSiren, unlockSound } from "@/lib/siren";

export type Alert = { at: number; age: number; url: string; vehicle: string };

const SEEN = "alarm-seen";
/** Older messages do not ring, so signing in next morning is quiet. */
const FRESH = 10 * 60_000;
const seen = () => { try { return Number(localStorage.getItem(SEEN)) || 0; } catch { return 0; } };

export default function OwnerAlarm({ alert, pt }: { alert: Alert | null; pt: boolean }) {
  const router = useRouter();
  const path = usePathname();
  const [ack, setAck] = useState<number>();
  const [sound, setSound] = useState(false);
  // Visitor pages stay silent, even when the owner is signed in on that device.
  const visitorPage = path.startsWith("/q/") || path.startsWith("/c/");
  const ringing = !visitorPage && ack !== undefined && alert !== null && alert.age < FRESH && alert.at > ack;

  useEffect(() => {
    setAck(seen());
    // Browsers allow sound only after a tap or key press on the page.
    const unlock = () => { unlockSound().then(setSound); };
    unlock();
    addEventListener("pointerdown", unlock);
    addEventListener("keydown", unlock);
    // Another tab pressed Stop.
    const sync = () => setAck(seen());
    addEventListener("storage", sync);
    // The service worker tells us a push arrived: look now, do not wait for the timer.
    const sw = navigator.serviceWorker;
    const push = (e: MessageEvent) => { if (e.data?.type === "push") router.refresh(); };
    sw?.addEventListener("message", push);
    sw?.startMessages();
    const timer = setInterval(() => router.refresh(), 5000);
    return () => {
      removeEventListener("pointerdown", unlock);
      removeEventListener("keydown", unlock);
      removeEventListener("storage", sync);
      sw?.removeEventListener("message", push);
      clearInterval(timer);
    };
  }, [router]);

  // A newer message (new "at") starts the siren again.
  useEffect(() => {
    if (!ringing || !sound) return;
    startSiren();
    navigator.vibrate?.([800, 200, 800, 200, 800, 200, 800]);
    return () => { stopSiren(); navigator.vibrate?.(0); };
  }, [ringing, sound, alert?.at]);

  function stop() {
    if (!alert) return;
    try { localStorage.setItem(SEEN, String(alert.at)); } catch {}
    setAck(alert.at);
  }

  if (!ringing) return null;
  return (
    <div className="alarm" role="alertdialog" aria-label={pt ? "Alerta de veículo" : "Vehicle alert"}>
      <strong>🚨 {pt ? "Alguém está a contactá-lo sobre" : "Someone is contacting you about"} {alert.vehicle}</strong>
      {!sound && <span>{pt ? "Toque no ecrã para ouvir o alarme." : "Tap the screen to hear the alarm."}</span>}
      <a href={alert.url} onClick={stop} className="btn">{pt ? "Abrir mensagem" : "Open message"}</a>
      <button type="button" onClick={stop} className="btn secondary">{pt ? "Parar alarme" : "Stop alarm"}</button>
    </div>
  );
}
