import ReplyForm from "./ReplyForm";
import type { ReplyState } from "./msg-actions";
type M = { id: string; fromOwner: boolean; body: string; createdAt: Date };
type T = { owner: string; visitor: string; you: string; reply: string; yourReply: string; sent: string; notSent: string; reasons: string[] };
type Props = { messages: M[]; reason: number; t: T; me: "owner" | "visitor"; subtitle?: string; action?: (s: ReplyState, f: FormData) => Promise<ReplyState> };
export default function Thread({ messages, reason, t, me, subtitle, action }: Props) {
  return (
    <div className="grid gap-3">
      <div>
        {subtitle && <p className="muted">{subtitle}</p>}
        <h1>{t.reasons[reason]}</h1>
      </div>
      {/* A message may have no text; the title above already gives the reason. */}
      {messages.map((m) => {
        const mine = m.fromOwner === (me === "owner");
        return (
          <div key={m.id} className={mine ? "bubble mine" : "bubble"}>
            <strong>{mine ? t.you : m.fromOwner ? t.owner : t.visitor}</strong>
            <p className="whitespace-pre-wrap break-words">{m.body || t.reasons[reason]}</p>
            <small className="muted">{m.createdAt.toLocaleString("pt-PT", { timeZone: "Europe/Lisbon", dateStyle: "short", timeStyle: "short" })}</small>
          </div>
        );
      })}
      {action && <ReplyForm action={action} t={t} />}
    </div>
  );
}
