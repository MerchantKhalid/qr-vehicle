"use client";
import { useActionState, useState } from "react";
import type { State } from "./actions";
import Icon from "./Icon";
import RedirectToLogin from "./RedirectToLogin";

type Props = {
  action: (s: State, f: FormData) => Promise<State>;
  t: Record<string, string>; lang: "en" | "pt"; title: string; intro: string; fields: ("email" | "password")[];
  token?: string; newPassword?: boolean; notice?: string; footer?: React.ReactNode;
};

const copy = {
  en: { busy: "Please wait…", hide: "Hide password", min: "At least 10 characters", good: "Long enough", newOne: "Send a new confirmation link",
    verified: "Email confirmed", changed: "Password changed" },
  pt: { busy: "Aguarde…", hide: "Ocultar palavra-passe", min: "Pelo menos 10 caracteres", good: "Comprimento suficiente", newOne: "Enviar nova ligação de confirmação",
    verified: "Email confirmado", changed: "Palavra-passe alterada" },
};

export default function AuthForm({ action, t, lang, title, intro, fields, token, newPassword, notice, footer }: Props) {
  const [state, run, busy] = useActionState(action, {});
  // Kept in state, so an error does not clear what was typed.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const c = copy[lang];
  const verifying = token !== undefined && fields.length === 0;

  if (state.msg === "done") {
    return <RedirectToLogin lang={lang} title={verifying ? c.verified : c.changed} to={verifying ? "/login?verified=1" : "/login?reset=1"} />;
  }
  return (
    <form action={run} className="auth-form">
      <div>
        <h1>{title}</h1>
        <p className="muted">{intro}</p>
      </div>
      {notice && <p className="notice"><Icon name="check" size={20} />{notice}</p>}
      {token !== undefined && <input type="hidden" name="token" value={token} />}
      {fields.includes("email") && (
        <label>{t.email}
          <input name="email" type="email" required autoComplete="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
      )}
      {fields.includes("password") && (
        <div className="field">
          <label htmlFor="password">{t.passwordShort}</label>
          <div className="password">
            <input id="password" name="password" type={show ? "text" : "password"} required minLength={newPassword ? 10 : undefined}
              autoComplete={newPassword ? "new-password" : "current-password"} aria-describedby={newPassword ? "password-hint" : undefined}
              value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-label={show ? c.hide : t.showPassword}>
              <Icon name={show ? "eyeOff" : "eye"} />
            </button>
          </div>
          {newPassword && (
            <div id="password-hint" className={password.length >= 10 ? "meter full" : "meter"}>
              <progress max={10} value={Math.min(password.length, 10)} aria-hidden="true" />
              <span>{password.length >= 10 ? c.good : c.min}</span>
            </div>
          )}
        </div>
      )}
      <p role="status" className={state.msg === "checkMail" ? "ok" : "error"}>{state.msg && t[state.msg]}</p>
      <button type="submit" className="primary" disabled={busy}>{busy ? c.busy : title}</button>
      {state.msg === "expired" && verifying && <a href="/check-email">{c.newOne}</a>}
      {footer && <div className="auth-footer">{footer}</div>}
    </form>
  );
}
