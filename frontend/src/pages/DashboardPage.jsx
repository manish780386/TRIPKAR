import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, MapPin, Calendar, Wallet, ArrowRight,
  Trash2, Loader2, Crown, Zap,
} from "lucide-react";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { fetchTrips, deleteTrip } from "../api/trips";
import useAuthStore from "../store/authStore";
import useTripStore from "../store/tripStore";

/* ── Skeleton ───────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="card flex flex-col gap-4">
      <div className="skeleton h-4 w-3/4 rounded-lg" />
      <div className="skeleton h-3 w-1/2 rounded-lg" />
      <div className="skeleton h-px w-full" />
      <div className="flex gap-2">
        <div className="skeleton h-5 w-16 rounded-full" />
        <div className="skeleton h-5 w-20 rounded-full" />
      </div>
    </div>
  );
}

/* ── Trip card ──────────────────────────────────────────────── */
function TripCard({ trip, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const statusColors = {
    upcoming:  "text-brand-accent border-brand-accent/20 bg-brand-accent/8",
    ongoing:   "text-brand-yellow border-brand-yellow/20 bg-brand-yellow/8",
    completed: "text-brand-muted border-brand-border bg-brand-raised",
    draft:     "text-brand-muted border-brand-border bg-brand-raised",
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3 }}
      className="card group flex flex-col gap-4 hover:border-brand-accent/20 hover:-translate-y-1 transition-all duration-300"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <Link to={`/trip/${trip.id}`}
            className="font-display font-bold text-base hover:text-brand-accent transition-colors line-clamp-1">
            {trip.title}
          </Link>
          <div className="flex items-center gap-1.5 text-brand-muted text-xs mt-1">
            <MapPin size={11} />
            <span className="truncate">{trip.destination}</span>
          </div>
        </div>
        <span className={`badge-muted flex-shrink-0 capitalize text-[11px] ${statusColors[trip.status] ?? ""}`}>
          {trip.status}
        </span>
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-3 text-xs text-brand-muted">
        {trip.start_date && (
          <span className="flex items-center gap-1.5">
            <Calendar size={11} />
            {dayjs(trip.start_date).format("DD MMM")}
            {trip.end_date && ` – ${dayjs(trip.end_date).format("DD MMM YYYY")}`}
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <Wallet size={11} />
          ₹{Number(trip.budget).toLocaleString("en-IN")}
        </span>
      </div>

      {/* Tags */}
      {trip.tags?.length > 0 && (
        <div className="flex gap-1.5 flex-wrap">
          {trip.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="badge-muted text-[10px]">{tag}</span>
          ))}
        </div>
      )}

      {/* Footer actions */}
      <div className="flex items-center justify-between border-t border-brand-border pt-3 mt-auto">
        <Link to={`/trip/${trip.id}`}
          className="text-xs text-brand-muted hover:text-brand-accent transition-colors flex items-center gap-1">
          View Details <ArrowRight size={12} />
        </Link>

        {/* Delete */}
        {confirmDelete ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-brand-warn">Delete?</span>
            <button onClick={() => onDelete(trip.id)}
              className="text-xs text-brand-warn hover:underline">Yes</button>
            <button onClick={() => setConfirmDelete(false)}
              className="text-xs text-brand-muted hover:text-white">No</button>
          </div>
        ) : (
          <button onClick={() => setConfirmDelete(true)}
            className="text-brand-muted hover:text-brand-warn transition-colors opacity-0 group-hover:opacity-100">
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </motion.div>
  );
}

/* ── DashboardPage ──────────────────────────────────────────── */
export default function DashboardPage() {
  const { t }          = useTranslation();
  const { user, isPremium } = useAuthStore();
  const { freeTripsLeft, FREE_LIMIT, openPaywall } = useTripStore();
  const queryClient    = useQueryClient();
  const [filter, setFilter] = useState("all");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["trips"],
    queryFn:  fetchTrips,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTrip,
    onSuccess:  () => {
      queryClient.invalidateQueries(["trips"]);
      toast.success("Trip deleted.");
    },
    onError: () => toast.error("Failed to delete trip."),
  });

  const trips = Array.isArray(data) ? data : (data?.results ?? []);

  const filtered = filter === "all" ? trips : trips.filter(t => t.status === filter);

  const stats = {
    total:    trips.length,
    upcoming: trips.filter(t => t.status === "upcoming").length,
    budget:   trips.reduce((s, t) => s + Number(t.budget || 0), 0),
    dests:    new Set(trips.map(t => t.destination)).size,
  };

  const FILTERS = ["all", "upcoming", "ongoing", "completed", "draft"];

  return (
    <div className="min-h-screen bg-brand-bg px-5 md:px-12 py-10">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <motion.div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div>
            <h1 className="font-display font-bold text-2xl md:text-3xl tracking-tight">
              {t("dashboard.greeting")},{" "}
              <span className="text-brand-accent">{user?.name?.split(" ")[0] || "Traveller"}</span> 👋
            </h1>
            <p className="text-brand-muted text-sm mt-1">
              {isPremium
                ? <span className="flex items-center gap-1.5"><Crown size={13} className="text-brand-accent" /> Pro member — unlimited trips</span>
                : <span className="flex items-center gap-1.5 cursor-pointer hover:text-white transition-colors" onClick={openPaywall}>
                    <Zap size={13} /> {freeTripsLeft()}/{FREE_LIMIT} free trips remaining
                  </span>
              }
            </p>
          </div>
          <Link to="/chat" className="btn-primary self-start sm:self-auto">
            <Plus size={16} /> {t("dashboard.newTrip")}
          </Link>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: "Total Trips",  value: stats.total },
            { label: "Upcoming",     value: stats.upcoming },
            { label: "Total Budget", value: `₹${(stats.budget / 1000).toFixed(0)}k` },
            { label: "Destinations", value: stats.dests },
          ].map((s, i) => (
            <motion.div key={s.label} className="card"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}>
              <div className="font-display font-bold text-2xl tracking-tight text-white mb-1">{s.value}</div>
              <div className="text-brand-muted text-xs uppercase tracking-wider">{s.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 flex-wrap mb-6">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`text-xs px-4 py-2 rounded-full border transition-all duration-200 capitalize ${
                filter === f
                  ? "bg-brand-accent text-brand-bg border-brand-accent font-semibold"
                  : "border-brand-border text-brand-muted hover:border-brand-muted"
              }`}>
              {f}
            </button>
          ))}
        </div>

        {/* Trips grid */}
        <div>
          <h2 className="font-display font-bold text-lg mb-5">{t("dashboard.myTrips")}</h2>

          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
            </div>
          )}

          {isError && (
            <div className="card text-center py-12">
              <p className="text-brand-muted text-sm">{t("errors.generic")}</p>
            </div>
          )}

          {!isLoading && !isError && filtered.length === 0 && (
            <motion.div className="card flex flex-col items-center py-16 gap-4 text-center"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="text-5xl">🗺️</div>
              <p className="text-brand-muted text-sm">{t("dashboard.noTrips")}</p>
              <Link to="/chat" className="btn-primary">
                <Plus size={15} /> {t("dashboard.startFirst")}
              </Link>
            </motion.div>
          )}

          {!isLoading && !isError && filtered.length > 0 && (
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence>
                {filtered.map((trip) => (
                  <TripCard key={trip.id} trip={trip}
                    onDelete={(id) => deleteMutation.mutate(id)} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}