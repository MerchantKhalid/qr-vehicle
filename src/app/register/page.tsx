import AuthShell from "../AuthShell";
import AuthForm from "../AuthForm";
import { register } from "../actions";
import { dict, getLang } from "@/lib/i18n";

export default async function Page() {
  const t = await dict();
  const lang = await getLang();
  return (
    <AuthShell>
      <AuthForm action={register} t={t} lang={lang} title={t.register} fields={["email", "password"]} newPassword
        footer={<span>{lang === "pt" ? "Já tem conta?" : "Already have an account?"} <a href="/login">{t.login}</a></span>}
        intro={lang === "pt" ? "Enviamos uma ligação para confirmar o seu email." : "We will email you a link to confirm your address."} />
    </AuthShell>
  );
}
