"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { loginUser } from "@/src/entities/user";
import { PasswordField, TextField } from "@/src/shared/ui/FormField";
import AuthCardShell from "./AuthCardShell";

type LoginErrors = {
  email?: string;
  password?: string;
  form?: string;
};

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showForgotHint, setShowForgotHint] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});

  const validate = (): LoginErrors => {
    const next: LoginErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Введите корректный адрес электронной почты";
    }
    if (password.length < 8) {
      next.password = "Пароль должен содержать минимум 8 символов";
    }
    if (Object.keys(next).length > 0) {
      next.form =
        "Проверьте корректность адреса электронной почты и пароля.";
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await loginUser(email.trim(), password);
      router.push("/profile");
    } catch (error) {
      setErrors({
        form:
          error instanceof Error
            ? error.message
            : "Не удалось выполнить вход. Попробуйте ещё раз.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthCardShell
      title="Вход в аккаунт"
      subtitle="Войдите, чтобы сохранять финансовые расчёты и управлять прогнозами"
      footerText="Нет аккаунта?"
      footerLinkText="Зарегистрироваться"
      footerHref="/register"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {errors.form && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errors.form}</span>
          </div>
        )}

        <TextField
          id="login-email"
          name="email"
          type="email"
          label="Email"
          value={email}
          onChange={(val) => {
            setEmail(val);
            if (errors.email || errors.form) setErrors({});
          }}
          placeholder="name@example.com"
          autoComplete="email"
          error={errors.email}
          required
        />

        <PasswordField
          id="login-password"
          name="password"
          label="Пароль"
          value={password}
          onChange={(val) => {
            setPassword(val);
            if (errors.password || errors.form) setErrors({});
          }}
          autoComplete="current-password"
          error={errors.password}
          required
        />

        <div className="flex justify-end pt-0.5">
          <button
            type="button"
            onClick={() => setShowForgotHint((prev) => !prev)}
            className="text-xs font-medium text-slate-500 hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            Забыли пароль?
          </button>
        </div>

        {showForgotHint && (
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[11px] text-slate-600 leading-relaxed">
            Восстановление пароля доступно через администратора проекта.
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 w-full rounded-lg bg-[#0F172A] hover:bg-slate-800 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Входим..." : "Войти"}
        </button>
      </form>
    </AuthCardShell>
  );
}
