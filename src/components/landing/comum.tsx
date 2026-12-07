"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

/* Peças comuns à página inicial e às páginas de saiba mais (padrão BY de 05/12/2026). */

// Three.js só no navegador: a maquete não entra no HTML do servidor
const MaqueteModulo = dynamic(
  () => import("@/components/modulos/maquete-modulo").then((m) => m.MaqueteModulo),
  { ssr: false },
);

export type Tema = "claro" | "escuro";

export function useTema(): [Tema, (t: Tema) => void] {
  const [tema, setTema] = useState<Tema>("escuro");
  const lido = useRef(false);
  // o script do layout já aplicou o tema salvo antes de pintar; aqui só sincroniza o estado
  useEffect(() => {
    if (!document.documentElement.classList.contains("dark")) setTema("claro");
    lido.current = true;
  }, []);
  useEffect(() => {
    if (!lido.current) return;
    document.documentElement.classList.toggle("dark", tema === "escuro");
    localStorage.setItem("byfust-tema", tema);
  }, [tema]);
  return [tema, setTema];
}

export function Regua({ tema, onChange }: { tema: Tema; onChange: (t: Tema) => void }) {
  return (
    <div className="byp-regua" role="radiogroup" aria-label="Tema">
      {(["claro", "escuro"] as Tema[]).map((t) => (
        <button key={t} role="radio" aria-checked={tema === t} className={tema === t ? "on" : ""} onClick={() => onChange(t)}>
          {t === "claro" ? "Claro" : "Escuro"}
        </button>
      ))}
    </div>
  );
}

export function Palco({ tipo, tema, alto }: { tipo: string; tema: Tema; alto?: boolean }) {
  return (
    <div className={`byp-palco${alto ? " alto" : ""}`}>
      <MaqueteModulo key={tipo + tema} tipo={tipo} placa={tema === "claro" ? 0xc9ced5 : undefined} />
    </div>
  );
}

/** Barra de cima. `base` é "" na página inicial e "/" nas outras, para as âncoras voltarem à inicial. */
export function Topo({ tema, onTema, base = "" }: { tema: Tema; onTema: (t: Tema) => void; base?: string }) {
  return (
    <header className="byp-topo">
      <a href="/" className="byp-marca">BY<span>.</span>FUST</a>
      <nav>
        <a href={`${base}#modulos`}>Módulos</a>
        <a href={`${base}#como`}>Como funciona</a>
        <a href={`${base}#precos`}>Preços</a>
        <a href={`${base}#suporte`}>Suporte</a>
      </nav>
      <div className="byp-topo-dir">
        <Regua tema={tema} onChange={onTema} />
        <a href="/login" className="byp-btn">Entrar</a>
        <a href="/cadastro" className="byp-btn primario">Criar conta</a>
      </div>
    </header>
  );
}

export function Rodape() {
  return (
    <footer id="suporte" className="byp-rodape">
      <div className="byp-marca">BY<span>.</span>FUST</div>
      <div>contato@byfust.com.br</div>
      <div className="byp-rodape-dir">© 2026 BY.FUST</div>
    </footer>
  );
}
