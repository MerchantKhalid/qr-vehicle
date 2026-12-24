"use client";
import { useActionState } from "react";
import type { ReplyState } from "./msg-actions";
type Props = { action: (s: ReplyState, f: FormData) => Promise<ReplyState>; replies: string[]; failed: string };
export default function QuickReplies({ action, replies, failed }: Props) {
  const [state, run, busy] = useActionState<ReplyState, FormData>(action, {});
  return (
    <form action={run} className="flex flex-wrap gap-2">
      {replies.map((r) => <button key={r} name="body" value={r} disabled={busy} className="chip">{r}</button>)}
      {state.sent === false && <p role="alert" className="error">{failed}</p>}
    </form>
  );
}
