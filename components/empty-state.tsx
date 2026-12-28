import Link from "next/link";
import { ArrowUpRight, PackageOpen } from "lucide-react";

export function EmptyState({ title, body, action, href }: { title: string; body: string; action?: string; href?: string }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><PackageOpen size={23} strokeWidth={1.5} /></span>
      <h3>{title}</h3>
      <p>{body}</p>
      {action && href && <Link className="text-link" href={href}>{action}<ArrowUpRight size={15} /></Link>}
    </div>
  );
}
