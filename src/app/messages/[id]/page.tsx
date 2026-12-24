import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { cdict } from "@/lib/contact-i18n";
import { block, ownerReply, setSolved } from "../../msg-actions";
import { reportByOwner } from "../../admin-actions";
import { keepDays, tidyChats, wentQuiet } from "@/lib/tidy";
import QuickReplies from "../../QuickReplies";
import Ended from "../../Ended";
import Thread from "../../Thread";
import AutoRefresh from "../../AutoRefresh";
import { getLang } from "@/lib/i18n";
import { deleteChat } from "../../delete-actions";
export default async function Page({ params, searchParams }: { searchParams: Promise<{ reported?: string }>; params: Promise<{ id: string }> }) {
  const user = await requireUser();
  await tidyChats();
  const c = await db.conversation.findFirst({
    where: { id: (await params).id, vehicle: { userId: user.id } },
    include: { messages: { orderBy: { createdAt: "asc" } }, vehicle: true },
  });
  if (!c) notFound();
  const quiet = !c.blocked && wentQuiet(c);
  if (c.unread) await db.conversation.update({ where: { id: c.id }, data: { unread: false, updatedAt: new Date() } });
  const t = await cdict();
  const { reported } = await searchParams;
  const over = c.blocked || Boolean(c.closedAt);
  return (
    <div className="grid gap-4">
      {!c.blocked && <AutoRefresh />}
      <Thread me="owner" subtitle={c.vehicle.nickname} messages={c.messages} reason={c.reason} t={t} action={over ? undefined : ownerReply.bind(null, c.id)} />
      {!over && <QuickReplies action={ownerReply.bind(null, c.id)} replies={t.quick} failed={t.notSent} />}
      {over && <Ended at={c.closedAt} title={c.blocked ? t.closed : quiet ? t.endedTitle : t.solvedTitle} lines={[t.endedAt, quiet ? t.quiet : t.youEnded, t.noMore, ...(keepDays() ? [`${t.deleteNote} ${keepDays()}`] : [])]} />}
      {!over && <form action={setSolved.bind(null, c.id, true)}><button className="btn">✓ {t.solve}</button></form>}
      {over && !c.blocked && <form action={setSolved.bind(null, c.id, false)}><button className="btn secondary">{t.reopen}</button></form>}
      {!c.blocked && <form action={block.bind(null, c.id)}><button className="btn danger">{t.block}</button></form>}
      <form action={deleteChat.bind(null, c.id)}><button className="btn danger">{(await getLang()) === "pt" ? "Apagar conversa" : "Delete chat"}</button></form>
      <form action={reportByOwner.bind(null, c.id)}><button className="underline muted" disabled={Boolean(reported)}>{reported ? t.reported : t.report}</button></form>
    </div>
  );
}
