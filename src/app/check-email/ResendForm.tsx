"use client";
import { useActionState, useEffect, useState } from "react";
import { resend, type State } from "../actions";

type Props = { address: string; wait: number; t: Record<string, string>; labels: { resend: string; wait: string; email: string } };

export default function ResendForm({ address, wait, t, labels }: Props) {
  const [state, run, busy] = useActionState<State, FormData>(resend, {});
  const [email, setEmail] = useState(address);
  const [left, setLeft] = useState(wait);
  // A new reply from the server starts the pause again.
  useEffect(() => { if (state.msg === "checkMail") setLeft(60); }, [state]);
  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);
  return (
    <form action={run} className="resend">
      {address
        ? <input type="hidden" name="email" value={address} />
        : <label>{labels.email}<input name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>}
      <p role="status" className={state.msg === "checkMail" ? "ok" : "error"}>{state.msg && t[state.msg]}</p>
      <button type="submit" className="secondary" disabled={busy || left > 0}>
        {left > 0 ? `${labels.wait} ${left} s` : labels.resend}
      </button>
    </form>
  );
}
