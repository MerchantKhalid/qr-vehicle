import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { tidyChats } from "@/lib/tidy";
import { cdict } from "@/lib/contact-i18n";
import AutoRefresh from "../AutoRefresh";
export default async function Inbox() {
  const user = await requireUser();
  const t = await cdict();
  await tidyChats();
  const list = await db.conversation.findMany({
    where: { vehicle: { userId: user.id } },
    include: { vehicle: true, messages: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { updatedAt: "desc" }, take: 100,
  });
  return (
    <div className="grid gap-4">
      <AutoRefresh />
      <h1>{t.inbox}</h1>
      {!list.length && <p>{t.empty}</p>}
      {list.map((c) => (
        <Link key={c.id} href={`/messages/${c.id}`} className="plate"><div className="grid gap-1 p-4">
          <span className="muted">{c.unread && <strong className="text-blue-800">● {t.fresh}: </strong>}{" "}{c.vehicle.nickname}{(c.closedAt || c.blocked) && <span className="tag">{t.ended}</span>}</span>
          <strong>{t.reasons[c.reason]}</strong>
          {c.messages[0]?.body && <span className="muted truncate">{c.messages[0].body}</span>}
        </div></Link>
      ))}
    </div>
  );
}
