import "@fontsource/overpass/400.css";
import "@fontsource/overpass/700.css";
import "./globals.css";
import { getLang, dict } from "@/lib/i18n";
import { cdict } from "@/lib/contact-i18n";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { setLang } from "./actions";
import Nav, { type Link } from "./Nav";
import LegalFooter from "./LegalFooter";
import OwnerAlarm from "./OwnerAlarm";
export const metadata = { title: "QR Vehicle Contact", referrer: "no-referrer" as const };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const t = await dict();
  const c = await cdict();
  const user = await getUser();
  const unread = user ? await db.conversation.count({ where: { unread: true, vehicle: { userId: user.id } } }) : 0;
  // Newest message from a visitor. Not filtered by "unread", because the open chat page marks it read at once.
  const latest = user ? await db.message.findFirst({
    where: { fromOwner: false, conversation: { blocked: false, vehicle: { userId: user.id } } },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true, conversationId: true, conversation: { select: { vehicle: { select: { nickname: true } } } } },
  }) : null;
  const alert = latest ? {
    at: latest.createdAt.getTime(),
    age: Date.now() - latest.createdAt.getTime(),
    url: `/messages/${latest.conversationId}`,
    vehicle: latest.conversation.vehicle.nickname,
  } : null;
  const links: Link[] = user
    ? [
        { href: "/dashboard", label: lang === "pt" ? "Início" : "Home", icon: "home" },
        { href: "/vehicles", label: lang === "pt" ? "Veículos" : "Vehicles", icon: "car" },
        { href: "/messages", label: c.inbox, icon: "chat", badge: unread },
        { href: "/account", label: lang === "pt" ? "Conta" : "Account", icon: "user" },
        ...(user.role === "ADMIN" ? [{ href: "/admin", label: "Admin", icon: "shield" as const }] : []),
      ]
    : [{ href: "/login", label: t.login }, { href: "/register", label: t.register }];
  return (
    <html lang={lang === "pt" ? "pt-PT" : "en"}>
      <body>
        <header>
          <a href={user ? "/dashboard" : "/"} className="brand"><b>QR</b> Vehicle</a>
          <form action={setLang} className="lang">
            <button name="lang" value="pt" aria-pressed={lang === "pt"}>PT</button>
            <button name="lang" value="en" aria-pressed={lang === "en"}>EN</button>
          </form>
          <Nav links={links} tabs={Boolean(user)} />
        </header>
        <main>{children}</main>
        <LegalFooter pt={lang === "pt"} />
        {user && <OwnerAlarm alert={alert} pt={lang === "pt"} />}
      </body>
    </html>
  );
}
