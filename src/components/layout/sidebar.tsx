"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Swords, Users, PlusCircle, BookOpen, Sword, Scroll, Dna } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Characters", icon: Users },
  { href: "/characters/new", label: "New Character", icon: PlusCircle },
  { href: "/classes", label: "Classes", icon: Sword },
  { href: "/races", label: "Races", icon: Dna },
  { href: "/origins", label: "Origins", icon: Scroll },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-60 flex-col border-r bg-card px-3 py-4">
      <Link href="/dashboard" className="mb-6 flex items-center gap-2 px-2">
        <Swords className="h-6 w-6 text-primary" />
        <span className="text-lg font-bold tracking-tight">D&amp;D Manager</span>
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
              pathname === href || pathname.startsWith(href + "/")
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto flex items-center gap-2 px-2 py-2 text-xs text-muted-foreground">
        <BookOpen className="h-3 w-3" />
        <span>D&amp;D 5e / 2024 PHB</span>
      </div>
    </aside>
  );
}
