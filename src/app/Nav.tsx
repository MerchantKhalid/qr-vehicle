"use client";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "./Icon";
export type Link = { href: string; label: string; icon?: IconName; badge?: number };
export default function Nav({ links, tabs }: { links: Link[]; tabs: boolean }) {
  const path = usePathname();
  // People who scan a sticker need no account links.
  if (!tabs && (path.startsWith("/q/") || path.startsWith("/c/"))) return null;
  // Plain <a> reloads the page, so the unread count is always fresh.
  return (
    <nav className={tabs ? "tabs" : "guest"}>
      {links.map((l) => (
        <a key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? "page" : undefined}>
          {l.icon && <Icon name={l.icon} />}
          {l.label}
          {!!l.badge && <span className="badge">{l.badge}</span>}
        </a>
      ))}
    </nav>
  );
}
