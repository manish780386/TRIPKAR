import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { ArrowRight, Brain, Wallet, WifiOff, Gem, CloudSun, Share2, Check, Zap } from "lucide-react";
import useReveal from "../hooks/useReveal.js";

const FEATURE_META = [
  { icon: <Brain size={20} />,    color: "text-brand-accent bg-brand-accent/10",  badge: "AI"   },
  { icon: <Wallet size={20} />,   color: "text-brand-warn bg-brand-warn/10"                     },
  { icon: <WifiOff size={20} />,  color: "text-brand-yellow bg-brand-yellow/10"                 },
  { icon: <Gem size={20} />,      color: "text-purple-400 bg-purple-400/10"                     },
  { icon: <CloudSun size={20} />, color: "text-sky-400 bg-sky-400/10"                           },
  { icon: <Share2 size={20} />,   color: "text-green-400 bg-green-400/10",        badge: "Free" },
];

const PLAN_PRICES = { free: "0", pro: "199", team: "499" };

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay, ease: "easeOut" },
});

export default function HomePage() {
  const { t } = useTranslation();
  useReveal();

  const featureKeys = ["ai", "budget", "offline", "gems", "weather", "share"];
  const planKeys    = ["free", "pro", "team"];

  return (
    <main>

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="min-h-screen flex flex-col justify-center px-5 md:px-12 pt-8 pb-16 relative overflow-hidden">
        {/* Orbs */}
        <div className="absolute -top-32 -right-24 w-[480px] h-[480px] rounded-full bg-brand-accent/8 blur-[100px] pointer-events-none animate-float" />
        <div className="absolute bottom-10 -left-20 w-[360px] h-[360px] rounded-full bg-brand-warn/6 blur-[80px] pointer-events-none animate-float" style={{ animationDelay: "2s" }} />

        <div className="max-w-6xl mx-auto w-full grid md:grid-cols-2 gap-12 items-center relative z-10">

          {/* Left */}
          <div>
            <motion.div {...fadeUp(0)} className="badge-accent inline-flex items-center gap-2 mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse2" />
              {t("hero.badge")}
            </motion.div>

            <motion.h1 {...fadeUp(0.1)}
              className="font-display font-extrabold text-5xl md:text-6xl lg:text-[72px] leading-[1.0] tracking-tight mb-6">
              {t("hero.line1")}
              <br />
              <span className="opacity-25" style={{ WebkitTextStroke: "1px rgba(240,245,242,0.4)" }}>
                {t("hero.line2")}
              </span>
              <br />
              <span className="text-gradient">{t("hero.line3")}</span>
            </motion.h1>

            <motion.p {...fadeUp(0.2)} className="section-sub mb-8">
              {t("hero.subtitle")}
            </motion.p>

            <motion.div {...fadeUp(0.3)} className="flex flex-col sm:flex-row gap-3">
              <Link to="/register" className="btn-primary">
                {t("hero.cta")} <ArrowRight size={16} />
              </Link>
              <a href="#how" className="btn-secondary">{t("hero.demo")}</a>
            </motion.div>

            {/* Stats */}
            <motion.div {...fadeUp(0.4)} className="flex flex-wrap gap-8 mt-12 pt-8 border-t border-brand-border">
              {[
                { val: "10k+", key: "trips"   },
                { val: "₹2L+", key: "savings" },
                { val: "500+", key: "gems"    },
                { val: "4.9★", key: "rating"  },
              ].map(({ val, key }) => (
                <div key={key}>
                  <div className="font-display font-bold text-3xl tracking-tight">
                    {val.includes("★")
                      ? <>{val.replace("★", "")}<span className="text-brand-yellow">★</span></>
                      : <>{val.replace("+", "")}<span className="text-brand-accent">+</span></>}
                  </div>
                  <div className="text-brand-muted text-xs uppercase tracking-wider mt-1">{t(`hero.stats.${key}`)}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right — chat preview */}
          <motion.div {...fadeUp(0.5)} className="hidden md:block">
            <div className="card max-w-sm mx-auto">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-accent to-green-600 flex items-center justify-center text-brand-bg font-bold text-sm flex-shrink-0">TK</div>
                <div>
                  <div className="text-sm font-semibold">TripKar AI</div>
                  <div className="text-xs text-brand-muted flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse2" /> Online · Powered by Claude
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <div className="bubble-user">Delhi to Goa, 4 days, ₹15k budget</div>
                <div className="bubble-ai">
                  🏖️ <strong className="text-white">Goa Trip — 4 Days</strong><br /><br />
                  Day 1: Flight ₹3,200 + Hotel check-in<br />
                  Day 2: North Goa beaches + flea market<br />
                  Day 3: South Goa + Dudhsagar falls<br />
                  Day 4: Local food trail + return
                </div>
                <div className="bg-brand-accent/6 border border-brand-accent/12 rounded-xl p-3 text-xs">
                  <div className="text-brand-accent font-semibold mb-2">Budget Estimate</div>
                  {[["Flight (round trip)", "₹6,400"], ["Hotel (3 nights)", "₹4,800"], ["Food + local", "₹3,200"]].map(([k, v]) => (
                    <div key={k} className="flex justify-between text-brand-muted mb-1"><span>{k}</span><span>{v}</span></div>
                  ))}
                  <div className="flex justify-between text-white font-semibold border-t border-brand-border pt-2 mt-1">
                    <span>Total</span><span>₹14,400 ✓</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-4 bg-brand-raised border border-brand-border rounded-xl px-3 py-2.5 items-center">
                <span className="text-brand-muted text-xs flex-1">Type your destination…</span>
                <div className="w-7 h-7 bg-brand-accent rounded-lg flex items-center justify-center text-brand-bg text-sm font-bold">↑</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FREE TRIPS BANNER ─────────────────────────────────── */}
      <section className="px-5 md:px-12 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-brand-accent/6 border border-brand-accent/20 rounded-2xl px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 reveal">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-accent/15 flex items-center justify-center flex-shrink-0">
                <Zap size={18} className="text-brand-accent" />
              </div>
              <div>
                <div className="font-display font-bold text-sm">Start with 5 free AI trips!</div>
                <div className="text-brand-muted text-xs">No credit card needed · Upgrade anytime</div>
              </div>
            </div>
            <Link to="/register" className="btn-primary text-sm py-2.5 flex-shrink-0">
              Get Started Free <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────── */}
      <section className="py-20 px-5 md:px-12" id="features">
        <div className="max-w-6xl mx-auto">
          <p className="section-tag reveal">{t("hero.badge")}</p>
          <h2 className="section-title reveal">Everything in one place</h2>
          <p className="section-sub mb-12 reveal">From AI itineraries to offline access — TripKar handles every part of your trip.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featureKeys.map((key, i) => {
              const meta = FEATURE_META[i];
              return (
                <div key={key} className="card-interactive reveal group">
                  {meta.badge && <span className="badge-accent text-xs mb-4 inline-block">{meta.badge}</span>}
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center mb-4 ${meta.color}`}>{meta.icon}</div>
                  <h3 className="font-display font-bold text-base mb-2">{t(`features.items.${key}.title`)}</h3>
                  <p className="text-brand-muted text-sm leading-relaxed">{t(`features.items.${key}.desc`)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────── */}
      <section className="py-20 px-5 md:px-12 bg-brand-surface" id="how">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="section-tag reveal">How it works</p>
            <h2 className="section-title reveal">Your plan in 3 steps</h2>
            <div className="flex flex-col mt-8">
              {[
                { n: "01", title: "Tell us where you want to go",  desc: "Destination, duration, budget — that's all we need." },
                { n: "02", title: "AI builds your full itinerary", desc: "Claude AI generates a complete plan with hotels, routes, and local food." },
                { n: "03", title: "Book or share instantly",       desc: "Book via affiliate links or forward to your travel group on WhatsApp." },
              ].map((s) => (
                <div key={s.n} className="flex gap-5 py-6 border-b border-brand-border last:border-0 reveal group">
                  <div className="w-10 h-10 rounded-xl border border-brand-border flex items-center justify-center font-display text-sm font-bold text-brand-muted flex-shrink-0 transition-all duration-300 group-hover:bg-brand-accent group-hover:border-brand-accent group-hover:text-brand-bg">
                    {s.n}
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-base mb-1">{s.title}</h4>
                    <p className="text-brand-muted text-sm leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card reveal flex flex-col gap-3">
            <div className="bubble-user text-sm">Manali trip, 5 days, ₹20k, 2 people</div>
            <div className="bubble-ai text-sm">
              🏔️ <strong className="text-white">Manali Trip — 5 Days</strong><br /><br />
              Day 1: Delhi → Manali AC Bus<br />
              Day 2: Solang Valley + Snow Point<br />
              Day 3: Rohtang Pass (permit required)<br />
              Day 4: Kasol day trip · Day 5: Return
            </div>
            <div className="bg-brand-accent/6 border border-brand-accent/12 rounded-xl p-3 text-xs">
              <div className="text-brand-accent font-semibold mb-2">Budget per person</div>
              {[["Bus (2 way)", "₹2,400"], ["Hotel (4N)", "₹4,000"], ["Food", "₹2,100"], ["Activities", "₹1,500"]].map(([k, v]) => (
                <div key={k} className="flex justify-between text-brand-muted mb-1"><span>{k}</span><span>{v}</span></div>
              ))}
              <div className="flex justify-between text-white font-semibold border-t border-brand-border pt-2 mt-1">
                <span>Total (2 people)</span><span>₹20,000 ✓</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PRICING ──────────────────────────────────────────── */}
      <section className="py-20 px-5 md:px-12" id="pricing">
        <div className="max-w-5xl mx-auto">
          <p className="section-tag reveal text-center">Pricing</p>
          <h2 className="section-title reveal text-center">Simple, transparent pricing</h2>
          <p className="section-sub mb-12 reveal mx-auto text-center">Start free. Upgrade when you need more.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {planKeys.map((key) => {
              const isFeatured = key === "pro";
              const price      = PLAN_PRICES[key];
              const features   = t(`pricing.plans.${key}.features`, { returnObjects: true });
              return (
                <div key={key}
                  className={`rounded-2xl p-8 border relative transition-all duration-300 hover:-translate-y-1 reveal ${
                    isFeatured
                      ? "border-brand-accent/35 bg-gradient-to-b from-brand-accent/6 to-brand-card"
                      : "border-brand-border bg-brand-card"
                  }`}>
                  {isFeatured && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-accent text-brand-bg text-xs font-bold px-4 py-1 rounded-full whitespace-nowrap">
                      Most Popular
                    </div>
                  )}
                  <div className="text-xs text-brand-muted uppercase tracking-widest mb-3">{t(`pricing.plans.${key}.name`)}</div>
                  <div className="font-display font-extrabold text-4xl tracking-tight mb-1">
                    {price === "0" ? "Free" : <><sup className="text-base font-normal text-brand-muted">₹</sup>{price}<sub className="text-sm font-normal text-brand-muted">{t(`pricing.plans.${key}.per`, { defaultValue: "" })}</sub></>}
                  </div>
                  <div className="text-brand-muted text-sm mb-6">{t(`pricing.plans.${key}.desc`)}</div>
                  <ul className="flex flex-col gap-3 mb-8">
                    {Array.isArray(features) && features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-brand-muted">
                        <Check size={14} className="text-brand-accent flex-shrink-0 mt-0.5" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Link to="/register"
                    className={`block text-center w-full py-3 rounded-full text-sm font-semibold transition-all duration-300 hover:scale-[1.02] ${
                      isFeatured ? "bg-brand-accent text-brand-bg" : "border border-brand-border text-white hover:border-brand-muted"
                    }`}>
                    {t(`pricing.plans.${key}.cta`)}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────── */}
      <footer className="border-t border-brand-border px-5 md:px-12 py-12">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-10">
          <div className="max-w-xs">
            <div className="font-display font-extrabold text-xl mb-3">Trip<span className="text-brand-accent">Kar</span></div>
            <p className="text-brand-muted text-sm leading-relaxed">{t("footer.tagline")}</p>
          </div>
          <div className="flex flex-wrap gap-10">
            {[
              { title: "Product", links: [{ label: "Features", href: "#features" }, { label: "How it works", href: "#how" }, { label: "Pricing", href: "#pricing" }] },
              { title: "Legal",   links: [{ label: "Privacy Policy", href: "#" }, { label: "Terms of Use", href: "#" }] },
            ].map((col) => (
              <div key={col.title}>
                <div className="text-xs text-brand-muted uppercase tracking-wider mb-4">{col.title}</div>
                <ul className="flex flex-col gap-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}><a href={l.href} className="text-sm text-brand-muted hover:text-white transition-colors">{l.label}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-10 pt-6 border-t border-brand-border flex flex-col sm:flex-row justify-between gap-3">
          <p className="text-brand-muted text-xs">{t("footer.copy")}</p>
          <p className="text-brand-muted text-xs">{t("footer.powered")}</p>
        </div>
      </footer>
    </main>
  );
}