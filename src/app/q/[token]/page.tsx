import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { vdict } from "@/lib/vehicle-i18n";
import { cdict } from "@/lib/contact-i18n";
import { contactByPhone } from "../../call-actions";
import { callsEnabled } from "@/lib/voice";
import SendForm from "./SendForm";
export const metadata = { robots: { index: false, follow: false } };
export default async function Contact({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  // Select only what a visitor may see.
  const v = await db.vehicle.findUnique({
    where: { qrToken: token },
    select: { type: true, manufacturer: true, model: true, qrActive: true, showModel: true, user: { select: { phone: true } } },
  });
  if (!v) notFound();
  const masked = callsEnabled() && Boolean(v.user.phone);
  const t = await vdict();
  const c = await cdict();
  if (!v.qrActive) return <div className="plate"><div className="body"><h1>{c.off}</h1><p>{c.emergency}</p></div></div>;
  return (
    <div className="grid gap-4">
      <div className="plate"><div className="px-4 py-3">
        <h1>{v.showModel ? `${v.manufacturer} ${v.model}` : t[v.type]}</h1>
        <p className="muted">{c.privacy}</p>
      </div></div>
      <SendForm token={token} t={c} masked={masked} callAction={contactByPhone.bind(null, token)} />
      <p className="muted">{c.emergency}</p>
    </div>
  );
}
