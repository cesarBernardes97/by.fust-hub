"use client";

import { useEffect, useState } from "react";
import { INFLUENCIA as D } from "./influencia-dados";

/* Planta do bloco com a divisão da seção do pilar em células de influência, como o motor do
   by.blocos calcula (diagrama de potência). Alterna os estados de carga para mostrar as células
   mudando com o momento. Vetor puro: nítido em qualquer tela. */

const COR = ["#F59E0B", "#3B82F6", "#22C55E", "#A855F7", "#EF4444", "#14B8A6", "#EC4899", "#84CC16", "#F97316"];
const cor = (id: number) => COR[(id - 1) % COR.length];
const pts = (p: readonly (readonly number[])[]) => p.map(([x, y]) => `${x},${-y}`).join(" ");
const kNm = (v: number) => `${v < 0 ? "−" : ""}${Math.abs(v).toLocaleString("pt-BR")} kN·m`;

export function PlantaInfluencia() {
  const [k, setK] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setK((v) => (v + 1) % D.estados.length), 2500);
    return () => clearInterval(t);
  }, []);
  const e = D.estados[k];
  const R = D.diam / 2;

  return (
    <div className="absolute inset-0 flex flex-col" style={{ fontFamily: "var(--font-outfit), system-ui, sans-serif" }}>
      <div className="flex items-start justify-between" style={{ padding: "18px 20px 0" }}>
        <div>
          <div style={{ fontSize: 12, color: "#8B949E" }}>Área de influência das estacas na seção do pilar</div>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#F2F4F6", marginTop: 2 }}>{e.nome}</div>
        </div>
        <div style={{ textAlign: "right", fontSize: 12, color: "#B6BDC5", fontVariantNumeric: "tabular-nums", lineHeight: 1.5 }}>
          <div>Nk {e.N.toLocaleString("pt-BR")} kN</div>
          <div style={{ color: e.Mx ? "#FF8A1F" : "#5B636C" }}>Mxk {kNm(e.Mx)}</div>
          <div style={{ color: e.My ? "#FF8A1F" : "#5B636C" }}>Myk {kNm(e.My)}</div>
        </div>
      </div>

      <svg viewBox="-2.55 -2.55 5.1 5.1" className="flex-1 w-full" style={{ minHeight: 0 }} aria-label="Planta do bloco com as células de influência">
        {/* contorno do bloco */}
        <polygon points={pts(D.contorno)} fill="#16191E" stroke="#3A3F46" strokeWidth={0.015} />

        {/* bielas em planta: da célula até a estaca */}
        {e.cel.map((c) => {
          const s = D.estacas.find((p) => p.id === c.e)!;
          return (
            <line key={"b" + c.e} x1={c.c[0]} y1={-c.c[1]} x2={s.x} y2={-s.y}
              stroke={cor(c.e)} strokeWidth={0.018} strokeDasharray="0.06 0.04" opacity={0.75}
              style={{ transition: "all 0.9s ease" }} />
          );
        })}

        {/* estacas */}
        {D.estacas.map((s) => (
          <g key={"e" + s.id}>
            <circle cx={s.x} cy={-s.y} r={R} fill="#0F1113" stroke={cor(s.id)} strokeWidth={0.022} />
            <text x={s.x} y={-s.y + 0.045} textAnchor="middle" fontSize={0.13} fontWeight={600} fill="#D5DAE0">E{s.id}</text>
          </g>
        ))}

        {/* células na seção do pilar */}
        {e.cel.map((c) =>
          c.p.map((f, i) => (
            <polygon key={`c${c.e}-${i}`} points={pts(f)} fill={cor(c.e)} fillOpacity={0.6} stroke="#0F1113" strokeWidth={0.008} strokeLinejoin="round" />
          )),
        )}
        {/* origem de cada biela */}
        {e.cel.map((c) => (
          <circle key={"o" + c.e} cx={c.c[0]} cy={-c.c[1]} r={0.028} fill="#F2F4F6" stroke="#0F1113" strokeWidth={0.008} />
        ))}
        {/* contorno do pilar em L */}
        <polygon points={pts(D.pilar)} fill="none" stroke="#F2F4F6" strokeWidth={0.02} strokeLinejoin="round" />
      </svg>

      <div className="flex gap-1.5 justify-center" style={{ paddingBottom: 14 }}>
        {D.estados.map((x, i) => (
          <span key={x.nome} style={{ width: 22, height: 3, background: i === k ? "#FF8A1F" : "#2F353C", transition: "background 0.3s" }} />
        ))}
      </div>
    </div>
  );
}
