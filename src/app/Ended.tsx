/** Takes the place of the reply box once a chat is over. */
export default function Ended({ at, title, lines }: { at: Date | null; title: string; lines: string[] }) {
  const time = at?.toLocaleString("pt-PT", { timeZone: "Europe/Lisbon", dateStyle: "short", timeStyle: "short" });
  return (
    <div className="grid gap-3" role="status">
      {time && <p className="divider">{lines[0]} · {time}</p>}
      <div className="card grid justify-items-center gap-1 text-center">
        <span className="tick" aria-hidden="true">✓</span>
        <h2>{title}</h2>
        {lines.slice(1).map((l) => <p key={l} className="muted">{l}</p>)}
      </div>
    </div>
  );
}
