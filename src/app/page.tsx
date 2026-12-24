import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { getLang } from "@/lib/i18n";

const copy = {
  en: { title: "Let people reach you about your vehicle, without sharing your number", start: "Create account", login: "Sign in",
    steps: ["Add your vehicle", "Print the QR sticker and attach it", "Get a message when someone scans it"] },
  pt: { title: "Seja contactado sobre o seu veículo, sem mostrar o seu número", start: "Criar conta", login: "Entrar",
    steps: ["Adicione o seu veículo", "Imprima o autocolante QR e coloque-o", "Receba uma mensagem quando alguém o ler"] },
};
export default async function Home() {
  if (await getUser()) redirect("/dashboard");
  const t = copy[await getLang()];
  return (
    <div className="grid gap-6">
      <div className="plate"><div className="body">
        <h1 className="!text-3xl">{t.title}</h1>
        <a href="/register" className="btn">{t.start}</a>
        <a href="/login" className="btn secondary">{t.login}</a>
      </div></div>
      <ol className="grid gap-3">
        {t.steps.map((s, i) => (
          <li key={s} className="card row"><strong className="text-2xl text-blue-800">{i + 1}</strong>{s}</li>
        ))}
      </ol>
    </div>
  );
}
