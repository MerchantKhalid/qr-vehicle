import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { vdict } from "@/lib/vehicle-i18n";
export default async function Vehicles() {
  const user = await requireUser();
  const t = await vdict();
  const list = await db.vehicle.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" } });
  return (
    <div className="grid gap-4">
      <h1>{t.title}</h1>
      <Link href="/vehicles/new">{t.add}</Link>
      {!list.length && <p>{t.none}</p>}
      {list.map((v) => (
        <Link key={v.id} href={`/vehicles/${v.id}`} className="plate"><div className="body">
          <strong>{v.nickname}</strong>
          <span>{t[v.type]}, {v.manufacturer} {v.model}, {v.colour}</span>
          {v.registration && <span>{v.registration}</span>}
        </div></Link>
      ))}
    </div>
  );
}
