"use client";
import { useEffect, useState } from "react";
export default function ErrorPage({ reset }: { reset: () => void }) {
  const [pt, setPt] = useState(false);
  useEffect(() => setPt(document.documentElement.lang.startsWith("pt")), []);
  return (
    <div className="plate"><div className="body">
      <h1>{pt ? "Algo correu mal" : "Something went wrong"}</h1>
      <button onClick={reset}>{pt ? "Tentar novamente" : "Try again"}</button>
    </div></div>
  );
}
