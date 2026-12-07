import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { PaginaModulo } from "@/components/landing/pagina-modulo";
import "@/components/landing/landing.css";

const outfit = Outfit({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-outfit" });

export const metadata: Metadata = {
  title: "BY.BLOCOS: Dimensionamento de Blocos de Coroamento | BY.FUST",
  description:
    "Dimensione blocos de coroamento sobre estacas com modelo de bielas e tirantes 3D. 17 tipologias e polígono livre, múltiplos pilares, estacas inclinadas, NBR 6118:2023, relatório PDF e visualização 3D interativa.",
  keywords: [
    "bloco de coroamento",
    "bloco sobre estacas",
    "bielas e tirantes",
    "STM 3D",
    "dimensionamento bloco fundação",
    "NBR 6118",
    "cálculo estrutural blocos",
  ],
  openGraph: {
    title: "BY.BLOCOS: Dimensionamento de Blocos de Coroamento",
    description:
      "17 tipologias de blocos sobre estacas com bielas e tirantes 3D, verificação de nós CCC, CCT e CTT e memorial em PDF.",
    url: "https://byfust.com.br/blocos",
    siteName: "BY.FUST",
    type: "website",
    locale: "pt_BR",
  },
  alternates: {
    canonical: "https://byfust.com.br/blocos",
  },
};

export default function BlocosPage() {
  return (
    <div className={outfit.variable}>
      <PaginaModulo chave="blocos" />
    </div>
  );
}
