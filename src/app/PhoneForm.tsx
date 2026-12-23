"use client";
import { useActionState } from "react";
import type { CallState } from "./call-actions";
type Props = { action: (s: CallState, f: FormData) => Promise<CallState>; t: any; button: string; kind: "visitor" | "save" | "confirm"; masked?: boolean };
export default function PhoneForm({ action, t, button, kind, masked }: Props) {
  const [state, run, busy] = useActionState<CallState, FormData>(action, {});
  return (
    <form action={run} className="grid gap-3">
      {kind === "visitor" && !masked && (
        <label>{t.why}<select name="topic">{t.reasons.map((r: string, i: number) => <option key={i} value={i}>{r}</option>)}</select></label>
      )}
      <label>{t.phone}<input name="phone" type="tel" required autoComplete="tel" /></label>
      {kind === "confirm" && <label>{t.code}<input name="code" inputMode="numeric" required maxLength={6} /></label>}
      {kind === "visitor" && <label className="!flex gap-2"><input type="checkbox" name="consent" required />{masked ? t.consentCall : t.consentShare}</label>}
      <p role="status">{state.msg && t[state.msg]}</p>
      <button disabled={busy}>{button}</button>
    </form>
  );
}
