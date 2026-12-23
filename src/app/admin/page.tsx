import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { adminQr, resolve, suspend } from "../admin-actions";
const Act = ({ a, label }: { a: () => Promise<void>; label: string }) => <form action={a}><button className="underline">{label}</button></form>;
export default async function Admin() {
  if ((await requireUser()).role !== "ADMIN") notFound();
  const [users, vehicles, reports] = await Promise.all([
    db.user.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { _count: { select: { vehicles: true } } } }),
    db.vehicle.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { user: true } }),
    db.report.findMany({ where: { resolvedAt: null }, take: 50, include: { conversation: { include: { messages: true, vehicle: { include: { user: true } } } } } }),
  ]);
  const row = "rounded border bg-white p-3 break-words";
  return (
    <div className="grid gap-3">
      <h1>Abuse reports ({reports.length})</h1>
      {reports.map((r) => (
        <div key={r.id} className={row}>
          <strong>Reported by {r.by}. Owner: {r.conversation.vehicle.user.email}</strong>
          {r.conversation.messages.map((m) => <p key={m.id}>{m.fromOwner ? "Owner" : "Visitor"}: {m.body}</p>)}
          <Act a={resolve.bind(null, r.id)} label="Mark resolved" />
        </div>
      ))}
      <h1>Users</h1>
      {users.map((u) => (
        <div key={u.id} className={row}>
          <p>{u.email} ({u._count.vehicles} vehicles){u.suspendedAt && " SUSPENDED"}</p>
          {u.role !== "ADMIN" && <Act a={suspend.bind(null, u.id, !u.suspendedAt)} label={u.suspendedAt ? "Unsuspend" : "Suspend"} />}
        </div>
      ))}
      <h1>Vehicles and QR codes</h1>
      {vehicles.map((v) => (
        <div key={v.id} className={row}>
          <p>{v.manufacturer} {v.model}, {v.user.email}: QR {v.qrActive ? "on" : "off"}</p>
          <Act a={adminQr.bind(null, v.id, !v.qrActive)} label={v.qrActive ? "Turn QR off" : "Turn QR on"} />
        </div>
      ))}
    </div>
  );
}
