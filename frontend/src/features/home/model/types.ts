export type HeroIndicator = {
  title: string;
  value: string;
  explanation: string;
  comment: string;
  positive?: boolean;
};

export type ModuleIconName = "calculator" | "analytics";

export type HomeModule = {
  title: string;
  description: string;
  link: string;
  linkText: string;
  icon: ModuleIconName;
};
