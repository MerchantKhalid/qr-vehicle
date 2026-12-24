"use client";
import { useEffect, useState } from "react";
import { deletePush, savePush } from "./push-actions";

export default function PushButton() {
  const [on, setOn] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    navigator.serviceWorker?.getRegistration().then(async (r) => setOn(Boolean(await r?.pushManager?.getSubscription())));
  }, []);

  async function toggle() {
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window))
        return setNote("iPhone: Share → Add to Home Screen, then open the app from there. / Partilhar → Adicionar ao ecrã principal.");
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
        return setNote("Notifications are blocked in your browser settings. / Notificações bloqueadas.");
      const sub = current ?? (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      }));
      await savePush(sub.toJSON());
      setOn(true);
      setNote("");
    } catch (e) {
      console.error(e);
      setNote("Could not change alerts. / Não foi possível alterar os alertas.");
    }
  }

  return (<>
    <button type="button" onClick={toggle}>{on ? "🔕 Turn off alerts / Desativar" : "🔔 Turn on alerts / Ativar alertas"}</button>
    {note && <p role="alert">{note}</p>}
  </>);
}