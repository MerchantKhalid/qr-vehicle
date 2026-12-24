"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
/** Looks for new messages every 15 seconds while the page is visible. */
export default function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => { if (document.visibilityState === "visible") router.refresh(); }, 15000);
    return () => clearInterval(id);
  }, [router]);
  return null;
}
