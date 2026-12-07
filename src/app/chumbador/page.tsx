import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { PaginaModulo } from "@/components/landing/pagina-modulo";
import "@/components/landing/landing.css";

const outfit = Outfit({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-outfit" });

export const metadata: Metadata = {
  title: "BY.CHUMBADOR: Placa de Base e Chumbadores de Pilar Metálico | BY.FUST",
  description:
    "Verifique placa de base e chumbadores de pilar metálico pela NBR 8800:2024: espessura da placa, tração e cortante nos chumbadores, pressão no concreto e cone de arrancamento, com memória de cálculo em PDF.",
  keywords: [
    "chumbador",
    "placa de base",
    "base de pilar metálico",
    "cone de arrancamento",
    "NBR 8800",
    "ancoragem em concreto",
  ],
  openGraph: {
    title: "BY.CHUMBADOR: Placa de Base e Chumbadores",
    description: "16 tipos de chumbador, placa, chumbadores e concreto pela NBR 8800:2024 e memória de cálculo em PDF.",
    url: "https://byfust.com.br/chumbador",
    siteName: "BY.FUST",
    type: "website",
    locale: "pt_BR",
  },
  alternates: {
    canonical: "https://byfust.com.br/chumbador",
  },
};

export default function ChumbadorPage() {
  return (
    <div className={outfit.variable}>
      <PaginaModulo chave="chumbador" />
    </div>
  );
}
