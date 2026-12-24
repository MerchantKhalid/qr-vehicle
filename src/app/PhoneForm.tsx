"use client";
import { useActionState, useState } from "react";
import type { CallState } from "./call-actions";
import CallStatus from "./CallStatus";
type Props = { action: (s: CallState, f: FormData) => Promise<CallState>; t: any; button: string; kind: "visitor" | "save" | "confirm"; masked?: boolean; topic?: number };
export default function PhoneForm({ action, t, button, kind, masked, topic }: Props) {
  const [state, run, busy] = useActionState<CallState, FormData>(action, {});
  // Kept in state, so an error does not clear what was typed.
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const good = state.msg === "saved" || state.msg === "calling" || state.msg === "codeSent";
  return (
    <form action={run} className="grid gap-3">
      {kind === "visitor" && <input type="hidden" name="topic" value={topic ?? 5} />}
      <label>{t.phone}<input name="phone" type="tel" required autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
      {kind === "confirm" && <label>{t.code}<input name="code" inputMode="numeric" required maxLength={6} /></label>}
      {kind === "visitor" && (
        <label className="!flex gap-2">
          <input type="checkbox" name="consent" required defaultChecked={consent} onChange={(e) => setConsent(e.target.checked)} />
          {masked ? t.consentCall : t.consentShare}
        </label>
      )}
      <p role="status" className={good ? "ok" : "error"}>{state.msg && !state.call && t[state.msg]}</p>
      {state.call && <CallStatus id={state.call} />}
      <button disabled={busy} className={kind === "visitor" ? undefined : "secondary"}>{button}</button>
    </form>
  );
}
