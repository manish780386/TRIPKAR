import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { registerUser } from "../api/trips";
import useAuthStore from "../store/authStore";

export default function RegisterPage() {
  const { t }  = useTranslation();
  const [showP, setShowP]   = useState(false);
  const [showC, setShowC]   = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const schema = z.object({
    name:            z.string().min(2, t("errors.required")),
    email:           z.string().email(t("errors.invalidEmail")),
    password:        z.string().min(6, t("errors.minPassword")),
    confirmPassword: z.string(),
  }).refine(d => d.password === d.confirmPassword, { message: t("errors.passwordMatch"), path: ["confirmPassword"] });

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await registerUser({ name: data.name, email: data.email, password: data.password });
      login(res.user, res.access, res.refresh);
      toast.success("Account created! Welcome to TripKar 🎉");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.error?.detail || t("errors.registerFailed"));
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-5 bg-brand-bg relative overflow-hidden py-10">
      <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-brand-accent/6 blur-[100px] pointer-events-none" />

      <motion.div className="w-full max-w-sm relative z-10"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Link to="/" className="block font-display font-extrabold text-2xl text-center mb-10">
          Trip<span className="text-brand-accent">Kar</span>
        </Link>

        <div className="card">
          <h1 className="font-display font-bold text-xl mb-1">{t("auth.register.title")} 🚀</h1>
          <p className="text-brand-muted text-sm mb-7">{t("auth.register.subtitle")}</p>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
            <div>
              <label className="field-label">{t("auth.register.name")}</label>
              <input {...register("name")} type="text" placeholder="John Doe" className={`input ${errors.name ? "input-error" : ""}`} />
              {errors.name && <p className="field-error">{errors.name.message}</p>}
            </div>
            <div>
              <label className="field-label">{t("auth.register.email")}</label>
              <input {...register("email")} type="email" placeholder="you@email.com" className={`input ${errors.email ? "input-error" : ""}`} />
              {errors.email && <p className="field-error">{errors.email.message}</p>}
            </div>
            <div>
              <label className="field-label">{t("auth.register.password")}</label>
              <div className="relative">
                <input {...register("password")} type={showP ? "text" : "password"} placeholder="••••••••" className={`input pr-10 ${errors.password ? "input-error" : ""}`} />
                <button type="button" onClick={() => setShowP(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-white transition-colors">
                  {showP ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="field-error">{errors.password.message}</p>}
            </div>
            <div>
              <label className="field-label">{t("auth.register.confirm")}</label>
              <div className="relative">
                <input {...register("confirmPassword")} type={showC ? "text" : "password"} placeholder="••••••••" className={`input pr-10 ${errors.confirmPassword ? "input-error" : ""}`} />
                <button type="button" onClick={() => setShowC(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-white transition-colors">
                  {showC ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="field-error">{errors.confirmPassword.message}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary justify-center mt-1">
              {loading ? <><span className="spinner" /> {t("auth.register.loading")}</> : <>{t("auth.register.cta")} <ArrowRight size={15} /></>}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-brand-muted mt-6">
          {t("auth.register.hasAccount")}{" "}
          <Link to="/login" className="text-brand-accent hover:underline font-medium">{t("auth.register.login")}</Link>
        </p>
      </motion.div>
    </div>
  );
}