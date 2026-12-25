import { cookies } from "next/headers";
import AuthShell from "../AuthShell";
import Icon from "../Icon";
import { dict, getLang } from "@/lib/i18n";
import ResendForm from "./ResendForm";

const copy = {
  en: { title: "Check your email", sent: "Confirm your address with the link we sent to", none: "Enter your address to get a new confirmation link.",
    hint: "It can take a few minutes. Look in your spam folder too. Only the newest link works.", resend: "Send the email again", wait: "You can resend in",
    login: "Go to sign in", other: "Use a different email" },
  pt: { title: "Verifique o seu email", sent: "Confirme o seu endereço com a ligação que enviámos para", none: "Indique o seu endereço para receber uma nova ligação de confirmação.",
    hint: "Pode demorar alguns minutos. Veja também a pasta de spam. Só a ligação mais recente funciona.", resend: "Enviar o email novamente", wait: "Pode reenviar dentro de",
    login: "Ir para o início de sessão", other: "Usar outro email" },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const c = copy[await getLang()];
  const t = await dict();
  const address = (await cookies()).get("pending_email")?.value ?? "";
  const justSent = (await searchParams).sent === "1";
  return (
    <AuthShell>
      <div className="auth-form centred">
        <span className="seal"><Icon name="mail" size={34} /></span>
        <h1>{c.title}</h1>
        {address
          ? <p>{c.sent}<br /><strong className="address">{address}</strong></p>
          : <p>{c.none}</p>}
        <p className="muted">{c.hint}</p>
        <ResendForm address={address} wait={justSent ? 60 : 0} t={t} labels={{ resend: c.resend, wait: c.wait, email: t.email }} />
        <a href="/login" className="primary">{c.login}</a>
        <a href="/register">{c.other}</a>
      </div>
    </AuthShell>
  );
}
