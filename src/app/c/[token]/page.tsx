import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { sha } from "@/lib/auth";
import { cdict } from "@/lib/contact-i18n";
import { visitorReply } from "../../msg-actions";
import { reportByVisitor } from "../../admin-actions";
import Thread from "../../Thread";
import AutoRefresh from "../../AutoRefresh";
import { keepDays, tidyChats, wentQuiet } from "@/lib/tidy";
import { accepts } from "@/lib/visitor";
import Ended from "../../Ended";
import CopyLink from "./CopyLink";
export const metadata = { robots: { index: false, follow: false } };
export default async function Page({ params, searchParams }: { searchParams: Promise<{ reported?: string }>; params: Promise<{ token: string }> }) {
  const { token } = await params;
  await tidyChats();
  const c = await db.conversation.findUnique({
    where: { visitorHash: sha(token) },
    include: { messages: { orderBy: { createdAt: "asc" } }, vehicle: { select: { qrActive: true, allowMessages: true, allowCalls: true, pausedUntil: true } } },
  });
  if (!c) notFound();
  const t = await cdict();
  const open = !c.blocked && !c.closedAt && c.vehicle.qrActive;
  // A blocked visitor sees the same neutral wording as any ended chat.
  const quiet = !c.blocked && wentQuiet(c);
  const solved = Boolean(c.closedAt) && !c.blocked && !quiet;
  const { reported } = await searchParams;
  return (
    <div className="grid gap-4">
      {open && <p>{t.keep}</p>}
      {open && <CopyLink label={t.copy} done={t.copied} />}
      {!c.blocked && c.vehicle.qrActive && <AutoRefresh />}
      <Thread me="visitor" messages={c.messages} reason={c.reason} t={t} action={open && accepts(c.vehicle).messages ? visitorReply.bind(null, token) : undefined} />
      {open && !accepts(c.vehicle).messages && <p className="card">{t.unavailable} {t.emergency}</p>}
      {!open && <Ended at={c.closedAt} title={solved ? t.solvedTitle : t.endedTitle} lines={[t.endedAt, ...(solved ? [t.thanks] : []), ...(quiet ? [t.quiet] : []), t.noMore, ...(keepDays() ? [`${t.deleteNote} ${keepDays()}`] : []), t.emergency]} />}
      <form action={reportByVisitor.bind(null, token)}>
        <button className="underline muted" disabled={Boolean(reported)}>{reported ? t.reported : t.report}</button>
      </form>
    </div>
  );
}
