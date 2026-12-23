import Link from "next/link";
import AuthForm from "../AuthForm";
import { login } from "../actions";
import { dict } from "@/lib/i18n";
export default async function Page() {
  const t = await dict();
  return (<><AuthForm action={login} t={t} title={t.login} fields={["email","password"]} /><p className="mt-4"><Link href="/forgot">{t.forgot}</Link></p></>);
}
