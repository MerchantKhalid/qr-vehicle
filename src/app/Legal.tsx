import { getLang } from "@/lib/i18n";
import { legal, CONTACT, UPDATED, OWNER } from "@/lib/legal";

export default async function Legal({ page }: { page: "privacy" | "terms" }) {
  const lang = await getLang();
  const d = legal[lang][page];
  return (
    <article className="card grid gap-5">
      <header className="grid gap-1 !block !p-0 !border-0">
        <h1>{d.title}</h1>
        <p className="muted">{lang === "pt" ? "Última atualização" : "Last updated"}: {UPDATED[lang]}. {OWNER}, <a href={`mailto:${CONTACT}`}>{CONTACT}</a></p>
      </header>
      {d.sections.map(([title, ...text]) => (
        <section key={title} className="grid gap-2">
          <h2>{title}</h2>
          {text.map((p) => <p key={p}>{p}</p>)}
        </section>
      ))}
    </article>
  );
}
