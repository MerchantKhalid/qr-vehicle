import AuthForm from "../AuthForm";
import { reset } from "../actions";
import { dict } from "@/lib/i18n";
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const t = await dict();
  return <AuthForm action={reset} t={t} title={t.reset} fields={["password"]} token={(await searchParams).token ?? ""} />;
}
