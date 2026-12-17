"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Calculator,
  ExternalLink,
  LineChart,
  LogOut,
  Trash2,
  User,
} from "lucide-react";
import {
  deleteCalculationSnapshot,
  useSavedCalculations,
} from "@/src/entities/calculation";
import { logoutUser, useAuth } from "@/src/entities/user";

export default function ProfileView() {
  const router = useRouter();
  const { isAuthenticated, isLoading, user, error: authError } = useAuth();
  const savedCalculations = useSavedCalculations();
  const [logoutError, setLogoutError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  const handleLogout = async () => {
    setLogoutError(null);
    try {
      await logoutUser();
      router.push("/login");
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Не удалось выйти из аккаунта."
      );
    }
  };

  if (isLoading) {
    return <p className="py-12 text-center text-sm text-slate-500">Загрузка профиля...</p>;
  }
  if (!isAuthenticated || !user) {
    return authError ? (
      <p role="alert" className="py-12 text-center text-sm text-rose-600">
        {authError}
      </p>
    ) : null;
  }

  return (
    <section className="py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        <nav aria-label="Хлебные крошки" className="mb-3">
          <ol className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <li>
              <Link href="/" className="hover:text-[#0F172A] transition-colors">
                Главная
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-slate-600" aria-current="page">
              Профиль
            </li>
          </ol>
        </nav>

        <div className="pb-6 border-b border-[#E2E8F0]">
          <h1 className="font-title font-bold text-3xl sm:text-4xl text-[#0F172A] tracking-tight">
            Личный кабинет
          </h1>
          <p className="mt-2 font-text text-sm sm:text-base text-slate-600">
            Управление учётной записью и сохранёнными финансовыми расчётами.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[minmax(320px,390px)_1fr] gap-6 items-start">
          {/* Account */}
          <div className="flex flex-col gap-5">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#0F172A]">
                    <User className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h2 className="font-text text-base font-semibold text-[#0F172A]">
                    Данные профиля
                  </h2>
                </div>
              </div>

              <dl className="rounded-lg border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0] text-sm">
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <dt className="text-xs text-slate-500">Email</dt>
                  <dd className="font-medium text-[#0F172A] truncate">
                    {user.email}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <dt className="text-xs text-slate-500">Дата регистрации</dt>
                  <dd className="font-medium text-slate-700 tabular-nums">
                    {new Intl.DateTimeFormat("ru-RU").format(
                      new Date(user.dateJoined)
                    )}
                  </dd>
                </div>
              </dl>

              {logoutError && (
                <p role="alert" className="mt-3 text-xs text-rose-600">
                  {logoutError}
                </p>
              )}
              <Link
                href="/portfolio"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:border-slate-400"
              >
                <LineChart className="h-4 w-4" aria-hidden="true" />
                Открыть портфель
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 hover:border-rose-300 px-4 py-2.5 text-sm font-medium text-rose-600 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Выйти из аккаунта</span>
              </button>
            </div>

          </div>

          {/* Right Column — Saved Calculations */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-[#E2E8F0]">
              <div>
                <h2 className="font-title text-xl font-bold text-[#0F172A]">
                  Сохранённые расчёты
                </h2>
                <p className="font-text text-xs text-slate-500">
                  История сохранённых финансовых моделей и сценариев
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A]">
                <Bookmark
                  className="w-3.5 h-3.5 text-[#16A34A]"
                  aria-hidden="true"
                />
                <span>Записей: {savedCalculations.length}</span>
              </span>
            </div>

            {savedCalculations.length === 0 ? (
              <div className="py-14 px-6 flex flex-col items-center text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-slate-400">
                  <Calculator className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-title text-lg font-bold text-[#0F172A]">
                  Сохранённых расчётов пока нет
                </h3>
                <p className="mt-1.5 max-w-sm font-text text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Смоделируйте накопления или Unit-экономику в калькуляторе и
                  нажмите «Сохранить расчёт», чтобы вернуться к результатам здесь.
                </p>
                <Link
                  href="/calculator"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
                >
                  <Calculator className="w-4 h-4" aria-hidden="true" />
                  <span>Перейти в калькулятор</span>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-slate-100/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-5 sm:px-6">Расчёт и тип</th>
                      <th className="py-3 px-4">Дата</th>
                      <th className="py-3 px-4 text-right">
                        Ключевой результат
                      </th>
                      <th className="py-3 px-5 sm:px-6 text-right">Действия</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] bg-white text-sm">
                    {savedCalculations.map((item) => {
                      const isCompound = item.mode === "compound";
                      const dateText =
                        item.dateFormatted ||
                        new Date().toLocaleDateString("ru-RU");
                      const titleText =
                        item.title ||
                        (isCompound
                          ? "Расчёт сложного процента"
                          : "Расчёт Unit-экономики");
                      const resultText = item.keyResult || item.summaryLabel;

                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-[#F8FAFC] transition-colors"
                        >
                          <td className="py-3.5 px-5 sm:px-6">
                            <div className="flex flex-col gap-1">
                              <span className="font-medium text-[#0F172A]">
                                {titleText}
                              </span>
                              <span
                                className={`inline-flex w-fit items-center rounded px-2 py-0.5 text-[11px] font-semibold ${
                                  isCompound
                                    ? "bg-[#DCFCE7] text-[#16A34A]"
                                    : "bg-slate-100 text-[#0F172A]"
                                }`}
                              >
                                {isCompound
                                  ? "Сложный процент"
                                  : "Unit-экономика"}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                            {dateText}
                          </td>
                          <td className="py-3.5 px-4 text-right font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                            {resultText}
                          </td>
                          <td className="py-3.5 px-5 sm:px-6">
                            <div className="flex items-center justify-end gap-1.5">
                              <Link
                                href={`/calculator?load=${encodeURIComponent(
                                  item.id
                                )}`}
                                title="Открыть в калькуляторе"
                                aria-label="Открыть в калькуляторе"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-slate-600 hover:border-[#0F172A] hover:text-[#0F172A] transition-colors"
                              >
                                <ExternalLink
                                  className="w-4 h-4"
                                  aria-hidden="true"
                                />
                              </Link>
                              <button
                                type="button"
                                onClick={() =>
                                  deleteCalculationSnapshot(item.id)
                                }
                                title="Удалить"
                                aria-label="Удалить"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                              >
                                <Trash2
                                  className="w-4 h-4"
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
