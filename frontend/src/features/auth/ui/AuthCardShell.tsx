import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import logo from "@/public/logo.svg";

type AuthCardShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footerText: string;
  footerLinkText: string;
  footerHref: string;
};

export default function AuthCardShell({
  title,
  subtitle,
  children,
  footerText,
  footerLinkText,
  footerHref,
}: AuthCardShellProps) {
  return (
    <section className="min-h-[calc(100vh-14rem)] bg-[#F8FAFC]/70 py-12 sm:py-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs">
        <div className="mb-6 flex flex-col items-center text-center">
          <Link href="/" className="mb-4 inline-flex items-center">
            <Image
              src={logo}
              width={132}
              height={40}
              alt="FinBalance"
              className="h-9 w-auto"
            />
          </Link>
          <h1 className="font-title text-2xl sm:text-3xl font-bold text-[#0F172A]">
            {title}
          </h1>
          <p className="mt-1.5 font-text text-xs sm:text-sm text-slate-500 leading-relaxed">
            {subtitle}
          </p>
        </div>

        {children}

        <div className="mt-6 pt-5 border-t border-[#E2E8F0] text-center font-text text-xs sm:text-sm text-slate-600">
          {footerText}{" "}
          <Link
            href={footerHref}
            className="font-semibold text-[#0F172A] hover:text-[#16A34A] transition-colors"
          >
            {footerLinkText}
          </Link>
        </div>
      </div>
    </section>
  );
}
