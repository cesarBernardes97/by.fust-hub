"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { logout } from "@/app/auth/actions";
import Link from "next/link";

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

function getModuleConfig(userEmail: string): ModuleCard[] {
  const isBetaTester = BETA_EMAILS.includes(userEmail);
  return [
    {
      key: "blocos",
      name: "BY.BLOCOS",
      description: "Blocos de coroamento sobre estacas",
      url: BLOCOS_URL,
    },
    {
      key: "geotech",
      name: "BY.GEOTECH",
      description: "Capacidade de carga de estacas",
      url: GEOTECH_URL,
    },
    {
      key: "vigas",
      name: "BY.VIGAS",
      description: "Vigas de concreto armado",
      url: isBetaTester ? VIGAS_URL : null,
    },
    {
      key: "pilar",
      name: "BY.PILAR",
      description: "Pilares de concreto armado",
      url: isBetaTester ? PILAR_URL : null,
    },
    {
      key: "linha",
      name: "BY.LINHA",
      description: "Linhas de vida horizontais",
      url: isBetaTester ? LINHA_URL : null,
    },
    {
      key: "radier",
      name: "BY.RADIER",
      description: "Radier estaqueado de tanque",
      url: isBetaTester ? RADIER_URL : null,
      beta: true,
    },
    {
      key: "chumbador",
      name: "BY.CHUMBADOR",
      description: "Placa de base e chumbadores de pilar metálico",
      // So beta testers ate o app subir na Vercel e o domínio existir.
      url: isBetaTester ? CHUMBADOR_URL : null,
    },
    {
      key: "reservatorios",
      name: "BY.RESERVATÓRIOS",
      description: "Reservatórios de concreto armado enterrados e elevados",
      // So beta testers ate as chaves do Supabase entrarem na Vercel.
      url: isBetaTester ? RESERVATORIOS_URL : null,
    },
  ];
}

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

        {/* Module cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {getModuleConfig(user.email).map((mod) => {
            const sub = modules[mod.key];
            const isPro = sub?.plan_type === "pro" && sub?.status === "active";
            const isAvailable = mod.url !== null;

            return (
              <div
                key={mod.key}
                className={`rounded-xl border bg-card p-6 transition-all ${
                  isAvailable ? "border-white/[0.06]" : "border-white/[0.04] opacity-50"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-black tracking-tight text-card-foreground">{mod.name}</h3>
                  <div className="flex items-center gap-1.5">
                    {mod.beta && isAvailable && (
                      <span className="text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
                        BETA
                      </span>
                    )}
                    {isPro ? (
                      <span className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        PRO
                      </span>
                    ) : isAvailable ? (
                      <span className="text-[11px] font-semibold text-muted-foreground bg-white/[0.04] px-2 py-0.5 rounded">
                        FREE
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-white/30">Em breve</span>
                    )}
                  </div>
                </div>

                <p className="text-sm text-muted-foreground mb-5">{mod.description}</p>

                {sub?.current_period_end && isPro && (
                  <p className="text-[11px] text-muted-foreground/60 mb-4">
                    Renova em {new Date(sub.current_period_end).toLocaleDateString("pt-BR")}
                  </p>
                )}

                <div className="flex items-center gap-3">
                  {isAvailable && mod.url ? (
                    <a
                      href={mod.url}
                      className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-black transition-all hover:brightness-110 active:scale-[0.97]"
                    >
                      Acessar
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                    </a>
                  ) : (
                    <span className="text-sm text-muted-foreground/40">Disponível em breve</span>
                  )}

                  {isAvailable && !isPro && !mod.beta && (
                    <span className="text-[13px] text-primary font-medium">
                      {/* TODO: link para payment quando preços definidos */}
                      Upgrade disponível
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}
