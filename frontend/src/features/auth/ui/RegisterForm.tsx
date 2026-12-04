"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { registerUser } from "@/src/entities/user";
import { PasswordField, TextField } from "@/src/shared/ui/FormField";
import AuthCardShell from "./AuthCardShell";

type RegisterErrors = {
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  consent?: string;
  form?: string;
};

export default function RegisterForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});

  const validate = (): RegisterErrors => {
    const next: RegisterErrors = {};
    if (username.trim().length < 2) {
      next.username = "Укажите имя пользователя (минимум 2 символа)";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Введите корректный адрес электронной почты";
    }
    if (password.length < 6) {
      next.password = "Пароль должен содержать минимум 6 символов";
    }
    if (confirmPassword !== password || !confirmPassword) {
      next.confirmPassword = "Пароли не совпадают";
    }
    if (!consent) {
      next.consent =
        "Необходимо согласие на обработку персональных данных (152-ФЗ)";
    }
    if (Object.keys(next).length > 0) {
      next.form = "Проверьте корректность заполнения полей формы регистрации.";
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
    registerUser(username, email);
    router.push("/profile");
  };

  return (
    <AuthCardShell
      title="Создание аккаунта"
      subtitle="Зарегистрируйтесь для доступа к сохранению моделей и личному кабинету"
      footerText="Уже есть аккаунт?"
      footerLinkText="Войти"
      footerHref="/login"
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
          id="register-username"
          name="username"
          label="Имя пользователя"
          value={username}
          onChange={(val) => {
            setUsername(val);
            if (errors.username || errors.form) {
              setErrors((prev) => ({ ...prev, username: undefined, form: undefined }));
            }
          }}
          placeholder="MopuK"
          autoComplete="username"
          error={errors.username}
          required
        />

        <TextField
          id="register-email"
          name="email"
          type="email"
          label="Email"
          value={email}
          onChange={(val) => {
            setEmail(val);
            if (errors.email || errors.form) {
              setErrors((prev) => ({ ...prev, email: undefined, form: undefined }));
            }
          }}
          placeholder="name@example.com"
          autoComplete="email"
          error={errors.email}
          required
        />

        <PasswordField
          id="register-password"
          name="password"
          label="Пароль"
          value={password}
          onChange={(val) => {
            setPassword(val);
            if (errors.password || errors.form) {
              setErrors((prev) => ({ ...prev, password: undefined, form: undefined }));
            }
          }}
          autoComplete="new-password"
          error={errors.password}
          required
        />

        <PasswordField
          id="register-confirm-password"
          name="confirmPassword"
          label="Повторите пароль"
          value={confirmPassword}
          onChange={(val) => {
            setConfirmPassword(val);
            if (errors.confirmPassword || errors.form) {
              setErrors((prev) => ({
                ...prev,
                confirmPassword: undefined,
                form: undefined,
              }));
            }
          }}
          autoComplete="new-password"
          error={errors.confirmPassword}
          required
        />

        <div className="flex flex-col gap-1 pt-0.5">
          <label
            htmlFor="register-consent"
            className="inline-flex items-start gap-2.5 text-xs text-slate-600 leading-snug cursor-pointer select-none"
          >
            <input
              id="register-consent"
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                if (errors.consent || errors.form) {
                  setErrors((prev) => ({
                    ...prev,
                    consent: undefined,
                    form: undefined,
                  }));
                }
              }}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#E2E8F0] accent-[#0F172A] cursor-pointer"
            />
            <span>
              Я согласен на обработку персональных данных (152-ФЗ)
            </span>
          </label>
          {errors.consent && (
            <p className="font-text text-xs text-rose-600" role="alert">
              {errors.consent}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="mt-1 w-full rounded-lg bg-[#0F172A] hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          Зарегистрироваться
        </button>
      </form>
    </AuthCardShell>
  );
}
