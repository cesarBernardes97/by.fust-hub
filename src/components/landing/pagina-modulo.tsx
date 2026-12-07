"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Rodape, Topo, useTema, type Tema } from "./comum";
import { INFO } from "./modulos-info";
import { PlantaInfluencia } from "./planta-influencia";
import { CorteInfluencia } from "./corte-influencia";

// animação de bielas e tirantes (planta, corte e 3D), só no navegador
const HeroVisual = dynamic(() => import("@/components/hero-visual").then((m) => m.HeroVisual), { ssr: false });
// maquete 3D animada do card do módulo (placa, chumbadores e cone de arrancamento)
const MaqueteModulo = dynamic(() => import("@/components/modulos/maquete-modulo").then((m) => m.MaqueteModulo), { ssr: false });

const SELO = { ativo: "Disponível", beta: "Beta fechado", breve: "Em breve" } as const;

/** Captura do app no tema do site: <base>_dark.webp ou <base>_light.webp */
function Tela({ base, tema, alt, eager }: { base: string; tema: Tema; alt: string; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`${base}_${tema === "claro" ? "light" : "dark"}.webp`} alt={alt} loading={eager ? "eager" : "lazy"} />
  );
}

/** Página de saiba mais de um módulo. O conteúdo vem de modulos-info.ts. */
export function PaginaModulo({ chave }: { chave: string }) {
  const [tema, setTema] = useTema();
  const [tela, setTela] = useState(0);
  const [pag, setPag] = useState(0);
  const m = INFO[chave];
  if (!m) return null;

  const abrir =
    m.status === "ativo" && m.url ? (
      <a href={m.url} className="byp-btn primario grande">Abrir o {m.nome}</a>
    ) : (
      <a href="/cadastro" className="byp-btn primario grande">Entrar na lista de espera</a>
    );
  const t = m.telas[tela];
  const paginas = m.memorial?.paginas ?? [];

  return (
    <div className="byp">
      <Topo tema={tema} onTema={setTema} base="/" />

      <section className="byp-mod-hero">
        <div>
          <div className="byp-trilha"><a href="/#modulos">Módulos</a><span>/</span>{m.familia}</div>
          <div className="byp-mod-nome">
            {m.nome}
            <span className={`byp-selo ${m.status}`}><i />{SELO[m.status]}</span>
          </div>
          <h1>{m.frase}</h1>
          <ul className="byp-pontos">
            {m.pontos.map((p) => <li key={p}>{p}</li>)}
          </ul>
          <div className="byp-hero-acoes">
            {abrir}
            <a href="#programa" className="byp-btn grande">Ver o programa</a>
          </div>
        </div>
        {m.key === "blocos" && (
          <div className="byp-stm-caixa">
            <HeroVisual className="byp-stm" comeca3d planta={<PlantaInfluencia />} corte={<CorteInfluencia />} />
            <div className="byp-stm-leg">Planta, corte e modelo 3D de bielas e tirantes. Arraste o 3D para girar.</div>
          </div>
        )}
        {m.key === "chumbador" && (
          <div className="byp-stm-caixa">
            <div className="byp-stm"><MaqueteModulo tipo="chumbador" /></div>
            <div className="byp-stm-leg">Placa de base, chumbadores e o cone de arrancamento do concreto. Arraste para girar.</div>
          </div>
        )}
      </section>

      {m.tipos && (
        <section className="byp-secao">
          <div className="byp-sec-cab"><h2>{m.tipos.titulo}</h2><p>{m.tipos.nota}</p></div>
          <div className="byp-tela" style={m.tipos.largura ? { maxWidth: m.tipos.largura, marginInline: "auto" } : undefined}>
            <Tela base={m.tipos.img} tema={tema} alt="Galeria de tipologias do programa" />
          </div>
        </section>
      )}

      <section id="programa" className="byp-secao">
        <div className="byp-sec-cab"><h2>O programa</h2><p>Telas reais, no tema que você escolheu no topo.</p></div>
        <div className="byp-regua byp-abas" role="tablist">
          {m.telas.map((x, i) => (
            <button key={x.rotulo} role="tab" aria-selected={i === tela} className={i === tela ? "on" : ""} onClick={() => setTela(i)}>
              {x.rotulo}
            </button>
          ))}
        </div>
        <div className="byp-tela">
          <Tela key={t.img + tema} base={t.img} tema={tema} alt={t.legenda} />
        </div>
        <p className="byp-tela-leg">{t.legenda}</p>
      </section>

      {m.memorial && (
        <section className="byp-secao">
          <div className="byp-sec-cab"><h2>O memorial que sai do botão</h2><p>{m.memorial.nota}</p></div>
          <div className="byp-mc">
            <div className="byp-mc-folha">
              <button className="byp-mc-seta esq" aria-label="Página anterior" onClick={() => setPag((pag + paginas.length - 1) % paginas.length)}>‹</button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${paginas[pag].img}.webp`} alt={paginas[pag].legenda} />
              <button className="byp-mc-seta dir" aria-label="Próxima página" onClick={() => setPag((pag + 1) % paginas.length)}>›</button>
            </div>
            <ol className="byp-mc-lista">
              {paginas.map((p, i) => (
                <li key={p.img}>
                  <button className={i === pag ? "on" : ""} onClick={() => setPag(i)}>
                    <span>{i + 1}</span>{p.legenda}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className="byp-secao">
        <div className="byp-sec-cab"><h2>O que ele faz</h2></div>
        <div className="byp-recursos">
          {m.destaques.map((r) => (
            <div key={r.titulo}>
              <h3>{r.titulo}</h3>
              <p>{r.texto}</p>
            </div>
          ))}
        </div>
        <dl className="byp-normas byp-normas-uma">
          {m.normas.map((n) => (
            <div key={n.codigo}><dt>{n.codigo}</dt><dd>{n.uso}</dd></div>
          ))}
        </dl>
      </section>

      <section className="byp-secao">
        <div className="byp-chamada">
          <div>
            <h2>{m.status === "ativo" ? `Calcule o próximo ${m.objeto} no ${m.nome}.` : `O ${m.nome} ainda está em desenvolvimento.`}</h2>
            <p>{m.status === "ativo" ? "Roda no navegador, sem instalar nada." : "Crie a conta para entrar na lista de espera."}</p>
          </div>
          {abrir}
        </div>
      </section>

      <Rodape />
    </div>
  );
}
