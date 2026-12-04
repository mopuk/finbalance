"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isNavItemActive, NAV_ITEMS } from "@/src/shared/config/navigation";

export default function Footer() {
  const pathname = usePathname();

  return (
    <footer className="border-t border-[#E2E8F0] bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-[#E2E8F0]">
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              className="font-text font-bold text-base text-[#0F172A] tracking-tight w-fit"
            >
              FinBalance
            </Link>
            <p className="text-xs text-slate-500 max-w-md leading-relaxed">
              Учебный прототип и курсовой проект в сфере корпоративных финансовых
              сервисов и моделирования баланса.
            </p>
          </div>

          <nav aria-label="Навигация в подвале">
            <ul className="flex flex-wrap items-center gap-6">
              {NAV_ITEMS.map((item) => {
                const isActive = isNavItemActive(pathname, item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`text-xs font-text transition-colors ${
                        isActive
                          ? "text-[#0F172A] font-semibold"
                          : "text-slate-500 hover:text-[#0F172A] font-medium"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-slate-400">
          <p>© 2026 FinBalance. Прототип студенческого курсового проекта.</p>
          <p>Fintech Architecture Prototype v1.0</p>
        </div>
      </div>
    </footer>
  );
}
