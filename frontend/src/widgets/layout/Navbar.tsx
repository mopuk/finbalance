"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isNavItemActive, NAV_ITEMS } from "@/src/shared/config/navigation";

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav aria-label="Основная навигация">
      <ul className="flex items-center justify-center gap-5 sm:gap-7">
        {NAV_ITEMS.map((item) => {
          const isActive = isNavItemActive(pathname, item.href);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`h-10 sm:h-16 inline-flex items-center border-b-2 text-sm font-text transition-colors ${
                  isActive
                    ? "border-[#0F172A] text-[#0F172A] font-semibold"
                    : "border-transparent text-slate-500 hover:text-[#0F172A] font-medium"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
