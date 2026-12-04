import type { Metadata } from "next";
import { ProfileView } from "@/src/features/profile";

export const metadata: Metadata = {
  title: "Личный кабинет — FinBalance",
  description:
    "Профиль пользователя FinBalance, смена пароля и сохранённые финансовые расчёты.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
