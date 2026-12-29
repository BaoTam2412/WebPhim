"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: "Trang chủ", href: "/" },
  { label: "Thịnh hành", href: "/#thinh-hanh" },
  { label: "Phim lẻ", href: "/#phim-le" },
  { label: "Phim bộ", href: "/#phim-bo" },
  { label: "Chẩn đoán TV", href: "/diagnostics" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const isHomeHero = pathname === "/";
  const useSolidSurface = isScrolled || !isHomeHero || mobileMenuOpen;

  return (
    <header
      className={[
        "fixed inset-x-0 top-0 z-40 transition-[background-color,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        useSolidSurface
          ? "bg-[#090B0E]/95 border-b border-white/10"
          : "bg-gradient-to-b from-[#090B0E]/85 via-[#090B0E]/40 to-transparent border-b border-transparent",
      ].join(" ")}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="inline-flex items-baseline gap-1.5 text-[1.375rem] font-bold tracking-[-0.03em] text-ink transition-colors duration-150 hover:text-accent"
        >
          <span>Cine</span>
          <span className="text-accent">Home</span>
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : item.href === "/diagnostics"
                  ? pathname === "/diagnostics"
                  : false;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={[
                  "cine-sm font-medium whitespace-nowrap transition-colors duration-150",
                  isActive ? "text-ink" : "text-muted hover:text-ink",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileMenuOpen ? "Đóng danh mục điều hướng" : "Mở danh mục điều hướng"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-ink transition-colors duration-150 hover:bg-surface-elevated md:hidden"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen ? (
        <nav
          id="mobile-navigation"
          aria-label="Điều hướng di động"
          className="border-t border-white/10 bg-[#090B0E] px-4 py-4 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = item.href === pathname;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={[
                      "block rounded-md px-3 py-2.5 cine-body font-medium transition-colors duration-150",
                      isActive
                        ? "bg-surface-elevated text-accent"
                        : "text-ink hover:bg-surface",
                    ].join(" ")}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
