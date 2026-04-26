import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Calendar, Wallet, MapPin, Users, CloudSun,
  Share2, Loader2, Clock, Utensils, Hotel, Car,
  CheckCircle2, ChevronLeft, ChevronRight, Gem,
} from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { fetchTrip } from "../api/trips";

/* ── Budget donut ───────────────────────────────────────────── */
const PIE_COLORS = ["#3dffa0", "#ff6b35", "#ffd166", "#6096ff", "#a78bfa", "#34d399"];

function BudgetChart({ breakdown }) {
  const data = Object.entries(breakdown)
    .filter(([, v]) => Number(v) > 0)
    .map(([name, value]) => ({ name, value: Number(value) }));

  if (!data.length) return null;

  return (
    <div className="card">
      <h3 className="font-display font-bold text-base mb-4">Budget Breakdown</h3>
      <ResponsiveContainer width="100%" height={170}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={75}
            paddingAngle={3} dataKey="value">
            {data.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} strokeWidth={0} />)}
          </Pie>
          <Tooltip
            contentStyle={{ background: "#131d17", border: "1px solid #1e2e24", borderRadius: "10px", fontSize: "12px", color: "#f0f5f2" }}
            formatter={(v) => [`₹${Number(v).toLocaleString("en-IN")}`, ""]}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex flex-col gap-2 mt-2">
        {data.map((item, i) => (
          <div key={item.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
              <span className="text-brand-muted capitalize">{item.name}</span>
            </div>
            <span className="text-white font-medium">₹{Number(item.value).toLocaleString("en-IN")}</span>
          </div>
        ))}
        <div className="flex items-center justify-between text-xs border-t border-brand-border pt-2 mt-1">
          <span className="text-brand-muted font-medium">Total</span>
          <span className="text-brand-accent font-bold">
            ₹{data.reduce((s, d) => s + d.value, 0).toLocaleString("en-IN")}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ── Activity icon ──────────────────────────────────────────── */
const ICON_MAP = {
  food:      <Utensils size={13} />,
  hotel:     <Hotel size={13} />,
  transport: <Car size={13} />,
  activity:  <CheckCircle2 size={13} />,
  default:   <Clock size={13} />,
};

const TYPE_COLOR = {
  food:      "bg-brand-warn/10 text-brand-warn border-brand-warn/20",
  hotel:     "bg-purple-400/10 text-purple-400 border-purple-400/20",
  transport: "bg-sky-400/10 text-sky-400 border-sky-400/20",
  activity:  "bg-brand-accent/10 text-brand-accent border-brand-accent/20",
  default:   "bg-brand-raised text-brand-muted border-brand-border",
};

/* ── Activity card ──────────────────────────────────────────── */
function ActivityCard({ act, index }) {
  const colorClass = TYPE_COLOR[act.type] ?? TYPE_COLOR.default;
  return (
    <motion.div
      className="flex gap-4 relative"
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      {/* Timeline dot + line */}
      <div className="flex flex-col items-center flex-shrink-0">
        <div className={`w-8 h-8 rounded-xl border flex items-center justify-center ${colorClass}`}>
          {ICON_MAP[act.type] ?? ICON_MAP.default}
        </div>
        <div className="w-px flex-1 bg-brand-border mt-1 mb-1" />
      </div>

      <div className="flex-1 pb-5 min-w-0">
        <div className="bg-brand-raised border border-brand-border rounded-xl p-4">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white leading-tight">{act.title}</p>
              {act.location && (
                <p className="text-xs text-brand-muted flex items-center gap-1 mt-1">
                  <MapPin size={10} /> {act.location}
                </p>
              )}
            </div>
            <div className="flex flex-col items-end gap-1 flex-shrink-0">
              {act.time && <span className="text-xs text-brand-muted">{act.time}</span>}
              {act.cost > 0 && (
                <span className="text-xs text-brand-accent font-semibold">
                  ₹{Number(act.cost).toLocaleString("en-IN")}
                </span>
              )}
            </div>
          </div>
          {act.notes && (
            <p className="text-xs text-brand-muted mt-2 leading-relaxed border-t border-brand-border pt-2">
              💡 {act.notes}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ── TripDetailPage ─────────────────────────────────────────── */
export default function TripDetailPage() {
  const { id }    = useParams();
  const { t }     = useTranslation();
  const navigate  = useNavigate();
  const [activeDay, setActiveDay] = useState(0);

  const { data: trip, isLoading, isError } = useQuery({
    queryKey: ["trip", id],
    queryFn:  () => fetchTrip(id),
  });

  const handleShare = async () => {
    const url  = window.location.href;
    const text = `Check out my ${trip?.title} trip plan!\n${url}`;
    if (navigator.share) {
      await navigator.share({ title: trip?.title, text, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(text);
      toast.success("Link copied to clipboard!");
    }
  };

  /* Loading */
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg">
      <Loader2 size={28} className="text-brand-accent animate-spin" />
    </div>
  );

  /* Error */
  if (isError || !trip) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-brand-bg px-5">
      <p className="text-brand-muted text-sm">{t("errors.generic")}</p>
      <Link to="/dashboard" className="btn-secondary"><ArrowLeft size={15} /> Back</Link>
    </div>
  );

  const days = trip.itinerary?.days ?? [];
  const currentDay = days[activeDay];

  return (
    <div className="min-h-screen bg-brand-bg px-5 md:px-12 py-10">
      <div className="max-w-6xl mx-auto">

        {/* Back */}
        <Link to="/dashboard" className="btn-ghost mb-6 inline-flex items-center gap-1.5">
          <ArrowLeft size={14} /> Back to Dashboard
        </Link>

        {/* Hero header */}
        <motion.div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-10"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div>
            <span className={`badge-muted capitalize mb-3 inline-block ${
              trip.status === "upcoming" ? "text-brand-accent border-brand-accent/20 bg-brand-accent/8" : ""
            }`}>{trip.status}</span>
            <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight mb-3 leading-tight">
              {trip.title}
            </h1>
            <div className="flex flex-wrap gap-4 text-sm text-brand-muted">
              <span className="flex items-center gap-1.5"><MapPin size={13} /> {trip.destination}</span>
              {trip.start_date && (
                <span className="flex items-center gap-1.5">
                  <Calendar size={13} />
                  {dayjs(trip.start_date).format("DD MMM")}
                  {trip.end_date && ` – ${dayjs(trip.end_date).format("DD MMM YYYY")}`}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Wallet size={13} /> ₹{Number(trip.budget).toLocaleString("en-IN")}
              </span>
              {trip.travelers && (
                <span className="flex items-center gap-1.5">
                  <Users size={13} /> {trip.travelers} traveller{trip.travelers > 1 ? "s" : ""}
                </span>
              )}
              {trip.weather && (
                <span className="flex items-center gap-1.5"><CloudSun size={13} /> {trip.weather}</span>
              )}
            </div>
          </div>
          <button onClick={handleShare} className="btn-secondary self-start flex-shrink-0">
            <Share2 size={15} /> Share Trip
          </button>
        </motion.div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left — itinerary */}
          <div className="lg:col-span-2">
            {days.length > 0 ? (
              <>
                {/* Day tabs with prev/next */}
                <div className="flex items-center gap-2 mb-5">
                  <button onClick={() => setActiveDay(d => Math.max(0, d - 1))}
                    disabled={activeDay === 0}
                    className="w-8 h-8 rounded-lg border border-brand-border flex items-center justify-center text-brand-muted hover:text-white transition-colors disabled:opacity-30">
                    <ChevronLeft size={16} />
                  </button>

                  <div className="flex gap-2 overflow-x-auto flex-1 pb-1" style={{ scrollbarWidth: "none" }}>
                    {days.map((day, i) => (
                      <button key={i} onClick={() => setActiveDay(i)}
                        className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                          activeDay === i
                            ? "bg-brand-accent text-brand-bg"
                            : "bg-brand-raised border border-brand-border text-brand-muted hover:border-brand-accent/30"
                        }`}>
                        Day {i + 1}
                        {day.label && <span className="ml-1.5 hidden sm:inline text-xs opacity-70">· {day.label}</span>}
                      </button>
                    ))}
                  </div>

                  <button onClick={() => setActiveDay(d => Math.min(days.length - 1, d + 1))}
                    disabled={activeDay === days.length - 1}
                    className="w-8 h-8 rounded-lg border border-brand-border flex items-center justify-center text-brand-muted hover:text-white transition-colors disabled:opacity-30">
                    <ChevronRight size={16} />
                  </button>
                </div>

                {/* Activities */}
                <AnimatePresence mode="wait">
                  <motion.div key={activeDay}
                    initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.25 }}>
                    {currentDay?.activities?.length > 0 ? (
                      <div className="flex flex-col">
                        {currentDay.activities.map((act, i) => (
                          <ActivityCard key={i} act={act} index={i} />
                        ))}
                      </div>
                    ) : (
                      <div className="card text-center py-10 text-brand-muted text-sm">
                        No activities for this day.
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </>
            ) : (
              <div className="card text-center py-16 flex flex-col items-center gap-4">
                <div className="text-4xl">🗺️</div>
                <p className="text-brand-muted text-sm">No itinerary generated yet.</p>
                <Link to="/chat" className="btn-primary">
                  Generate with AI
                </Link>
              </div>
            )}
          </div>

          {/* Right sidebar */}
          <div className="flex flex-col gap-4">
            {/* Budget chart */}
            {trip.budget_breakdown && Object.keys(trip.budget_breakdown).length > 0 && (
              <BudgetChart breakdown={trip.budget_breakdown} />
            )}

            {/* Summary card */}
            <div className="card flex flex-col gap-3">
              <h3 className="font-display font-bold text-base">Trip Summary</h3>
              {[
                { label: "Destination",  value: trip.destination },
                { label: "Duration",     value: days.length > 0 ? `${days.length} days` : `${trip.duration_days ?? "—"} days` },
                { label: "Budget",       value: `₹${Number(trip.budget).toLocaleString("en-IN")}` },
                { label: "Travellers",   value: trip.travelers ?? 1 },
                { label: "Best Season",  value: trip.best_season || "—" },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center text-sm">
                  <span className="text-brand-muted">{label}</span>
                  <span className="text-white font-medium text-right">{value}</span>
                </div>
              ))}
            </div>

            {/* Hidden gems */}
            {trip.tips?.length > 0 && (
              <div className="card flex flex-col gap-3">
                <h3 className="font-display font-bold text-base flex items-center gap-2">
                  <Gem size={15} className="text-brand-accent" /> Hidden Gems & Tips
                </h3>
                <ul className="flex flex-col gap-2.5">
                  {trip.tips.map((tip, i) => (
                    <li key={i} className="text-xs text-brand-muted leading-relaxed flex gap-2">
                      <span className="text-brand-accent mt-0.5 flex-shrink-0">•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}