import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { dict } from "@/lib/i18n";
import { cdict } from "@/lib/contact-i18n";
import { vdict } from "@/lib/vehicle-i18n";
import PushButton from "../PushButton";
import LiveUpdates from "../LiveUpdates";
export default async function Dashboard() {
  const user = await requireUser();
  const t = await dict();
  const c = await cdict();
  const v = await vdict();
  const unread = await db.conversation.count({ where: { unread: true, vehicle: { userId: user.id } } });
  const received = await db.message.count({ where: { fromOwner: false, conversation: { vehicle: { userId: user.id } } } });
  const list = await db.vehicle.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" } });
  return (
    <div className="grid gap-4">
      <h1>{t.dashboard}</h1>
      <PushButton />
      <LiveUpdates count={received} />
      <a href="/messages" className={unread ? "btn" : "btn secondary"}>{`${c.inbox} (${unread})`}</a>
      <h2>{v.title}</h2>
      {!list.length && <p>{v.none}</p>}
      {list.map((x) => (
        <Link key={x.id} href={`/vehicles/${x.id}`} className="plate"><div className="grid gap-1 p-4">
          <strong>{x.nickname}</strong>
          <span className="muted">{x.manufacturer} {x.model}, {x.qrActive ? v.qrOn : v.qrOff}</span>
        </div></Link>
      ))}
      <Link href="/vehicles/new" className="btn secondary">+ {v.add}</Link>
    </div>
  );
}