"use client";
import { useState } from "react";
export default function CopyLink({ label, done }: { label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(window.location.href.split("?")[0]); setCopied(true); }
    catch { window.prompt(label, window.location.href.split("?")[0]); }
  }
  return <button type="button" className="btn secondary" onClick={copy}>{copied ? done : label}</button>;
}
