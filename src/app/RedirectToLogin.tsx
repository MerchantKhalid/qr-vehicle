"use client";
import { useEffect, useState } from "react";
import Icon from "./Icon";

export default function RedirectToLogin({ title, to, lang }: { title: string; to: string; lang: "en" | "pt" }) {
  const [left, setLeft] = useState(3);
  useEffect(() => {
    if (left <= 0) { window.location.replace(to); return; }
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left, to]);
  return (
    <div className="auth-form centred">
      <span className="seal good"><Icon name="check" size={34} /></span>
      <h1>{title}</h1>
      <p className="muted" role="status">
        {lang === "pt" ? `A abrir o início de sessão dentro de ${left} s…` : `Taking you to sign in in ${left} s…`}
      </p>
      <a href={to} className="primary">{lang === "pt" ? "Entrar agora" : "Sign in now"}</a>
    </div>
  );
}
