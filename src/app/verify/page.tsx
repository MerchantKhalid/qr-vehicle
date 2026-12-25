import AuthShell from "../AuthShell";
import AuthForm from "../AuthForm";
import { verify } from "../actions";
import { dict, getLang } from "@/lib/i18n";

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const t = await dict();
  const lang = await getLang();
  return (
    <AuthShell>
      <AuthForm action={verify} t={t} lang={lang} title={t.verify} fields={[]} token={(await searchParams).token ?? ""}
        intro={lang === "pt" ? "Um clique para concluir a criação da conta." : "One click to finish creating your account."} />
    </AuthShell>
  );
}
