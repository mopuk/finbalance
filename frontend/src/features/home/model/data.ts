import type { HeroIndicator, HomeModule } from "./types";

export const HERO_INDICATORS: HeroIndicator[] = [
  {
    title: "Ставка инфляции (базовая)",
    value: "7.5%",
    explanation: "Ориентир ЦБ",
    positive: false,
    comment: "Минимальный порог доходности для сбережений",
  },
  {
    title: "Средняя доходность индекса",
    value: "+14.2%",
    explanation: "Ретроспектива",
    positive: true,
    comment: "Индекс Мосбиржи полной доходности за 15 лет",
  },
  {
    title: "Рекомендуемая подушка",
    value: "3–6 мес.",
    explanation: "Ликвидность",
    positive: false,
    comment: "Неприкосновенный резерв в базовых инструментах",
  },
  {
    title: "Горизонт планирования",
    value: "10+ лет",
    explanation: "Сложный процент",
    positive: false,
    comment: "Оптимальный срок для раскрытия инвестиций",
  },
];

export const HOME_MODULES: HomeModule[] = [
  {
    title: "Интерактивный калькулятор",
    description:
      "Расчет свободного остатка от зарплаты, инвестиционного капитала и прогнозирование прогрессии по годам с учетом досрочных пополнений и капитализации.",
    link: "/calculator",
    linkText: "Перейти в расчетный блок",
    icon: "calculator",
  },
  {
    title: "Аналитика и прогнозы",
    description:
      "Учёт биржевых транзакций, автоматическое получение котировок Мосбиржи (MOEX ISS), структура активов и предиктивное моделирование стоимости портфеля на 5–10 лет.",
    link: "/calculator",
    linkText: "Открыть аналитическую панель",
    icon: "analytics",
  },
];
