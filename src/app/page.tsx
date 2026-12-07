import { Outfit } from "next/font/google";
import { LandingContent } from "@/components/landing/landing-content";
import "@/components/landing/landing.css";

// Padrão BY (05/12/2026): Outfit em tudo, a mesma fonte do by.blocos
const outfit = Outfit({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-outfit" });

export default function Home() {
  return (
    <div className={outfit.variable}>
      <LandingContent />
    </div>
  );
}
