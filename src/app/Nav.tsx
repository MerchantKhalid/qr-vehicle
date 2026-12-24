"use client";
import { usePathname } from "next/navigation";
export default function Nav({ links }: { links: { href: string; label: string }[] }) {
  const path = usePathname();
  // Plain <a> reloads the page, so the unread count is always fresh.
  return (
    <nav>
      {links.map((l) => (
        <a key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? "page" : undefined}>{l.label}</a>
      ))}
    </nav>
  );
}
