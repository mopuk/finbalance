import type { Metadata } from "next";
import { RegisterForm } from "@/src/features/auth";

export const metadata: Metadata = {
  title: "Создание аккаунта — FinBalance",
  description: "Регистрация нового пользователя FinBalance.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
