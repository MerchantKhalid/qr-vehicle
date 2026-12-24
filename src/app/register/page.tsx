import Link from "next/link";
import AuthForm from "../AuthForm";
import { register } from "../actions";
import { dict } from "@/lib/i18n";
export default async function Page() {
  const t = await dict();
  return (<><AuthForm action={register} t={t} title={t.register} fields={["email","password"]} newPassword /></>);
}
