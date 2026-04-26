import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { loginUser } from "../api/trips";
import useAuthStore from "../store/authStore";

export default function LoginPage() {
  const { t }  = useTranslation();
  const [show, setShow]     = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const schema = z.object({
    email:    z.string().email(t("errors.invalidEmail")),
    password: z.string().min(6, t("errors.minPassword")),
  });

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await loginUser(data);
      login(res.user, res.access, res.refresh);
      toast.success("Welcome back! 🎉");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.error?.detail || err.response?.data?.detail || t("errors.loginFailed"));
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-5 bg-brand-bg relative overflow-hidden">
      {/* Ambient */}
      <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-brand-accent/6 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-60 h-60 rounded-full bg-brand-warn/5 blur-[80px] pointer-events-none" />

      <motion.div className="w-full max-w-sm relative z-10"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Link to="/" className="block font-display font-extrabold text-2xl text-center mb-10">
          Trip<span className="text-brand-accent">Kar</span>
        </Link>

        <div className="card">
          <h1 className="font-display font-bold text-xl mb-1">{t("auth.login.title")} ✈️</h1>
          <p className="text-brand-muted text-sm mb-7">{t("auth.login.subtitle")}</p>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
            <div>
              <label className="field-label">{t("auth.login.email")}</label>
              <input {...register("email")} type="email" placeholder="you@email.com" autoComplete="email"
                className={`input ${errors.email ? "input-error" : ""}`} />
              {errors.email && <p className="field-error">{errors.email.message}</p>}
            </div>

            <div>
              <label className="field-label">{t("auth.login.password")}</label>
              <div className="relative">
                <input {...register("password")} type={show ? "text" : "password"} placeholder="••••••••"
                  autoComplete="current-password" className={`input pr-10 ${errors.password ? "input-error" : ""}`} />
                <button type="button" onClick={() => setShow(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-white transition-colors">
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="field-error">{errors.password.message}</p>}
            </div>

            <div className="flex justify-end">
              <a href="#" className="text-xs text-brand-muted hover:text-brand-accent transition-colors">{t("auth.login.forgot")}</a>
            </div>

            <button type="submit" disabled={loading} className="btn-primary justify-center mt-1">
              {loading ? <><span className="spinner" /> {t("auth.login.loading")}</> : <>{t("auth.login.cta")} <ArrowRight size={15} /></>}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-brand-muted mt-6">
          {t("auth.login.noAccount")}{" "}
          <Link to="/register" className="text-brand-accent hover:underline font-medium">{t("auth.login.register")}</Link>
        </p>
      </motion.div>
    </div>
  );
}