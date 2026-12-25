import AuthShell from "../AuthShell";
import AuthForm from "../AuthForm";
import { reset } from "../actions";
import { dict, getLang } from "@/lib/i18n";

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const t = await dict();
  const lang = await getLang();
  return (
    <AuthShell>
      <AuthForm action={reset} t={t} lang={lang} title={t.reset} fields={["password"]} newPassword token={(await searchParams).token ?? ""}
        intro={lang === "pt" ? "Escolha uma palavra-passe que não use em mais lado nenhum." : "Choose a password you do not use anywhere else."} />
    </AuthShell>
  );
}
