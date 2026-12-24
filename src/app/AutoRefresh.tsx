"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Looks for new messages every 3 seconds while the page is visible. */
export default function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const check = () => { if (document.visibilityState === "visible") router.refresh(); };
    const id = setInterval(check, 3000);
    document.addEventListener("visibilitychange", check);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", check); };
  }, [router]);
  return null;
}