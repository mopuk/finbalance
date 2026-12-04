"use client";

import { useAnimatedNumber } from "@/src/shared/lib/useAnimatedNumber";

type AnimatedNumberProps = {
  value: number;
  format: (value: number) => string;
  duration?: number;
  initialFromZero?: boolean;
  className?: string;
};

export default function AnimatedNumber({
  value,
  format,
  duration = 550,
  initialFromZero = true,
  className,
}: AnimatedNumberProps) {
  const animatedValue = useAnimatedNumber(value, duration, initialFromZero);

  return <span className={className}>{format(animatedValue)}</span>;
}
