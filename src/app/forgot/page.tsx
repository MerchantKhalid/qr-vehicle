import Link from "next/link";
import AuthForm from "../AuthForm";
import { forgot } from "../actions";
import { dict } from "@/lib/i18n";
export default async function Page() {
  const t = await dict();
  return (<><AuthForm action={forgot} t={t} title={t.forgot} fields={["email"]} /></>);
}
