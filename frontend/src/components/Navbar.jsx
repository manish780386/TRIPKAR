import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Menu, X, LogOut, LayoutDashboard, MessageSquare, Globe, Zap, Crown } from "lucide-react";
import toast from "react-hot-toast";
import useAuthStore from "../store/authStore";
import useTripStore from "../store/tripStore.js";

export default function Navbar() {
  const { t, i18n }  = useTranslation();
  const [open, setOpen]       = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, user, logout, isPremium } = useAuthStore();
  const { freeTripsLeft, openPaywall, FREE_LIMIT }   = useTripStore();
  const navigate  = useNavigate();
  const location  = useLocation();

  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const left      = freeTripsLeft();
  const isLow     = left <= 2 && !isPremium;
  const langLabel = i18n.language.startsWith("hi") ? "EN" : "हिं";

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? "bg-brand-bg/92 backdrop-blur-xl border-b border-brand-border" : "bg-transparent"
    }`}>
      <div className="max-w-6xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="font-display font-extrabold text-xl tracking-tight">
          Trip<span className="text-brand-accent">Kar</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {isAuthenticated ? (
            <><Link to="/dashboard" className="nav-link">{t("nav.dashboard")}</Link><Link to="/chat" className="nav-link">{t("nav.planTrip")}</Link></>
          ) : (
            <><a href="#features" className="nav-link">{t("nav.features")}</a><a href="#how" className="nav-link">{t("nav.howItWorks")}</a><a href="#pricing" className="nav-link">{t("nav.pricing")}</a></>
          )}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <button onClick={() => i18n.changeLanguage(i18n.language.startsWith("hi") ? "en" : "hi")}
            className="flex items-center gap-1.5 text-xs text-brand-muted hover:text-white border border-brand-border rounded-full px-3 py-1.5 transition-colors">
            <Globe size={12} /> {langLabel}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              {/* Free trips / premium badge */}
              {isPremium ? (
                <span className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-brand-accent/30 bg-brand-accent/8 text-brand-accent">
                  <Crown size={11} /> PRO
                </span>
              ) : (
                <button onClick={openPaywall}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-all duration-200 ${
                    isLow ? "border-brand-warn/40 bg-brand-warn/8 text-brand-warn" : "border-brand-border bg-brand-raised text-brand-muted hover:border-brand-muted"
                  }`}>
                  <Zap size={11} /> {left}/{FREE_LIMIT} free trips
                </button>
              )}
              <span className="text-sm text-brand-muted">{user?.name?.split(" ")[0]}</span>
              <button onClick={() => { logout(); toast.success("Logged out"); navigate("/"); }} className="btn-ghost">
                <LogOut size={14} /> {t("nav.logout")}
              </button>
            </div>
          ) : (
            <><Link to="/login" className="btn-ghost">{t("nav.login")}</Link><Link to="/register" className="btn-primary">{t("nav.getStarted")} ✈️</Link></>
          )}
        </div>

        {/* Mobile */}
        <div className="md:hidden flex items-center gap-3">
          <button onClick={() => i18n.changeLanguage(i18n.language.startsWith("hi") ? "en" : "hi")}
            className="text-xs text-brand-muted border border-brand-border rounded-full px-2.5 py-1">{langLabel}</button>
          <button onClick={() => setOpen(!open)} className="text-white p-1">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden bg-brand-surface border-b border-brand-border px-5 py-6 flex flex-col gap-5 animate-fadeUp">
          {isAuthenticated ? (
            <>
              {!isPremium && (
                <button onClick={openPaywall} className={`flex items-center gap-2 text-sm self-start px-3 py-1.5 rounded-full border transition-colors ${isLow ? "border-brand-warn/40 text-brand-warn" : "border-brand-border text-brand-muted"}`}>
                  <Zap size={12} /> {left}/{FREE_LIMIT} free trips left
                </button>
              )}
              <Link to="/dashboard" className="flex items-center gap-2 text-sm text-brand-muted hover:text-white"><LayoutDashboard size={15} /> {t("nav.dashboard")}</Link>
              <Link to="/chat"      className="flex items-center gap-2 text-sm text-brand-muted hover:text-white"><MessageSquare size={15} /> {t("nav.planTrip")}</Link>
              <div className="divider" />
              <button onClick={() => { logout(); navigate("/"); }} className="flex items-center gap-2 text-sm text-brand-muted hover:text-white"><LogOut size={15} /> {t("nav.logout")}</button>
            </>
          ) : (
            <>
              <a href="#features" className="text-sm text-brand-muted hover:text-white">{t("nav.features")}</a>
              <a href="#how"      className="text-sm text-brand-muted hover:text-white">{t("nav.howItWorks")}</a>
              <a href="#pricing"  className="text-sm text-brand-muted hover:text-white">{t("nav.pricing")}</a>
              <div className="divider" />
              <Link to="/login"    className="text-sm text-brand-muted hover:text-white">{t("nav.login")}</Link>
              <Link to="/register" className="btn-primary">{t("nav.getStarted")} ✈️</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}