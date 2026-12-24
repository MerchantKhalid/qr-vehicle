import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { sha } from "@/lib/auth";
import { cdict } from "@/lib/contact-i18n";
import { visitorReply } from "../../msg-actions";
import { reportByVisitor } from "../../admin-actions";
import Thread from "../../Thread";
import AutoRefresh from "../../AutoRefresh";
import CopyLink from "./CopyLink";
export const metadata = { robots: { index: false, follow: false } };
export default async function Page({ params, searchParams }: { searchParams: Promise<{ reported?: string }>; params: Promise<{ token: string }> }) {
  const { token } = await params;
  const c = await db.conversation.findUnique({
    where: { visitorHash: sha(token) },
    include: { messages: { orderBy: { createdAt: "asc" } }, vehicle: { select: { qrActive: true } } },
  });
  if (!c) notFound();
  const t = await cdict();
  const open = !c.blocked && c.vehicle.qrActive;
  const { reported } = await searchParams;
  return (
    <div className="grid gap-4">
      <p>{open ? t.keep : t.closed}</p>
      {open && <CopyLink label={t.copy} done={t.copied} />}
      {open && <AutoRefresh />}
      <Thread me="visitor" messages={c.messages} reason={c.reason} t={t} action={open ? visitorReply.bind(null, token) : undefined} />
      <form action={reportByVisitor.bind(null, token)}>
        <button className="underline muted" disabled={Boolean(reported)}>{reported ? t.reported : t.report}</button>
      </form>
    </div>
  );
}
