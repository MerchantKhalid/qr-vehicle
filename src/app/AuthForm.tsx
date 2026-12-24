"use client";
import { useActionState, useState } from "react";
import type { State } from "./actions";
type Props = {
  action: (s: State, f: FormData) => Promise<State>;
  t: Record<string, string>; title: string; fields: ("email" | "password")[]; token?: string; newPassword?: boolean;
};
export default function AuthForm({ action, t, title, fields, token, newPassword }: Props) {
  const [state, run, busy] = useActionState(action, {});
  // The email is kept in state, so an error does not clear it.
  const [email, setEmail] = useState("");
  const [show, setShow] = useState(false);
  return (
    <form action={run} className="plate">
      <div className="body">
        <h1>{title}</h1>
        {token !== undefined && <input type="hidden" name="token" value={token} />}
        {fields.includes("email") && (
          <label>{t.email}
            <input name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
        )}
        {fields.includes("password") && (
          <div className="grid gap-2">
            <label>{newPassword ? t.password : t.passwordShort}
              <input name="password" type={show ? "text" : "password"} required autoComplete={newPassword ? "new-password" : "current-password"} />
            </label>
            <label className="!flex items-center gap-2 muted">
              <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />{t.showPassword}
            </label>
          </div>
        )}
        <p role="status" className={state.msg === "done" || state.msg === "checkMail" ? "ok" : "error"}>{state.msg && t[state.msg]}</p>
        {state.msg === "done" ? <a href="/login" className="btn">{t.goLogin}</a> : <button disabled={busy}>{title}</button>}
      </div>
    </form>
  );
}
