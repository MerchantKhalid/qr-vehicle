"use client";
import { useActionState, useState } from "react";
import { confirmPhone, savePhone, type CallState } from "./call-actions";

/** Step 1: enter the number. Step 2: enter the code we read out. */
export default function PhoneSetup({ t }: { t: any }) {
  const [sent, send, sending] = useActionState<CallState, FormData>(savePhone, {});
  const [done, confirm, checking] = useActionState<CallState, FormData>(confirmPhone, {});
  const [phone, setPhone] = useState("");
  const state = done.msg ? done : sent;
  const good = state.msg === "saved" || state.msg === "codeSent";
  return (
    <div className="grid gap-3">
      <form action={send} className="grid gap-3">
        <label>{t.phone}<input name="phone" type="tel" required autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
        <button disabled={sending} className="secondary">{t.sendCode}</button>
      </form>
      {sent.msg === "codeSent" && done.msg !== "saved" && (
        <form action={confirm} className="grid gap-3">
          <input type="hidden" name="phone" value={phone} />
          <label>{t.code}<input name="code" inputMode="numeric" autoComplete="one-time-code" required maxLength={6} /></label>
          <button disabled={checking}>{t.confirmCode}</button>
        </form>
      )}
      <p role="status" className={good ? "ok" : "error"}>{state.msg && t[state.msg]}</p>
    </div>
  );
}
