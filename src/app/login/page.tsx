import { cookies } from "next/headers";
import AuthShell from "../AuthShell";
import AuthForm from "../AuthForm";
import { login } from "../actions";
import { dict, getLang } from "@/lib/i18n";

const copy = {
  en: { title: "Welcome back", intro: "Sign in to see your messages and vehicles.", new: "New here?", verified: "Email confirmed. You can sign in now.", reset: "Password changed. Sign in with the new one.",
    sent: "We sent an email to", confirm: "Open it to confirm your account, then sign in.", again: "Did not get it? Send it again" },
  pt: { title: "Bem-vindo de volta", intro: "Entre para ver as suas mensagens e veículos.", new: "É novo por aqui?", verified: "Email confirmado. Já pode entrar.", reset: "Palavra-passe alterada. Entre com a nova.",
    sent: "Enviámos um email para", confirm: "Abra-o para confirmar a conta e depois entre.", again: "Não recebeu? Enviar novamente" },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ verified?: string; reset?: string; sent?: string }> }) {
  const t = await dict();
  const lang = await getLang();
  const c = copy[lang];
  const q = await searchParams;
  const address = q.sent ? (await cookies()).get("pending_email")?.value : undefined;
  return (
    <AuthShell>
      <AuthForm action={login} t={t} lang={lang} title={t.login} intro={`${c.title}. ${c.intro}`} fields={["email", "password"]}
        notice={q.verified ? c.verified : q.reset ? c.reset : address ? `${c.sent} ${address}. ${c.confirm}` : undefined}
        footer={<>{address && <a href="/check-email">{c.again}</a>}<a href="/forgot">{t.forgot}</a><span>{c.new} <a href="/register">{t.register}</a></span></>} />
    </AuthShell>
  );
}
