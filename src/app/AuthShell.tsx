import QRCode from "qrcode";
import { getLang } from "@/lib/i18n";
import "./auth.css";

const copy = {
  en: { title: "Parked badly? Lights on? They can tell you.", note: "Your number stays private.", msg: "Your headlights are still on.", from: "New message", by: "Developed by" },
  pt: { title: "Mal estacionado? Luzes acesas? Podem avisá-lo.", note: "O seu número fica privado.", msg: "Deixou os faróis acesos.", from: "Nova mensagem", by: "Desenvolvido por" },
};

/** Layout of every sign-in screen: a parked car that gets a message through its sticker. */
export default async function AuthShell({ children }: { children: React.ReactNode }) {
  const t = copy[await getLang()];
  const qr = await QRCode.toString(process.env.APP_URL ?? "http://localhost:3000", { type: "svg", margin: 1 });
  return (
    <>
      <div className="auth">
        <aside className="auth-side">
          <div>
            <p className="auth-headline">{t.title}</p>
            <p className="auth-note">{t.note}</p>
          </div>
          <div className="scene" aria-hidden="true">
            <div className="ping"><small>{t.from}</small>{t.msg}</div>
            <svg viewBox="0 0 400 270">
              <path d="M96 118 128 46q5-12 20-12h104q15 0 20 12l32 72z" fill="#dbe7ff" />
              <path d="M113 114 139 55q3-7 11-7h100q8 0 11 7l26 59z" fill="#14274f" />
              <path d="M150 48h38l-52 66h-20z" fill="#fff" opacity=".07" />
              <path d="M96 116H62q-12 0-12 10t14 9h30zM304 116h34q12 0 12 10t-14 9h-30z" fill="#dbe7ff" />
              <rect x="72" y="200" width="44" height="40" rx="10" fill="#050b1a" />
              <rect x="284" y="200" width="44" height="40" rx="10" fill="#050b1a" />
              <rect x="60" y="112" width="280" height="106" rx="34" fill="#f4f7ff" />
              <g className="lamps" fill="#ffc400">
                <rect x="78" y="138" width="56" height="22" rx="11" />
                <rect x="266" y="138" width="56" height="22" rx="11" />
              </g>
              <path d="M160 142h80M166 154h68" stroke="#14274f" strokeWidth="5" strokeLinecap="round" />
              <rect x="138" y="174" width="124" height="30" rx="4" fill="#fff" stroke="#17222d" strokeWidth="2" />
              <path d="M140 176h16v26h-16z" fill="#1447a6" />
              <text x="148" y="194" fontSize="11" fill="#fff" textAnchor="middle">P</text>
              <text x="209" y="196" fontSize="18" fontWeight="700" fill="#17222d" textAnchor="middle">AA-25-KH</text>
              <path d="M20 242h360" stroke="#fff" opacity=".25" strokeWidth="2" />
              <rect x="226" y="62" width="44" height="48" rx="5" fill="#ffc400" />
            </svg>
            <div className="tag-qr" dangerouslySetInnerHTML={{ __html: qr }} />
          </div>
        </aside>
        <section className="auth-main">{children}</section>
      </div>
      <p className="credit">{t.by} <strong>Khalid Hasan</strong></p>
    </>
  );
}
