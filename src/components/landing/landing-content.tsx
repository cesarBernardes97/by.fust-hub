"use client";

import { BridgeHero } from "@/components/bridge-hero";
import { Palco, Rodape, Topo, useTema, type Tema } from "./comum";

const BLOCOS_URL = process.env.NEXT_PUBLIC_BLOCOS_URL || "https://blocos.byfust.com.br";
const CHUMBADOR_URL = process.env.NEXT_PUBLIC_CHUMBADOR_URL || "https://chumbador.byfust.com.br";
const GEOTECH_URL = process.env.NEXT_PUBLIC_GEOTECH_URL || "https://geotech.byfust.com.br";

type Status = "ativo" | "beta" | "breve";

interface Modulo {
  key: string;
  nome: string;
  oque: string;
  itens: string[];
  status: Status;
  url?: string;
  /** página de saiba mais no hub; sem ela o card não mostra o link */
  pagina?: string;
}

const FAMILIAS: { titulo: string; mods: Modulo[] }[] = [
  {
    titulo: "Estruturas de concreto",
    mods: [
      {
        key: "blocos", nome: "BY.BLOCOS", status: "ativo", url: BLOCOS_URL, pagina: "/blocos",
        oque: "Blocos de coroamento sobre estacas, por bielas e tirantes.",
        itens: ["17 tipologias e polígono livre", "Estacas inclinadas e vários pilares", "Memorial em PDF"],
      },
      {
        key: "pilar", nome: "BY.PILAR", status: "breve", pagina: "/pilar",
        oque: "Pilares de concreto armado com flexão composta oblíqua.",
        itens: ["Seção discretizada em fibras", "2ª ordem pelos métodos da NBR 6118", "Detalhamento da armadura"],
      },
      {
        key: "vigas", nome: "BY.VIGAS", status: "breve",
        oque: "Vigas de concreto armado e protendido.",
        itens: ["Flexão simples e composta", "Cisalhamento e torção", "Detalhamento"],
      },
    ],
  },
  {
    titulo: "Geotecnia",
    mods: [
      {
        key: "geotech", nome: "BY.GEOTECH", status: "ativo", url: GEOTECH_URL, pagina: "/geotech",
        oque: "Capacidade de carga vertical e horizontal de estacas.",
        itens: ["Aoki-Velloso, Décourt-Quaresma e Teixeira", "Curvas P-Y (Reese e Matlock)", "Recalque por Aoki-Lopes", "12 tipos de estaca"],
      },
      {
        key: "radier", nome: "BY.RADIER", status: "beta",
        oque: "Radier estaqueado de tanque, com estacas em anéis.",
        itens: ["Carga por estaca", "Verificação as built", "Parecer exportável"],
      },
      {
        key: "sapatas", nome: "BY.SAPATAS", status: "breve",
        oque: "Sapatas isoladas e de divisa.",
        itens: ["Tensão no solo", "Flexão e punção", "Viga alavanca"],
      },
    ],
  },
  {
    titulo: "Obras especiais, aço e ancoragens",
    mods: [
      {
        key: "reservatorios", nome: "BY.RESERVATÓRIOS", status: "breve",
        oque: "Reservatórios de concreto armado enterrados e elevados.",
        itens: ["Empuxo de água e de solo", "Paredes e laje de fundo", "Fissuração"],
      },
      {
        key: "chumbador", nome: "BY.CHUMBADOR", status: "ativo", url: CHUMBADOR_URL, pagina: "/chumbador",
        oque: "Placa de base e chumbadores de pilar metálico.",
        itens: ["Espessura da placa", "Tração e cisalhamento no chumbador", "Arrancamento do cone"],
      },
      {
        key: "linha", nome: "BY.LINHA", status: "breve",
        oque: "Linhas de vida horizontais em cabo de aço.",
        itens: ["Fator de queda", "Zona livre de queda", "Catálogo de cabos"],
      },
    ],
  },
];

const SELO: Record<Status, string> = { ativo: "Disponível", beta: "Beta fechado", breve: "Em breve" };

function Card({ m, tema }: { m: Modulo; tema: Tema }) {
  return (
    <article className="byp-card">
      <Palco tipo={m.key} tema={tema} />
      <div className="byp-card-corpo">
        <div className="byp-card-topo">
          <h3>{m.nome}</h3>
          <span className={`byp-selo ${m.status}`}><i />{SELO[m.status]}</span>
        </div>
        <p>{m.oque}</p>
        <ul>
          {m.itens.map((i) => <li key={i}>{i}</li>)}
        </ul>
        <div className="byp-card-acoes">
          {m.status === "ativo" && m.url && (
            <a href={m.url} className="byp-btn primario">Abrir o módulo</a>
          )}
          {m.pagina && <a href={m.pagina} className="byp-btn">Saiba mais</a>}
          {!m.pagina && m.status !== "ativo" && <span className="byp-nota">Página em preparo</span>}
        </div>
      </div>
    </article>
  );
}

export function LandingContent() {
  const [tema, setTema] = useTema();

  return (
    <div className="byp">
      <Topo tema={tema} onTema={setTema} />

      <BridgeHero capa claro={tema === "claro"} />

      {/* o conteúdo sobe por cima da ponte, que fica fixa no fundo */}
      <div className="byp-corpo">
      <section id="modulos" className="byp-secao">
        <div className="byp-sec-cab">
          <h2>Módulos</h2>
          <p>Um módulo por elemento. Você assina só o que usa.</p>
        </div>
        {FAMILIAS.map((f) => (
          <div key={f.titulo} className="byp-familia">
            <h4>{f.titulo}</h4>
            <div className="byp-grade">
              {f.mods.map((m) => <Card key={m.key} m={m} tema={tema} />)}
            </div>
          </div>
        ))}
      </section>

      <section id="como" className="byp-secao">
        <div className="byp-sec-cab">
          <h2>Como funciona</h2>
        </div>
        <ol className="byp-passos">
          <li><b>01</b><h3>Geometria</h3><p>Escolha a tipologia e posicione estacas e pilares. O 3D acompanha cada alteração.</p></li>
          <li><b>02</b><h3>Cargas</h3><p>Lance normal, cortante e momentos por combinação, como sai do seu modelo global.</p></li>
          <li><b>03</b><h3>Memorial</h3><p>Baixe o PDF com as verificações, o modelo de bielas e tirantes e a armadura.</p></li>
        </ol>
      </section>

      <section id="precos" className="byp-secao">
        <div className="byp-sec-cab">
          <h2>Preços</h2>
          <p>Assinatura mensal ou anual, por módulo. Cancele quando quiser.</p>
        </div>
        <div className="byp-precos">
          <div className="byp-preco">
            <h3>BY.BLOCOS</h3>
            <div className="valor">R$ 79<small>/mês</small></div>
            <div className="alt">ou R$ 690 por ano</div>
            <a href="/cadastro" className="byp-btn">Assinar</a>
          </div>
          <div className="byp-preco destaque">
            <h3>BY.BLOCOS e BY.GEOTECH</h3>
            <div className="valor">R$ 110<small>/mês</small></div>
            <div className="alt">ou R$ 970 por ano</div>
            <a href="/cadastro" className="byp-btn primario">Assinar os dois</a>
          </div>
          <div className="byp-preco">
            <h3>BY.GEOTECH</h3>
            <div className="valor">R$ 79<small>/mês</small></div>
            <div className="alt">ou R$ 690 por ano</div>
            <a href="/cadastro" className="byp-btn">Assinar</a>
          </div>
        </div>
      </section>

      <Rodape />
      </div>
    </div>
  );
}
