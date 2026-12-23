"use client";
import { useActionState } from "react";
import type { State } from "./actions";
type Props = {
  action: (s: State, f: FormData) => Promise<State>;
  t: Record<string, string>; title: string; fields: ("email" | "password")[]; token?: string;
};
export default function AuthForm({ action, t, title, fields, token }: Props) {
  const [state, run, busy] = useActionState(action, {});
  return (
    <form action={run} className="plate">
      <div className="body">
        <h1>{title}</h1>
        {token !== undefined && <input type="hidden" name="token" value={token} />}
        {fields.map((n) => (
          <label key={n}>{t[n]}
            <input name={n} type={n} required autoComplete={n === "email" ? "email" : title === t.login ? "current-password" : "new-password"} />
          </label>
        ))}
        <p role="status">{state.msg && t[state.msg]}</p>
        <button disabled={busy}>{title}</button>
      </div>
    </form>
  );
}
