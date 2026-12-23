import { db } from "@/lib/db";
import { cdict } from "@/lib/contact-i18n";
import { requireUser } from "@/lib/auth";
import { dict } from "@/lib/i18n";
import { logout } from "../actions";
export default async function Dashboard() {
  const user = await requireUser();
  const t = await dict();
  return (
    <div className="plate"><div className="body">
      <h1>{t.dashboard}</h1><p>{user.email}</p><a href="/vehicles">{t.vehicles}</a>
      <a href="/messages">{(await cdict()).inbox} ({await db.conversation.count({ where: { unread: true, vehicle: { userId: user.id } } })})</a>
      <a href="/account">{(await cdict()).account}</a>
      {user.role === "ADMIN" && <a href="/admin">Admin</a>}
      <form action={logout}><button>{t.logout}</button></form>
    </div></div>
  );
}
