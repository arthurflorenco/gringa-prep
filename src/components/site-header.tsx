"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useT } from "@/lib/i18n/ui";
import { useTr, useUiLang } from "@/lib/use-ui-lang";
import { migrateToEnglish } from "@/lib/use-content-lang";
import { migrateScheduling } from "@/lib/db/actions";

export function SiteHeader() {
  const pathname = usePathname();
  const t = useT();
  const lang = useUiLang();
  // Uma vez: a app passou a ser em inglês por omissão.
  useEffect(() => {
    migrateToEnglish();
    void migrateScheduling();
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const links = [
    { href: "/", label: t.nav.today },
    { href: "/library", label: t.nav.library },
    { href: "/workshop", label: t.nav.workshop },
    { href: "/jobs", label: t.nav.jobs },
    { href: "/glossary", label: t.nav.glossary },
    { href: "/progress", label: t.nav.progress },
    { href: "/settings", label: t.nav.settings },
  ];
  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-4 px-5">
        <Link href="/" className="font-mono text-sm tracking-tight text-fg">
          <span className="text-accent">●</span> gringa<span className="text-faint">/</span>prep
        </Link>
        <nav className="-mr-2 flex gap-0.5 overflow-x-auto text-sm">
          {links.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 transition-colors ${
                  active ? "bg-surface-2 text-fg" : "text-muted hover:text-fg"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function FooterNote() {
  const tr = useTr();
  return <>{tr("gringa-prep · open source · your data stays in this browser", "gringa-prep · open source · os teus dados ficam só neste navegador")}</>;
}
