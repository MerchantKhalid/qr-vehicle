import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { dict, getLang } from "@/lib/i18n";
import { cdict } from "@/lib/contact-i18n";
import { vdict } from "@/lib/vehicle-i18n";
import PushButton from "../PushButton";
import LiveUpdates from "../LiveUpdates";
import Icon from "../Icon";
export default async function Dashboard() {
  const user = await requireUser();
  const t = await dict();
  const c = await cdict();
  const v = await vdict();
  const unread = await db.conversation.count({ where: { unread: true, vehicle: { userId: user.id } } });
  const received = await db.message.count({ where: { fromOwner: false, conversation: { vehicle: { userId: user.id } } } });
  const list = await db.vehicle.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" } });
  const pt = (await getLang()) === "pt";
  return (
    <div className="grid gap-4">
      <h1>{t.dashboard}</h1>
      <a href="/messages" className="plate"><div className="row p-4">
        <strong className="text-4xl">{unread}</strong>
        <span className="grow"><strong>{c.inbox}</strong><br /><span className="muted">{pt ? "por ler" : "unread"}</span></span>
        <Icon name="chat" size={28} />
      </div></a>
      <h2>{v.title}</h2>
      {!list.length && <p className="card">{v.none}</p>}
      {list.map((x) => (
        <Link key={x.id} href={`/vehicles/${x.id}`} className="card row no-underline">
          <Icon name="car" size={28} />
          <span className="grow"><strong>{x.nickname}</strong><br /><span className="muted">{x.manufacturer} {x.model}</span></span>
          <span className={x.qrActive ? "ok" : "muted"}>{x.qrActive ? (pt ? "Ativo" : "Active") : (pt ? "Desligado" : "Off")}</span>
        </Link>
      ))}
      <Link href="/vehicles/new" className="btn">+ {v.add}</Link>
      <PushButton pt={pt} />
      <LiveUpdates count={received} pt={pt} />
    </div>
  );
}
