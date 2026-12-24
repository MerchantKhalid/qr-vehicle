"use client";
import { useEffect, useState } from "react";
import { deletePush, savePush } from "./push-actions";

export default function PushButton({ pt }: { pt: boolean }) {
  const [on, setOn] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    navigator.serviceWorker?.getRegistration().then(async (r) => setOn(Boolean(await r?.pushManager?.getSubscription())));
  }, []);

  async function toggle() {
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window))
        return setNote(pt ? "iPhone: Partilhar → Adicionar ao ecrã principal e abra a app a partir daí." : "iPhone: Share → Add to Home Screen, then open the app from there.");
      await navigator.serviceWorker.register("/sw.js");
      const reg = await navigator.serviceWorker.ready;
      const current = await reg.pushManager.getSubscription();
      if (on && current) {
        await deletePush(current.endpoint);
        await current.unsubscribe();
        setOn(false);
        return setNote("");
      }
      if ((await Notification.requestPermission()) !== "granted")
        return setNote(pt ? "Notificações bloqueadas nas definições do navegador." : "Notifications are blocked in your browser settings.");
      const sub = current ?? (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      }));
      await savePush(sub.toJSON());
      setOn(true);
      setNote("");
    } catch (e) {
      console.error(e);
      setNote(pt ? "Não foi possível alterar os alertas." : "Could not change alerts.");
    }
  }

  return (<>
    <button type="button" className="btn secondary" onClick={toggle}>{on ? (pt ? "Desativar alertas" : "Turn off alerts") : (pt ? "Ativar alertas" : "Turn on alerts")}</button>
    {note && <p role="alert">{note}</p>}
  </>);
}