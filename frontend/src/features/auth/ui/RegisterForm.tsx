"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { registerUser } from "@/src/entities/user";
import { PasswordField, TextField } from "@/src/shared/ui/FormField";
import AuthCardShell from "./AuthCardShell";

type RegisterErrors = {
  email?: string;
  password?: string;
  confirmPassword?: string;
  consent?: string;
  form?: string;
};

export default function RegisterForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});

  const validate = (): RegisterErrors => {
    const next: RegisterErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Введите корректный адрес электронной почты";
    }
    if (password.length < 8) {
      next.password = "Пароль должен содержать минимум 8 символов";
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
      await registerUser(email.trim(), password);
      router.push("/profile");
    } catch (error) {
      setErrors({
        form:
          error instanceof Error
            ? error.message
            : "Не удалось создать аккаунт. Попробуйте ещё раз.",
      });
    } finally {
      setIsSubmitting(false);
    }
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
          disabled={isSubmitting}
          className="mt-1 w-full rounded-lg bg-[#0F172A] hover:bg-slate-800 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Создаём аккаунт..." : "Зарегистрироваться"}
        </button>
      </form>
    </AuthCardShell>
  );
}
