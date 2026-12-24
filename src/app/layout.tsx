import "@fontsource/overpass/400.css";
import "@fontsource/overpass/700.css";
import "./globals.css";
import { getLang, dict } from "@/lib/i18n";
import { cdict } from "@/lib/contact-i18n";
import { vdict } from "@/lib/vehicle-i18n";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { setLang } from "./actions";
import Nav from "./Nav";
export const metadata = { title: "QR Vehicle Contact", referrer: "no-referrer" as const };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const t = await dict();
  const c = await cdict();
  const v = await vdict();
  const user = await getUser();
  const unread = user ? await db.conversation.count({ where: { unread: true, vehicle: { userId: user.id } } }) : 0;
  const links = user
    ? [
        { href: "/vehicles", label: v.title },
        { href: "/messages", label: unread ? `${c.inbox} (${unread})` : c.inbox },
        { href: "/account", label: c.account },
        ...(user.role === "ADMIN" ? [{ href: "/admin", label: "Admin" }] : []),
      ]
    : [{ href: "/login", label: t.login }, { href: "/register", label: t.register }];
  return (
    <html lang={lang === "pt" ? "pt-PT" : "en"}>
      <body>
        <header>
          <a href={user ? "/dashboard" : "/login"} className="brand">QR Vehicle</a>
          <form action={setLang}>
            <button name="lang" value="pt" aria-pressed={lang === "pt"}>PT</button>
            <button name="lang" value="en" aria-pressed={lang === "en"}>EN</button>
          </form>
          <div className="w-full"><Nav links={links} /></div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
