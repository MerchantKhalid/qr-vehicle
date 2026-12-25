export type MailKind = "verify" | "reset" | "exists";

const copy = {
  en: {
    verify: ["Confirm your email", "Confirm this address to finish creating your QR Vehicle account.", "Confirm email", "The link works once and expires in 24 hours."],
    reset: ["Reset your password", "Choose a new password for your QR Vehicle account.", "Set new password", "The link works once and expires in 1 hour."],
    exists: ["You already have an account", "Someone tried to create an account with this address. You can simply sign in, or use “Forgot password?”.", "Sign in", "Nothing on your account has changed."],
    ignore: "If this was not you, ignore this email.",
  },
  pt: {
    verify: ["Confirme o seu email", "Confirme este endereço para concluir a criação da sua conta QR Vehicle.", "Confirmar email", "A ligação só funciona uma vez e expira em 24 horas."],
    reset: ["Repor palavra-passe", "Escolha uma nova palavra-passe para a sua conta QR Vehicle.", "Definir nova palavra-passe", "A ligação só funciona uma vez e expira em 1 hora."],
    exists: ["Já tem uma conta", "Alguém tentou criar uma conta com este endereço. Basta entrar, ou usar “Esqueceu a palavra-passe?”.", "Entrar", "Nada mudou na sua conta."],
    ignore: "Se não foi você, ignore este email.",
  },
};

/** Table layout and inline styles, because email apps ignore most CSS. The link is built by the server. */
export function authMail(kind: MailKind, lang: "en" | "pt", link: string) {
  const [subject, intro, button, note] = copy[lang][kind];
  const { ignore } = copy[lang];
  const text = `${subject}\n\n${intro}\n\n${link}\n\n${note} ${ignore}`;
  const html = `<!doctype html><html lang="${lang}"><body style="margin:0;background:#eef1f3;font-family:Arial,Helvetica,sans-serif;color:#17222d">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:#1447a6;padding:20px 28px;color:#ffffff;font-size:18px;font-weight:bold">QR Vehicle</td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 12px;font-size:22px">${subject}</h1>
<p style="margin:0 0 24px;font-size:16px;line-height:1.5">${intro}</p>
<a href="${link}" style="display:inline-block;background:#ffc400;color:#17222d;font-weight:bold;text-decoration:none;padding:14px 28px;border-radius:8px">${button}</a>
<p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:#56626e">${note} ${ignore}</p>
<p style="margin:12px 0 0;font-size:12px;color:#56626e;word-break:break-all">${link}</p>
</td></tr></table></td></tr></table></body></html>`;
  return { subject, text, html };
}
