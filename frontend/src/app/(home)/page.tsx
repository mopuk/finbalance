import { Hero, Modules } from "@/src/features/home";

export default function Home() {
  return (
    <div className="flex flex-col">
      <Hero />
      <Modules />
    </div>
  );
}
