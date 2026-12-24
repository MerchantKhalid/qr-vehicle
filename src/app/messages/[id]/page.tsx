import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { cdict } from "@/lib/contact-i18n";
import { block, ownerReply } from "../../msg-actions";
import { reportByOwner } from "../../admin-actions";
import Thread from "../../Thread";
import AutoRefresh from "../../AutoRefresh";
export default async function Page({ params, searchParams }: { searchParams: Promise<{ reported?: string }>; params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const c = await db.conversation.findFirst({
    where: { id: (await params).id, vehicle: { userId: user.id } },
    include: { messages: { orderBy: { createdAt: "asc" } }, vehicle: true },
  });
  if (!c) notFound();
  // Keep updatedAt, so reading does not reorder the inbox.
  if (c.unread) await db.conversation.update({ where: { id: c.id }, data: { unread: false, updatedAt: c.updatedAt } });
  const t = await cdict();
  const { reported } = await searchParams;
  return (
    <div className="grid gap-4">
      {!c.blocked && <AutoRefresh />}
      <Thread me="owner" subtitle={c.vehicle.nickname} messages={c.messages} reason={c.reason} t={t} action={c.blocked ? undefined : ownerReply.bind(null, c.id)} />
      <form action={block.bind(null, c.id)}><button className="btn secondary" disabled={c.blocked}>{c.blocked ? t.closed : t.block}</button></form>
      <form action={reportByOwner.bind(null, c.id)}><button className="underline muted" disabled={Boolean(reported)}>{reported ? t.reported : t.report}</button></form>
    </div>
  );
}
