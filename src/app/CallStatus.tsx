"use client";
import { useEffect, useState } from "react";
import { callStatus } from "./call-status";

const text = {
  ringing: ["A tocar no telefone do dono…", "Ringing the owner…"],
  connecting: ["O dono atendeu. Atenda o seu telefone.", "The owner answered. Pick up your phone."],
  connected: ["Chamada ligada.", "Connected."],
  ended: ["Chamada terminada.", "Call ended."],
  missed: ["Sem resposta. Envie uma mensagem.", "No answer. Please send a message."],
  failed: ["A chamada não foi ligada. Envie uma mensagem.", "The call did not connect. Please send a message."],
};

export default function CallStatus({ id }: { id: string }) {
  const [status, setStatus] = useState<keyof typeof text>("ringing");
  const [pt, setPt] = useState(true);
  useEffect(() => {
    setPt(document.documentElement.lang.startsWith("pt"));
    setStatus("ringing");
    let timer: ReturnType<typeof setTimeout>;
    let left = 140; // About 7 minutes.
    let live = true;
    async function check() {
      const s = await callStatus(id).catch(() => null);
      if (!live) return;
      if (s) setStatus(s);
      if (!(s === "ended" || s === "missed" || s === "failed") && --left > 0) timer = setTimeout(check, 3000);
    }
    check();
    return () => { live = false; clearTimeout(timer); };
  }, [id]);
  return <p role="status" aria-live="polite" className="card font-bold">{text[status][pt ? 0 : 1]}</p>;
}
