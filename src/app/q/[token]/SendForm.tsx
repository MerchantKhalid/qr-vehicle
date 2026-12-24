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
  // Which of the two options is open. With only one allowed, there is nothing to choose.
  const [mode, setMode] = useState<"message" | "call">(messages ? "message" : "call");
  const tab = "grid justify-items-center gap-1 rounded-xl border-2 border-gray-400 bg-white p-3 font-bold cursor-pointer aria-pressed:border-blue-800 aria-pressed:bg-blue-50 aria-pressed:text-blue-800";
  return (
    <>
      {messages && calls && <div className="grid grid-cols-2 gap-2">
        <button type="button" className={tab} aria-pressed={mode === "message"} onClick={() => setMode("message")}><Icon name="chat" size={28} />{t.inbox}</button>
        <button type="button" className={tab} aria-pressed={mode === "call"} onClick={() => setMode("call")}><Icon name="phone" size={28} />{callLabel}</button>
      </div>}
      {messages && <form action={run} className="grid gap-3" hidden={mode !== "message"}>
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
      {calls && <div className="plate" hidden={mode !== "call"}><div className="body">
        <PhoneForm action={callAction} t={t} kind="visitor" masked={masked} button={callLabel} topic={reason} />
      </div></div>}
    </>
  );
}
