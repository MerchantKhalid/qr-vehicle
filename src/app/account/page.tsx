import { requireUser } from "@/lib/auth";
import { cdict } from "@/lib/contact-i18n";
import { callsEnabled } from "@/lib/voice";
import { confirmPhone, removePhone, savePhone } from "../call-actions";
import { deleteAccount } from "../admin-actions";
import { logout } from "../actions";
import { dict } from "@/lib/i18n";
import PhoneForm from "../PhoneForm";
export default async function Account({ searchParams }: { searchParams: Promise<{ delete?: string }> }) {
  const user = await requireUser();
  const t = await cdict();
  return (
    <div className="plate"><div className="body">
      <h1>{t.account}</h1><p>{user.email}</p>
      <form action={logout}><button className="secondary">{(await dict()).logout}</button></form>
      {!callsEnabled() ? <p>{t.noCalls}</p> : (<>
        <p>{t.phoneHelp} {user.phone}</p>
        <PhoneForm action={savePhone} t={t} button={t.sendCode} kind="save" />
        <PhoneForm action={confirmPhone} t={t} button={t.confirmCode} kind="confirm" />
      </>)}
      {user.phone && <form action={removePhone}><button className="secondary">{t.remove}</button></form>}
      <form action={deleteAccount} className="mt-4 grid gap-2 border-t pt-4">
        <p>{t.deleteWarn}</p>
        <label>{t.password}<input type="password" name="password" required autoComplete="current-password" /></label>
        {(await searchParams).delete && <p role="alert">{t.wrongPassword}</p>}
        <button className="danger">{t.deleteButton}</button>
      </form>
    </div></div>
  );
}
