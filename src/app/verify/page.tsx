import AuthForm from "../AuthForm";
import { verify } from "../actions";
import { dict } from "@/lib/i18n";
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const t = await dict();
  return <AuthForm action={verify} t={t} title={t.verify} fields={[]} token={(await searchParams).token ?? ""} />;
}
