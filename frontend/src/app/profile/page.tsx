import type { Metadata } from "next";
import { ProfileView } from "@/src/features/profile";

export const metadata: Metadata = {
  title: "Личный кабинет — FinBalance",
  description:
    "Профиль пользователя FinBalance и сохранённые финансовые расчёты.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
