import { getLang } from "@/lib/i18n";
export default async function NotFound() {
  const pt = (await getLang()) === "pt";
  return (
    <div className="plate"><div className="body">
      <h1>{pt ? "Página não encontrada" : "Page not found"}</h1>
      <a href="/" className="btn">{pt ? "Ir para o início" : "Go to home page"}</a>
    </div></div>
  );
}
