import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { vdict } from "@/lib/vehicle-i18n";
import VehicleForm from "../VehicleForm";
import { cdict } from "@/lib/contact-i18n";
import { pause, pauseFor, setCalls, setMessages, unblockAll } from "../../contact-actions";
import Icon from "../../Icon";
import { setQrActive, setShowModel } from "../actions";
// "/vehicles/new" is handled here too.
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const t = await vdict();
  const { id } = await params;
  if (id === "new") return <VehicleForm id={null} initial={{}} t={t} title={t.add} />;
  const v = await db.vehicle.findFirst({ where: { id, userId: user.id } });
  if (!v) notFound();
  const c = await cdict();
  const blocked = await db.block.count({ where: { vehicleId: v.id } });
  const paused = v.pausedUntil && v.pausedUntil > new Date() ? v.pausedUntil : null;
  const qr = `/vehicles/${v.id}/qr`;
  return (
    <div className="grid gap-4">
      <Link href="/vehicles">‹ {t.back}</Link>
      {(await searchParams).saved && <p role="status" className="ok">{t.saved}</p>}
      <div className="plate"><div className="grid gap-2 justify-items-center p-4 text-center">
        <h1>{v.nickname}</h1>
        <p className="muted">{v.manufacturer} {v.model}{v.registration && `, ${v.registration}`}</p>
        <img src={`${qr}?format=png`} alt="QR" width={220} height={220} className={v.qrActive ? "" : "opacity-30"} />
      </div></div>
      <a href={`${qr}?format=pdf`} className="btn"><Icon name="download" /> {t.pdf}</a>
      <a href={`${qr}?format=png`} className="btn secondary">{t.png}</a>
      <p className="muted">{t.printHelp}</p>
      <div className="card grid gap-4">
        <form action={setQrActive.bind(null, v.id, !v.qrActive)} className="row">
          <span className="grow">{v.qrActive ? t.qrOn : t.qrOff}</span>
          <button role="switch" aria-checked={v.qrActive} aria-label={v.qrActive ? t.turnOff : t.turnOn} className="switch" />
        </form>
        <form action={setShowModel.bind(null, v.id, !v.showModel)} className="row">
          <span className="grow">{v.showModel ? t.modelShown : t.modelHidden}</span>
          <button role="switch" aria-checked={v.showModel} aria-label={v.showModel ? t.hideModel : t.showModel} className="switch" />
        </form>
      </div>
      <div className="card grid gap-4">
        <h2>{c.contact}</h2>
        <form action={setMessages.bind(null, v.id, !v.allowMessages)} className="row">
          <span className="grow">{c.allowMessages}</span>
          <button role="switch" aria-checked={v.allowMessages} aria-label={c.allowMessages} className="switch" />
        </form>
        <form action={setCalls.bind(null, v.id, !v.allowCalls)} className="row">
          <span className="grow">{c.allowCalls}</span>
          <button role="switch" aria-checked={v.allowCalls} aria-label={c.allowCalls} className="switch" />
        </form>
        {paused ? (
          <form action={pause.bind(null, v.id, 0)} className="grid gap-2">
            <p>{c.pausedUntil} {paused.toLocaleString("pt-PT", { timeZone: "Europe/Lisbon", dateStyle: "short", timeStyle: "short" })}</p>
            <button className="btn">{c.resumeNow}</button>
          </form>
        ) : (
          <form action={pauseFor.bind(null, v.id)} className="grid gap-2">
            <label>{c.pauseHours}<input name="hours" type="number" inputMode="numeric" min={1} max={168} defaultValue={5} required /></label>
            <button className="btn secondary">{c.pauseButton}</button>
          </form>
        )}
        {blocked > 0 && <form action={unblockAll.bind(null, v.id)}><button className="btn secondary">{c.unblock} ({blocked})</button></form>}
      </div>
      <Link href={`/vehicles/${v.id}/edit`} className="btn secondary">{t.editLink}</Link>
    </div>
  );
}
