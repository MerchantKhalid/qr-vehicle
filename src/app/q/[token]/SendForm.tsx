"use client";
import { useActionState, useState } from "react";
import { start, type SendState } from "../../msg-actions";
import type { CallState } from "../../call-actions";
import Icon, { type IconName } from "../../Icon";
import PhoneForm from "../../PhoneForm";
const icons: IconName[] = ["block", "parking", "bulb", "bell", "alert", "dots"];
type Props = { messages: boolean; calls: boolean; token: string; t: any; masked: boolean; callAction: (s: CallState, f: FormData) => Promise<CallState> };
export default function SendForm({ messages, calls, token, t, masked, callAction }: Props) {
  const [state, run, busy] = useActionState<SendState, FormData>(start.bind(null, token), {});
  const [reason, setReason] = useState<number>();
  const [body, setBody] = useState("");
  const callLabel = masked ? t.call : t.callback;
  return (
    <>
      {messages && <form action={run} className="grid gap-3">
        <fieldset>
          <legend className="mb-2 font-bold">{t.why}</legend>
          <div className="tiles">
            {(t.short as string[]).map((label, i) => (
              <label key={i} className="tile">
                <Icon name={icons[i]} size={28} />{label}
                <input type="radio" name="reason" value={i} required defaultChecked={reason === i} onChange={() => setReason(i)} />
              </label>
            ))}
          </div>
        </fieldset>
        <label>{t.note}<textarea name="body" maxLength={500} rows={2} value={body} onChange={(e) => setBody(e.target.value)} /></label>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <p role="alert" className="error">{state.error && t[state.error]}</p>
        <button disabled={busy} className="btn">{t.send}</button>
      </form>}
      {calls && <details className="grid gap-3">
        <summary className="btn secondary"><Icon name="phone" /> {callLabel}</summary>
        <div className="plate mt-3"><div className="body">
          <PhoneForm action={callAction} t={t} kind="visitor" masked={masked} button={callLabel} topic={reason} />
        </div></div>
      </details>}
    </>
  );
}
