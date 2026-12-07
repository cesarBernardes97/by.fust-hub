"use client";

import { useEffect, useState } from "react";
import { CORTE as C } from "./corte-dados";
import { INFLUENCIA as D } from "./influencia-dados";

/* Elevação do mesmo bloco da planta, com as bielas e o tirante como o motor do by.blocos calcula.
   Vista de frente: estacas da frente cheias, as do fundo esmaecidas. A espessura da biela segue a
   força S; os traços correndo pela biela mostram a carga descendo do pilar até a estaca. Troca o
   estado de carga junto com a planta (2,5 s cada). */

const COR = ["#F59E0B", "#3B82F6", "#22C55E", "#A855F7", "#EF4444", "#14B8A6", "#EC4899", "#84CC16", "#F97316"];
const cor = (id: number) => COR[(id - 1) % COR.length];
const br = (v: number, casas = 0) => v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
const kNm = (v: number) => `${v < 0 ? "−" : ""}${Math.abs(v).toLocaleString("pt-BR")} kN·m`;
const ESTACA = (id: number) => D.estacas.find((p) => p.id === id)!;
/** estaca do fundo (vista de frente olha de y negativo) */
const fundo = (id: number) => ESTACA(id).y > 0.01;
const PONTA = -0.95;

export function CorteInfluencia() {
  const [k, setK] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setK((v) => (v + 1) % C.estados.length), 2500);
    return () => clearInterval(t);
  }, []);
  const e = C.estados[k];
  const cargas = D.estados[k];
  const d = e.d;
  const base = d - C.h; // face inferior do bloco (z)
  const xs = D.contorno.map((p) => p[0]);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const pil = D.pilar.map((p) => p[0]);
  const pX0 = Math.min(...pil);
  const pX1 = Math.max(...pil);
  const R = D.diam / 2;
  const bielas = [...e.bielas].sort((a, b) => Number(fundo(b.e)) - Number(fundo(a.e)));
  const critica = [...e.bielas].sort((a, b) => b.eta - a.eta)[0];
  const ordemEstacas = [...D.estacas].sort((a, b) => Number(fundo(b.id)) - Number(fundo(a.id)));
  const xsEst = D.estacas.map((s) => s.x);

  return (
    <div className="absolute inset-0 flex flex-col" style={{ fontFamily: "var(--font-outfit), system-ui, sans-serif" }}>
      <style>{`@keyframes byp-fluxo { to { stroke-dashoffset: -0.2; } }`}</style>
      <div className="flex items-start justify-between" style={{ padding: "18px 20px 0" }}>
        <div>
          <div style={{ fontSize: 12, color: "#8B949E" }}>Bielas e tirantes em elevação, vista de frente</div>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#F2F4F6", marginTop: 2 }}>{e.nome}</div>
        </div>
        <div style={{ textAlign: "right", fontSize: 12, color: "#B6BDC5", fontVariantNumeric: "tabular-nums", lineHeight: 1.5 }}>
          <div>Nk {br(cargas.N)} kN</div>
          <div style={{ color: cargas.Mx ? "#FF8A1F" : "#5B636C" }}>Mxk {kNm(cargas.Mx)}</div>
          <div style={{ color: cargas.My ? "#FF8A1F" : "#5B636C" }}>Myk {kNm(cargas.My)}</div>
        </div>
      </div>

      <svg viewBox="-2.6 -2.3 5.2 3.75" className="flex-1 w-full" style={{ minHeight: 0 }} aria-label="Elevação do bloco com bielas, tirante e reações das estacas">
        <defs>
          <pattern id="byp-hachura" width="0.09" height="0.09" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="0.09" stroke="#262B32" strokeWidth="0.012" />
          </pattern>
          <pattern id="byp-hach-estaca" width="0.035" height="0.035" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="0.035" stroke="#AEB5BD" strokeWidth="0.006" />
          </pattern>
        </defs>

        {/* estacas: do fundo esmaecidas, da frente cheias. Interrupção de seção circular (padrão
            de CAD da casa, quebra_tubo): olho hachurado na metade esquerda, cauda em S na direita,
            e geratrizes ao longo do fuste, mais juntas perto das bordas. */}
        {ordemEstacas.map((s) => {
          const f = fundo(s.id);
          const xa = s.x - R;
          const w = 2 * R;
          const y0 = -base;
          const y1 = -PONTA;
          const a = 0.13 * w;
          const n = 24;
          const meia = Array.from({ length: n + 1 }, (_, t) => t / n);
          const cima = meia.map((t) => `${xa + (w / 2) * t},${y1 - a * Math.sin(Math.PI * t)}`);
          const baixo = meia.map((t) => `${xa + (w / 2) * t},${y1 + a * Math.sin(Math.PI * t)}`).reverse().slice(1);
          const cauda = meia.map((t) => `${xa + w / 2 + (w / 2) * t},${y1 + a * Math.sin(Math.PI * t)}`);
          const geratrizes = [-65, -45, -22, 22, 45, 65].map((g) => {
            const xg = s.x + R * Math.sin((g * Math.PI) / 180);
            return { xg, yq: y1 - a * Math.sin((2 * Math.PI * (xg - xa)) / w) };
          });
          const c = cor(s.id);
          return (
            <g key={"e" + s.id} opacity={f ? 0.32 : 1}>
              <rect x={xa} y={y0} width={w} height={y1 - y0} fill="#0F1113" />
              {geratrizes.map((q) => (
                <line key={q.xg} x1={q.xg} y1={y0} x2={q.xg} y2={q.yq} stroke={c} strokeWidth={0.006} opacity={0.55} />
              ))}
              <line x1={xa} y1={y0} x2={xa} y2={y1} stroke={c} strokeWidth={0.016} />
              <line x1={xa + w} y1={y0} x2={xa + w} y2={y1} stroke={c} strokeWidth={0.016} />
              <polygon points={[...cima, ...baixo].join(" ")} fill="url(#byp-hach-estaca)" stroke={c} strokeWidth={0.012} />
              <polyline points={cauda.join(" ")} fill="none" stroke={c} strokeWidth={0.012} />
            </g>
          );
        })}

        {/* bloco */}
        <rect x={xMin} y={-d} width={xMax - xMin} height={C.h} fill="#16191E" />
        <rect x={xMin} y={-d} width={xMax - xMin} height={C.h} fill="url(#byp-hachura)" stroke="#3A3F46" strokeWidth={0.014} />

        {/* pilar e a carga */}
        <rect x={pX0} y={-(d + 0.55)} width={pX1 - pX0} height={0.55} fill="#22262C" stroke="#F2F4F6" strokeWidth={0.014} />
        <line x1={(pX0 + pX1) / 2} y1={-(d + 0.98)} x2={(pX0 + pX1) / 2} y2={-(d + 0.64)} stroke="#FF8A1F" strokeWidth={0.03} />
        <polygon points={`${(pX0 + pX1) / 2 - 0.06},${-(d + 0.66)} ${(pX0 + pX1) / 2 + 0.06},${-(d + 0.66)} ${(pX0 + pX1) / 2},${-(d + 0.57)}`} fill="#FF8A1F" />

        {/* tirante: camada de armadura na cabeça das estacas */}
        <line x1={Math.min(...xsEst) - 0.18} y1={0} x2={Math.max(...xsEst) + 0.18} y2={0} stroke="#60A5FA" strokeWidth={0.03} strokeLinecap="round" />

        {/* bielas: espessura pela força, traços descendo do pilar para a estaca */}
        {bielas.map((b) => {
          const f = fundo(b.e);
          const w = 0.016 + (b.S / 1200) * 0.06;
          const p = { x1: b.o[0], y1: -b.o[2], x2: b.t[0], y2: -b.t[2] };
          return (
            <g key={"b" + b.e} opacity={f ? 0.35 : 1}>
              <line {...p} stroke={cor(b.e)} strokeWidth={w} strokeLinecap="round" opacity={0.85} style={{ transition: "stroke-width 0.6s ease" }} />
              <line {...p} stroke="#F2F4F6" strokeWidth={w * 0.45} strokeLinecap="round" strokeDasharray="0.05 0.15" opacity={0.75}
                style={{ animation: "byp-fluxo 0.7s linear infinite" }} />
            </g>
          );
        })}

        {/* nós */}
        {e.bielas.map((b) => (
          <circle key={"o" + b.e} cx={b.o[0]} cy={-b.o[2]} r={0.026} fill="#F2F4F6" stroke="#0F1113" strokeWidth={0.008} opacity={fundo(b.e) ? 0.4 : 1} />
        ))}
        {D.estacas.map((s) => (
          <circle key={"n" + s.id} cx={s.x} cy={0} r={0.034} fill={cor(s.id)} stroke="#0F1113" strokeWidth={0.01} opacity={fundo(s.id) ? 0.45 : 1} />
        ))}

        {/* reação de cada estaca: a da frente embaixo, a do fundo em cima, esmaecida */}
        {D.estacas.map((s) => {
          const r = e.reacoes.find((x) => x.e === s.id)!;
          const f = fundo(s.id);
          const solo = !D.estacas.some((o) => o.id !== s.id && Math.abs(o.x - s.x) < 0.01);
          const y = -PONTA + (f && !solo ? 0.22 : 0.37);
          return (
            <text key={"r" + s.id} x={s.x} y={y} textAnchor="middle" fontSize={0.11} fontWeight={600}
              fill={f ? "#6B737C" : "#E6EAEE"} style={{ fontVariantNumeric: "tabular-nums" }}>
              <tspan fill={cor(s.id)} opacity={f ? 0.6 : 1}>E{s.id}</tspan> {br(r.F)} kN
            </text>
          );
        })}

        {/* altura do bloco */}
        <g stroke="#5B636C" strokeWidth={0.008}>
          <line x1={xMax + 0.14} y1={-d} x2={xMax + 0.14} y2={-base} />
          <line x1={xMax + 0.09} y1={-d} x2={xMax + 0.19} y2={-d} />
          <line x1={xMax + 0.09} y1={-base} x2={xMax + 0.19} y2={-base} />
        </g>
        <text x={xMax + 0.25} y={-(d + base) / 2} fontSize={0.1} fill="#8B949E" textAnchor="middle"
          transform={`rotate(-90 ${xMax + 0.25} ${-(d + base) / 2})`}>h = {br(C.h, 2)} m</text>
      </svg>

      <div className="flex flex-wrap justify-center" style={{ gap: "4px 14px", padding: "0 16px 8px", fontSize: 11.5, color: "#B6BDC5", fontVariantNumeric: "tabular-nums" }}>
        {e.noTopo && <span>Nó sob o pilar {e.noTopo.tipo}: η {br(e.noTopo.eta, 2)}</span>}
        <span>Biela crítica <b style={{ color: cor(critica.e) }}>E{critica.e}</b>: {br(critica.S)} kN, η {br(critica.eta, 2)}</span>
        {e.tirante && (
          <span style={{ color: "#93C5FD" }}>
            Tirante entre E{e.tirante.de} e E{e.tirante.para}: {br(e.tirante.F)} kN, {e.tirante.n} Ø {e.tirante.phi} mm
          </span>
        )}
      </div>

      <div className="flex gap-1.5 justify-center" style={{ paddingBottom: 14 }}>
        {C.estados.map((x, i) => (
          <span key={x.nome} style={{ width: 22, height: 3, background: i === k ? "#FF8A1F" : "#2F353C", transition: "background 0.3s" }} />
        ))}
      </div>
    </div>
  );
}
