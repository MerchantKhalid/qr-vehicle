import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { vdict } from "@/lib/vehicle-i18n";
import VehicleForm from "../VehicleForm";
import { deleteVehicle, setQrActive, setShowModel } from "../actions";
// "/vehicles/new" is handled here too.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const t = await vdict();
  const { id } = await params;
  if (id === "new") return <VehicleForm id={null} initial={{}} t={t} title={t.add} />;
  const v = await db.vehicle.findFirst({ where: { id, userId: user.id } });
  if (!v) notFound();
  const initial = { type: v.type, nickname: v.nickname, manufacturer: v.manufacturer, model: v.model, colour: v.colour, registration: v.registration ?? "" };
  return (
    <div className="grid gap-6">
      <VehicleForm id={v.id} initial={initial} t={t} title={t.edit} />
      <section className="grid gap-2">
        <strong>{v.qrActive ? t.qrOn : t.qrOff}</strong>
        <a href={`/vehicles/${v.id}/qr?format=png`}>{t.png}</a>
        <a href={`/vehicles/${v.id}/qr?format=pdf`}>{t.pdf}</a>
        <form action={setQrActive.bind(null, v.id, !v.qrActive)}><button className="underline">{v.qrActive ? t.turnOff : t.turnOn}</button></form>
        <p>{v.showModel ? t.modelShown : t.modelHidden}</p>
        <form action={setShowModel.bind(null, v.id, !v.showModel)}><button className="underline">{v.showModel ? t.hideModel : t.showModel}</button></form>
      </section>
      <form action={deleteVehicle.bind(null, v.id)} className="grid gap-2">
        <label className="!flex"><input type="checkbox" name="confirm" required />{t.confirm}</label>
        <button className="underline">{t.del}</button>
      </form>
    </div>
  );
}
