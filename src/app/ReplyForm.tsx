"use client";
import { useActionState, useEffect, useState } from "react";
import type { ReplyState } from "./msg-actions";
type Props = { action: (s: ReplyState, f: FormData) => Promise<ReplyState>; t: { reply: string; yourReply: string; sent: string; notSent: string } };
export default function ReplyForm({ action, t }: Props) {
  const [state, run, busy] = useActionState<ReplyState, FormData>(action, {});
  const [body, setBody] = useState("");
  // Clear the box only after the message really was sent.
  useEffect(() => { if (state.sent) setBody(""); }, [state]);
  return (
    <form action={run} className="plate"><div className="body">
      <label>{t.yourReply}<textarea name="body" required maxLength={500} rows={3} value={body} onChange={(e) => setBody(e.target.value)} /></label>
      <p role="status" className={state.sent ? "ok" : "error"}>{state.sent === true ? t.sent : state.sent === false ? t.notSent : ""}</p>
      <button disabled={busy}>{t.reply}</button>
    </div></form>
  );
}
