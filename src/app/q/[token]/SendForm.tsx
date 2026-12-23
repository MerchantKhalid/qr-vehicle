"use client";
import { useActionState } from "react";
import { start, type SendState } from "../../msg-actions";
type T = { why: string; reasons: string[]; message: string; send: string; needText: string; limited: string; failed: string };
export default function SendForm({ token, t }: { token: string; t: T }) {
  const [state, run, busy] = useActionState<SendState, FormData>(start.bind(null, token), {});
  return (
    <form action={run} className="grid gap-3">
      <fieldset className="grid gap-2">
        <legend className="mb-2 font-bold">{t.why}</legend>
        {t.reasons.map((r, i) => (
          <label key={i} className="!flex items-center gap-3 rounded border p-3"><input type="radio" name="reason" value={i} required />{r}</label>
        ))}
      </fieldset>
      <label>{t.message}<textarea name="body" maxLength={500} rows={3} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <p role="alert">{state.error && t[state.error as "failed"]}</p>
      <button disabled={busy}>{t.send}</button>
    </form>
  );
}
