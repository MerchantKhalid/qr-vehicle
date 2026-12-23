type M = { id: string; fromOwner: boolean; body: string; createdAt: Date };
type T = { owner: string; visitor: string; reply: string; reasons: string[] };
export default function Thread({ messages, reason, t, action }: { messages: M[]; reason: number; t: T; action?: (f: FormData) => Promise<void> }) {
  return (
    <div className="grid gap-3">
      <h1>{t.reasons[reason]}</h1>
      {messages.map((m) => (
        <div key={m.id} className="rounded border bg-white p-3">
          <strong>{m.fromOwner ? t.owner : t.visitor}</strong>
          <p className="whitespace-pre-wrap break-words">{m.body}</p>
          <small>{m.createdAt.toLocaleString("pt-PT", { timeZone: "Europe/Lisbon" })}</small>
        </div>
      ))}
      {action && (
        <form action={action} className="plate"><div className="body">
          <label>{t.reply}<textarea name="body" required maxLength={500} rows={3} /></label>
          <button>{t.reply}</button>
        </div></form>
      )}
    </div>
  );
}
