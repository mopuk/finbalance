"use client";

import Image from "next/image";
import Link from "next/link";
import { User } from "lucide-react";
import logo from "@/public/logo.svg";
import { useAuth } from "@/src/entities/user";
import Navbar from "./Navbar";

export default function Header() {
  const { isAuthenticated, user, error: authError } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 min-h-16 flex flex-wrap items-center justify-between gap-x-4 sm:h-16 sm:flex-nowrap">
        <div className="contents sm:flex sm:items-center sm:gap-6 lg:gap-10">
          <Link
            href="/"
            className="order-1 shrink-0 flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 rounded-sm sm:order-none"
            aria-label="FinBalance — На главную"
          >
            <Image
              src={logo}
              width={132}
              height={40}
              alt="FinBalance"
              priority
              className="h-9 w-auto"
            />
          </Link>
          <div className="order-3 w-full sm:order-none sm:w-auto">
            <Navbar />
          </div>
        </div>

        {isAuthenticated && user ? (
          <Link
            href="/profile"
            className="order-2 ml-auto inline-flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 rounded-full sm:order-none sm:ml-0"
            aria-label={`Личный кабинет пользователя ${user.email}`}
          >
            <span className="hidden sm:inline font-text text-sm text-slate-600">
              Здравствуй,{" "}
              <span className="font-semibold text-[#16A34A] group-hover:underline">
                {user.email}
              </span>
            </span>
            <span className="w-9 h-9 rounded-full bg-[#0F172A] text-white flex items-center justify-center shrink-0 group-hover:bg-slate-800 transition-colors">
              <User className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>
        ) : (
          <div className="order-2 ml-auto flex items-center gap-2 sm:order-none sm:ml-0 sm:gap-2.5 shrink-0">
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0F172A] transition-colors"
            >
              Войти
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-lg bg-[#0F172A] hover:bg-slate-800 px-3.5 py-2 text-xs sm:text-sm font-medium text-white transition-colors"
            >
              Регистрация
            </Link>
          </div>
        )}
      </div>
      {authError && (
        <p role="status" className="border-t border-amber-200 bg-amber-50 px-6 py-2 text-center text-xs text-amber-800">
          Не удалось проверить сессию: {authError}
        </p>
      )}
    </header>
  );
}
