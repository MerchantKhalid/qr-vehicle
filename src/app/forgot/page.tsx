import AuthShell from "../AuthShell";
import AuthForm from "../AuthForm";
import { forgot } from "../actions";
import { dict, getLang } from "@/lib/i18n";

export default async function Page() {
  const t = await dict();
  const lang = await getLang();
  return (
    <AuthShell>
      <AuthForm action={forgot} t={t} lang={lang} title={t.forgot} fields={["email"]}
        footer={<a href="/login">{t.login}</a>}
        intro={lang === "pt" ? "Indique o seu email e enviamos uma ligação para definir uma nova." : "Enter your email and we will send you a link to set a new one."} />
    </AuthShell>
  );
}
