import "./globals.css";
import Link from "next/link";
import { getLang, dict } from "@/lib/i18n";
import { setLang } from "./actions";
export const metadata = { title: "QR Vehicle Contact", referrer: "no-referrer" as const };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const t = await dict();
  return (
    <html lang={lang === "pt" ? "pt-PT" : "en"}>
      <body>
        <header>
          <Link href="/login">{t.login}</Link><Link href="/register">{t.register}</Link>
          <form action={setLang}>
            <button name="lang" value="pt">PT</button><button name="lang" value="en">EN</button>
          </form>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
