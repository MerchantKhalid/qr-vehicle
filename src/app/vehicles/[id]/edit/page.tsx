import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { vdict } from "@/lib/vehicle-i18n";
import VehicleForm from "../../VehicleForm";
import { deleteVehicle } from "../../actions";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const t = await vdict();
  const { id } = await params;
  const v = await db.vehicle.findFirst({ where: { id, userId: user.id } });
  if (!v) notFound();
  const initial = { type: v.type, nickname: v.nickname, manufacturer: v.manufacturer, model: v.model, colour: v.colour, registration: v.registration ?? "" };
  return (
    <div className="grid gap-6">
      <Link href={`/vehicles/${v.id}`}>‹ {v.nickname}</Link>
      <VehicleForm id={v.id} initial={initial} t={t} title={t.edit} />
      <form action={deleteVehicle.bind(null, v.id)} className="grid gap-2">
        <label className="!flex gap-2"><input type="checkbox" name="confirm" required />{t.confirm}</label>
        <button className="btn danger">{t.del}</button>
      </form>
    </div>
  );
}
