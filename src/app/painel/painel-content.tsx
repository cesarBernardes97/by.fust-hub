"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { logout } from "@/app/auth/actions";
import Link from "next/link";
import dynamic from "next/dynamic";

// Three.js so no navegador: a maquete nao entra no HTML do servidor
const MaqueteModulo = dynamic(
  () => import("@/components/modulos/maquete-modulo").then((m) => m.MaqueteModulo),
  { ssr: false },
);

const BLOCOS_URL = process.env.NEXT_PUBLIC_BLOCOS_URL || "https://blocos.byfust.com.br";
const GEOTECH_URL = process.env.NEXT_PUBLIC_GEOTECH_URL || "https://geotech.byfust.com.br";
const PILAR_URL = process.env.NEXT_PUBLIC_PILAR_URL || "https://pilar.byfust.com.br";
const VIGAS_URL = process.env.NEXT_PUBLIC_VIGAS_URL || "https://by-vigas.vercel.app";
const LINHA_URL = process.env.NEXT_PUBLIC_LINHA_URL || "https://linha.byfust.com.br";
const RADIER_URL = process.env.NEXT_PUBLIC_RADIER_URL || "https://radier.byfust.com.br";
const CHUMBADOR_URL = process.env.NEXT_PUBLIC_CHUMBADOR_URL || "https://chumbador.byfust.com.br";
const RESERVATORIOS_URL = process.env.NEXT_PUBLIC_RESERVATORIOS_URL || "https://reservatorios.byfust.com.br";

// Emails com acesso antecipado (beta testers)
const BETA_EMAILS = [
  "cesar.bsilva@bernardesengenharia.com",
  "cesar.henrique.bernards@gmail.com",
];

interface ModuleInfo {
  plan_type: string;
  status: string;
  current_period_end: string | null;
  has_stripe: boolean;
}

interface Props {
  user: { email: string; name: string | null };
  modules: Record<string, ModuleInfo>;
  redemption: { expires_at: string } | null;
}

interface ModuleCard {
  key: string;
  name: string;
  description: string;
  url: string | null;
  /** Beta fechado: acesso por cortesia, sem checkout. */
  beta?: boolean;
}

interface ModuleGroup {
  titulo: string;
  mods: ModuleCard[];
}

/** Modulos por familia, tres por linha (aprovado pelo Cesar em 05/12/2026). */
function getModuleGroups(userEmail: string): ModuleGroup[] {
  const isBetaTester = BETA_EMAILS.includes(userEmail);
  return [
    {
      titulo: "Estruturas de concreto",
      mods: [
        { key: "blocos", name: "BY.BLOCOS", description: "Blocos de coroamento sobre estacas", url: BLOCOS_URL },
        { key: "pilar", name: "BY.PILAR", description: "Pilares de concreto armado", url: isBetaTester ? PILAR_URL : null },
        { key: "vigas", name: "BY.VIGAS", description: "Vigas de concreto armado e protendido", url: isBetaTester ? VIGAS_URL : null },
      ],
    },
    {
      titulo: "Soluções geotécnicas",
      mods: [
        { key: "geotech", name: "BY.GEOTECH", description: "Capacidade de carga de estacas", url: GEOTECH_URL },
        { key: "radier", name: "BY.RADIER", description: "Radier estaqueado de tanque", url: isBetaTester ? RADIER_URL : null, beta: true },
        // Sem app publicado ainda: so o card.
        { key: "sapatas", name: "BY.SAPATAS", description: "Sapatas isoladas e de divisa", url: null },
      ],
    },
    {
      titulo: "Obras especiais",
      mods: [
        // Sem app publicado ainda: so o card.
        { key: "apoios", name: "BY.APOIOS", description: "Aparelhos de apoio de neoprene fretado", url: null },
        // So beta testers ate as chaves do Supabase entrarem na Vercel.
        { key: "reservatorios", name: "BY.RESERVATÓRIOS", description: "Reservatórios de concreto armado enterrados e elevados", url: isBetaTester ? RESERVATORIOS_URL : null },
      ],
    },
    {
      titulo: "Aço e ancoragens",
      mods: [
        { key: "linha", name: "BY.LINHA", description: "Linhas de vida horizontais", url: isBetaTester ? LINHA_URL : null },
        // So beta testers ate o app subir na Vercel e o domínio existir.
        { key: "chumbador", name: "BY.CHUMBADOR", description: "Placa de base e chumbadores de pilar metálico", url: isBetaTester ? CHUMBADOR_URL : null },
      ],
    },
  ];
}

const SELO = "inline-flex items-center gap-1.5 text-[12px] font-medium rounded-md px-2 py-[3px] whitespace-nowrap";

export function PainelContent({ user, modules, redemption }: Props) {
  const router = useRouter();
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponMsg, setCouponMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const trialDaysLeft = redemption
    ? Math.max(0, Math.ceil((new Date(redemption.expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;
  const trialActive = trialDaysLeft !== null && trialDaysLeft > 0;

  async function handleRedeemCoupon() {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponMsg(null);
    try {
      const res = await fetch("/api/coupon/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setCouponMsg({ type: "ok", text: `Acesso liberado por ${data.trialDays} dias!` });
        setCouponCode("");
        router.refresh();
      } else {
        setCouponMsg({ type: "err", text: data.error || "Erro ao resgatar." });
      }
    } catch {
      setCouponMsg({ type: "err", text: "Erro de conexão." });
    } finally {
      setCouponLoading(false);
    }
  }

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  async function handlePortal() {
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || "Não foi possível abrir o portal. Tente novamente.");
      }
    } catch {
      alert("Erro ao conectar com o Stripe. Tente novamente.");
    }
  }

  const hasStripeSubscription = Object.values(modules).some(
    (m) => m.plan_type === "pro" && m.status === "active" && m.has_stripe
  );

  return (
    <>
      {/* Navbar */}
      <header className="fixed top-0 w-full z-50 bg-background/70 backdrop-blur-xl border-b border-white/[0.04]">
        <nav className="max-w-7xl mx-auto flex items-center justify-between px-6 h-16">
          <Link href="/" className="text-xl font-black tracking-tighter text-foreground">
            BY<span className="text-primary">.</span>FUST
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline">{user.email}</span>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 text-[13px] text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-white/[0.04]"
            >
              Sair
            </button>
          </div>
        </nav>
      </header>

      <main className="pt-28 pb-20 max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-black tracking-tight text-foreground mb-2">
            Seus módulos
          </h1>
          <p className="text-muted-foreground text-base">
            {user.name ? `Olá, ${user.name}.` : "Olá!"} Gerencie seus módulos de cálculo estrutural.
          </p>
        </div>

        {/* Manage subscription: only for real Stripe subscribers */}
        {hasStripeSubscription && (
          <div className="mb-8 p-4 rounded-xl border border-white/[0.06] bg-white/[0.02] flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">Gerenciar assinatura</p>
              <p className="text-xs text-muted-foreground mt-0.5">Alterar plano, método de pagamento ou cancelar</p>
            </div>
            <button
              onClick={handlePortal}
              className="px-4 py-2 text-[13px] font-semibold rounded-lg border border-white/[0.08] bg-white/[0.03] text-foreground transition-all hover:bg-white/[0.06] hover:border-white/[0.12] active:scale-[0.97]"
            >
              Abrir portal →
            </button>
          </div>
        )}

        {/* Coupon / Trial block */}
        {trialActive ? (
          <div className="mb-8 p-4 rounded-xl border border-primary/30 bg-primary/5 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Acesso de teste ativo: {trialDaysLeft} {trialDaysLeft === 1 ? "dia restante" : "dias restantes"}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Expira em {new Date(redemption!.expires_at).toLocaleDateString("pt-BR")}. Assine para não perder o acesso.
              </p>
            </div>
            <Link
              href="/#planos"
              className="px-4 py-2 text-[13px] font-bold rounded-lg bg-primary text-black transition-all hover:brightness-110 active:scale-[0.97] whitespace-nowrap"
            >
              Assinar agora →
            </Link>
          </div>
        ) : redemption && !trialActive ? (
          <div className="mb-8 p-4 rounded-xl border border-red-500/20 bg-red-500/5 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-sm font-semibold text-foreground">Período de teste encerrado</p>
              <p className="text-xs text-muted-foreground mt-0.5">Assine para continuar usando os módulos do BY.FUST.</p>
            </div>
            <Link
              href="/#planos"
              className="px-4 py-2 text-[13px] font-bold rounded-lg bg-primary text-black transition-all hover:brightness-110 active:scale-[0.97] whitespace-nowrap"
            >
              Ver planos →
            </Link>
          </div>
        ) : (
          <div className="mb-8 p-4 rounded-xl border border-white/[0.06] bg-white/[0.02]">
            <p className="text-sm font-semibold text-foreground mb-1">Tem um código de acesso?</p>
            <p className="text-xs text-muted-foreground mb-3">Insira seu código para liberar o acesso completo por 15 dias.</p>
            <div className="flex gap-2">
              <input
                value={couponCode}
                onChange={e => setCouponCode(e.target.value.toUpperCase())}
                onKeyDown={e => e.key === "Enter" && handleRedeemCoupon()}
                placeholder="EX: BETA2026"
                disabled={couponLoading}
                className="flex-1 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/[0.08] text-sm text-foreground font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground/40 placeholder:tracking-normal placeholder:font-sans disabled:opacity-50"
              />
              <button
                onClick={handleRedeemCoupon}
                disabled={couponLoading || !couponCode.trim()}
                className="px-4 py-2 text-[13px] font-bold rounded-lg bg-primary text-black transition-all hover:brightness-110 active:scale-[0.97] disabled:opacity-40"
              >
                {couponLoading ? "..." : "Resgatar"}
              </button>
            </div>
            {couponMsg && (
              <p className={`text-xs mt-2 ${couponMsg.type === "ok" ? "text-emerald-400" : "text-red-400"}`}>
                {couponMsg.text}
              </p>
            )}
          </div>
        )}

        {/* Module cards: por familia, no padrao do card da Mesa, com a maquete 3D de cada modulo */}
        {getModuleGroups(user.email).map((grupo, gi) => (
          <section key={grupo.titulo} className={gi ? "mt-8" : ""}>
            <h2 className="font-sans text-[13px] font-medium tracking-[0.02em] text-muted-foreground mb-3">
              {grupo.titulo}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {grupo.mods.map((mod) => {
                const sub = modules[mod.key];
                const isPro = sub?.plan_type === "pro" && sub?.status === "active";
                const isAvailable = mod.url !== null;
                const status = isPro
                  ? sub?.current_period_end
                    ? `Plano PRO, renova em ${new Date(sub.current_period_end).toLocaleDateString("pt-BR")}`
                    : "Plano PRO ativo"
                  : !isAvailable
                    ? "Disponível em breve"
                    : mod.beta
                      ? "Beta fechado, acesso liberado"
                      : "Upgrade disponível";
                const statusUp = isAvailable && !isPro && !mod.beta;

                const linha = (
                  <>
                    <div className="min-w-0 flex-1">
                      <div className="text-[15px] font-medium text-card-foreground">{mod.description}</div>
                      <div className={`text-[12.5px] ${statusUp ? "text-primary font-medium" : "text-muted-foreground"}`}>
                        {/* TODO: link para payment quando preços definidos */}
                        {status}
                      </div>
                    </div>
                    {isAvailable && (
                      <span className="rounded-lg bg-primary px-3.5 py-[7px] text-[13px] font-medium text-black whitespace-nowrap">
                        Acessar
                      </span>
                    )}
                    {isAvailable && (
                      <svg className="w-4 h-4 flex-none text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                    )}
                  </>
                );

                return (
                  <article
                    key={mod.key}
                    className="font-sans rounded-[22px] overflow-hidden bg-card shadow-[0_1px_2px_rgba(0,0,0,.4),0_14px_36px_-18px_rgba(0,0,0,.8)]"
                  >
                    <div className="relative h-[250px] bg-gradient-to-b from-[#1c1c21] to-[#0e0e11]">
                      <MaqueteModulo tipo={mod.key} />
                      <div className="pointer-events-none absolute left-5 right-5 top-4 flex items-start justify-between gap-3">
                        <div>
                          <div className="text-[12px] text-muted-foreground">Módulo</div>
                          <h3 className="text-[22px] font-medium leading-tight tracking-[-0.01em] text-card-foreground">{mod.name}</h3>
                        </div>
                        <div className="flex gap-1.5">
                          {(mod.beta || !isAvailable) && (
                            <span className={`${SELO} text-amber-400 bg-amber-500/[0.14]`}>
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                              {isAvailable ? "BETA" : "EM BREVE"}
                            </span>
                          )}
                          {isPro ? (
                            <span className={`${SELO} text-emerald-400 bg-emerald-500/[0.14]`}>
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              PRO
                            </span>
                          ) : isAvailable && !mod.beta ? (
                            <span className={`${SELO} text-muted-foreground bg-white/[0.06]`}>
                              <span className="w-1.5 h-1.5 rounded-full border border-muted-foreground" />
                              FREE
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    <div className="px-5 py-3">
                      {isAvailable && mod.url ? (
                        <a href={mod.url} className="-mx-2 flex items-center gap-3 rounded-[10px] px-2 py-3 transition-colors hover:bg-[#1d1d21]">
                          {linha}
                        </a>
                      ) : (
                        <div className="-mx-2 flex items-center gap-3 px-2 py-3">{linha}</div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </main>
    </>
  );
}
