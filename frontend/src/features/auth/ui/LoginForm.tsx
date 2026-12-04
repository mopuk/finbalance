"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { loginUser } from "@/src/entities/user";
import { PasswordField, TextField } from "@/src/shared/ui/FormField";
import AuthCardShell from "./AuthCardShell";

type LoginErrors = {
  identifier?: string;
  password?: string;
  form?: string;
};

export default function LoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showForgotHint, setShowForgotHint] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});

  const validate = (): LoginErrors => {
    const next: LoginErrors = {};
    if (!identifier.trim()) {
      next.identifier = "Введите email или логин";
    }
    if (password.length < 6) {
      next.password = "Пароль должен содержать минимум 6 символов";
    }
    if (Object.keys(next).length > 0) {
      next.form =
        "Не удалось выполнить вход. Проверьте корректность логина и пароля.";
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    loginUser(identifier);
    router.push("/profile");
  };

  const handleDemoErrorPreview = () => {
    setErrors({
      identifier: "Пользователь с такими данными не найден",
      password: "Проверьте раскладку клавиатуры и Caps Lock",
      form: "Неверный логин или пароль. Повторите попытку или создайте новый аккаунт.",
    });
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
          id="login-identifier"
          name="identifier"
          label="Email или логин"
          value={identifier}
          onChange={(val) => {
            setIdentifier(val);
            if (errors.identifier || errors.form) setErrors({});
          }}
          placeholder="MopuK или name@example.com"
          autoComplete="username"
          error={errors.identifier}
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

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <label
            htmlFor="remember-me"
            className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none"
          >
            <input
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-[#E2E8F0] accent-[#0F172A] cursor-pointer"
            />
            <span>Запомнить меня</span>
          </label>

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
            Восстановление пароля доступно через администратора учебного
            проекта. Сменить пароль после входа можно в{" "}
            <span className="font-semibold text-[#0F172A]">
              Личном кабинете
            </span>
            .
          </div>
        )}

        <button
          type="submit"
          className="mt-1 w-full rounded-lg bg-[#0F172A] hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          Войти
        </button>

        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
          <span>Демо-вход: любой логин и пароль от 6 символов</span>
          <button
            type="button"
            onClick={handleDemoErrorPreview}
            className="underline hover:text-slate-600 transition-colors cursor-pointer"
          >
            Пример ошибки
          </button>
        </div>
      </form>
    </AuthCardShell>
  );
}
