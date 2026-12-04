import type { Metadata } from "next";
import { LoginForm } from "@/src/features/auth";

export const metadata: Metadata = {
  title: "Вход в аккаунт — FinBalance",
  description: "Авторизация в личном кабинете FinBalance.",
};

export default function LoginPage() {
  return <LoginForm />;
}
