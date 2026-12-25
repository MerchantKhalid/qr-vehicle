import { cookies, headers } from "next/headers";
const en = {
  login: "Sign in", register: "Create account", forgot: "Forgot password?", reset: "Set new password",
  verify: "Confirm email", logout: "Sign out", email: "Email", password: "Password (10+ characters)",
  dashboard: "Overview", passwordShort: "Password", showPassword: "Show password", goLogin: "Sign in now", vehicles: "My vehicles", empty: "Your account is ready. Adding vehicles arrives in the next milestone.",
  checkMail: "If the address can be used, we sent you an email.", badLogin: "Wrong email or password. Use “Forgot password?” to recover.",
  mailFail: "We could not send the email. Try again in a few minutes.",
  invalid: "Enter a valid email and a password of 10 to 72 characters.", expired: "This link is invalid or has expired. Request a new one.",
  limited: "Too many attempts. Try again in 15 minutes.", done: "Done. You can now sign in.",
};
const pt: typeof en = {
  login: "Entrar", register: "Criar conta", forgot: "Esqueceu a palavra-passe?", reset: "Definir nova palavra-passe",
  verify: "Confirmar email", logout: "Sair", email: "Email", password: "Palavra-passe (mín. 10 caracteres)",
  dashboard: "Resumo", passwordShort: "Palavra-passe", showPassword: "Mostrar palavra-passe", goLogin: "Entrar agora", vehicles: "Os meus veículos", empty: "A sua conta está pronta. Poderá adicionar veículos na próxima fase.",
  checkMail: "Se o endereço puder ser usado, enviámos um email.", badLogin: "Email ou palavra-passe incorretos. Use “Esqueceu a palavra-passe?”.",
  mailFail: "Não foi possível enviar o email. Tente daqui a alguns minutos.",
  invalid: "Introduza um email válido e uma palavra-passe de 10 a 72 caracteres.", expired: "Ligação inválida ou expirada. Peça uma nova.",
  limited: "Demasiadas tentativas. Tente daqui a 15 minutos.", done: "Concluído. Já pode entrar.",
};
export type Key = keyof typeof en;
export async function getLang() {
  const c = (await cookies()).get("lang")?.value;
  if (c === "pt" || c === "en") return c;
  return (await headers()).get("accept-language")?.startsWith("en") ? "en" : "pt";
}
export async function dict() { return (await getLang()) === "en" ? en : pt; }
