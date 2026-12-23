import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { cdict } from "@/lib/contact-i18n";
export default async function Inbox() {
  const user = await requireUser();
  const t = await cdict();
  const list = await db.conversation.findMany({
    where: { vehicle: { userId: user.id } }, include: { vehicle: true }, orderBy: { updatedAt: "desc" }, take: 100,
  });
  return (
    <div className="grid gap-4">
      <h1>{t.inbox}</h1>
      {!list.length && <p>{t.empty}</p>}
      {list.map((c) => (
        <Link key={c.id} href={`/messages/${c.id}`} className="plate"><div className="body">
          <strong>{c.unread && `● ${t.fresh}: `}{c.vehicle.nickname}</strong><span>{t.reasons[c.reason]}</span>
        </div></Link>
      ))}
    </div>
  );
}
