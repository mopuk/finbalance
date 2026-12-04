"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type BaseFieldProps = {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  required?: boolean;
};

type TextFieldProps = BaseFieldProps & {
  type?: "text" | "email";
};

export function TextField({
  id,
  name,
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  autoComplete,
  error,
  required,
}: TextFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="font-text text-xs font-medium text-slate-700"
      >
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
          error
            ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
            : "border-[#E2E8F0] focus:border-[#16A34A] focus:ring-[#16A34A]/15"
        }`}
      />
      {error && (
        <p className="font-text text-xs text-rose-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  placeholder = "••••••••",
  autoComplete,
  error,
  required,
}: BaseFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="font-text text-xs font-medium text-slate-700"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 pr-10 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
            error
              ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
              : "border-[#E2E8F0] focus:border-[#16A34A] focus:ring-[#16A34A]/15"
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Скрыть пароль" : "Показать пароль"}
          className="absolute right-2.5 p-1 text-slate-400 hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          {visible ? (
            <EyeOff className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Eye className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>
      {error && (
        <p className="font-text text-xs text-rose-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
