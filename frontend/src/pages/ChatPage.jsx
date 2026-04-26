import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, RotateCcw, Loader2, Sparkles, MapPin, Save } from "lucide-react";
import toast from "react-hot-toast";
import dayjs from "dayjs";
import { sendChatMessage, generateItinerary, createTrip } from "../api/trips";
import useTripStore from "../store/tripStore";
import useAuthStore from "../store/authStore";

/* ── Message bubble ─────────────────────────────────────────── */
function MessageBubble({ msg, isNew }) {
  const isUser = msg.role === "user";
  return (
    <motion.div
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
      initial={isNew ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center text-sm font-bold ${
        isUser
          ? "bg-brand-accent/15 text-brand-accent"
          : "bg-gradient-to-br from-brand-accent to-green-600 text-brand-bg"
      }`}>
        {isUser ? <User size={14} /> : "TK"}
      </div>

      {/* Bubble */}
      <div className={`max-w-[80%] md:max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
        isUser ? "bubble-user" : "bubble-ai"
      }`}>
        {msg.content.split("\n").map((line, i, arr) => (
          <span key={i}>
            {line}
            {i < arr.length - 1 && <br />}
          </span>
        ))}
        <div className="text-[10px] text-brand-muted/50 mt-2 select-none">
          {dayjs(msg.timestamp).format("hh:mm A")}
        </div>
      </div>
    </motion.div>
  );
}

/* ── Typing indicator ───────────────────────────────────────── */
function TypingIndicator() {
  return (
    <motion.div className="flex gap-3"
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-accent to-green-600 flex items-center justify-center text-brand-bg font-bold text-sm flex-shrink-0">
        TK
      </div>
      <div className="bg-brand-raised border border-brand-border rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="w-1.5 h-1.5 rounded-full bg-brand-muted animate-bounce2"
            style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
    </motion.div>
  );
}

/* ── Save trip dialog ───────────────────────────────────────── */
function SaveTripDialog({ onSave, onClose, loading }) {
  const [form, setForm] = useState({
    destination: "", origin: "", days: 3, budget: 15000, travelers: 1,
  });

  return (
    <motion.div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div className="relative z-10 w-full max-w-md card"
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 28 }}>
        <h3 className="font-display font-bold text-lg mb-1">Generate Full Itinerary</h3>
        <p className="text-brand-muted text-sm mb-5">Fill in details to get a complete day-wise plan saved to your dashboard.</p>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="col-span-2">
            <label className="field-label">Destination</label>
            <input className="input" placeholder="Goa, Manali, Kerala…"
              value={form.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value }))} />
          </div>
          <div className="col-span-2">
            <label className="field-label">Origin (optional)</label>
            <input className="input" placeholder="Delhi, Mumbai…"
              value={form.origin} onChange={e => setForm(f => ({ ...f, origin: e.target.value }))} />
          </div>
          <div>
            <label className="field-label">Days</label>
            <input className="input" type="number" min={1} max={30}
              value={form.days} onChange={e => setForm(f => ({ ...f, days: +e.target.value }))} />
          </div>
          <div>
            <label className="field-label">Travelers</label>
            <input className="input" type="number" min={1} max={20}
              value={form.travelers} onChange={e => setForm(f => ({ ...f, travelers: +e.target.value }))} />
          </div>
          <div className="col-span-2">
            <label className="field-label">Total Budget (₹)</label>
            <input className="input" type="number" min={1000}
              value={form.budget} onChange={e => setForm(f => ({ ...f, budget: +e.target.value }))} />
          </div>
        </div>

        <div className="flex gap-3 mt-4">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={() => onSave(form)} disabled={loading || !form.destination}
            className="btn-primary flex-1 justify-center">
            {loading ? <><Loader2 size={14} className="animate-spin" /> Generating…</> : <><Sparkles size={14} /> Generate Plan</>}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── ChatPage ───────────────────────────────────────────────── */
export default function ChatPage() {
  const { t }        = useTranslation();
  const navigate     = useNavigate();
  const { user }     = useAuthStore();
  const { canGenerateFree, incrementFreeTrips, openPaywall, isPremium, freeTripsLeft, FREE_LIMIT } = useTripStore();

  const [messages, setMessages] = useState([
    { role: "assistant", content: t("chat.greeting"), timestamp: new Date(), isNew: false },
  ]);
  const [input,      setInput]      = useState("");
  const [loading,    setLoading]    = useState(false);
  const [saving,     setSaving]     = useState(false);
  const [showSave,   setShowSave]   = useState(false);
  const [newMsgIdx,  setNewMsgIdx]  = useState(null);

  const bottomRef = useRef(null);
  const inputRef  = useRef(null);
  const suggestions = t("chat.suggestions", { returnObjects: true });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  /* ── Check paywall before sending ─────────────────────────── */
  const checkAndSend = (text) => {
    const isPrem = useAuthStore.getState().isPremium;
    if (!isPrem && !canGenerateFree()) {
      openPaywall();
      return;
    }
    sendMessage(text);
  };

  /* ── Send message to Django → Claude ──────────────────────── */
  const sendMessage = async (text) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;

    const userMsg = { role: "user", content, timestamp: new Date(), isNew: true };
    setMessages(prev => [...prev, userMsg]);
    setNewMsgIdx(messages.length);
    setInput("");
    setLoading(true);

    try {
      const history = messages.map(({ role, content }) => ({ role, content }));
      const res     = await sendChatMessage(content, history);

      const aiMsg = { role: "assistant", content: res.reply, timestamp: new Date(), isNew: true };
      setMessages(prev => [...prev, aiMsg]);

      // Count this as one free trip use
      const isPrem = useAuthStore.getState().isPremium;
      if (!isPrem) incrementFreeTrips();

    } catch (err) {
      const msg = err.isOffline
        ? "You are offline. Please check your connection."
        : t("errors.chatFailed");
      toast.error(msg);
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  /* ── Generate + save full itinerary ───────────────────────── */
  const handleGenerateFull = async (form) => {
    const isPrem = useAuthStore.getState().isPremium;
    if (!isPrem && !canGenerateFree()) { openPaywall(); setShowSave(false); return; }

    setSaving(true);
    try {
      // 1. Create blank trip in backend
      const trip = await createTrip({
        title:       `${form.destination} Trip`,
        destination: form.destination,
        origin:      form.origin,
        travelers:   form.travelers,
        budget:      form.budget,
      });

      // 2. Generate full itinerary via Claude
      const result = await generateItinerary({
        trip_id:     trip.id,
        destination: form.destination,
        origin:      form.origin,
        days:        form.days,
        budget:      form.budget,
        travelers:   form.travelers,
      });

      if (!isPrem) incrementFreeTrips();

      toast.success("Itinerary generated and saved! 🎉");
      setShowSave(false);
      navigate(`/trip/${trip.id}`);
    } catch (err) {
      toast.error("Failed to generate itinerary. Please try again.");
    } finally { setSaving(false); }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); checkAndSend(); }
  };

  const resetChat = () => {
    setMessages([{ role: "assistant", content: t("chat.greeting"), timestamp: new Date(), isNew: false }]);
    setInput("");
    inputRef.current?.focus();
  };

  const isPrem   = useAuthStore.getState().isPremium;
  const tripsLeft = freeTripsLeft();

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-brand-bg">

      {/* Header */}
      <div className="flex items-center justify-between px-5 md:px-8 py-3.5 border-b border-brand-border bg-brand-bg/95 backdrop-blur-md flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-accent to-green-600 flex items-center justify-center text-brand-bg font-bold text-sm flex-shrink-0">
            TK
          </div>
          <div>
            <div className="text-sm font-semibold">TripKar AI</div>
            <div className="text-xs text-brand-muted flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse2" />
              Online · Powered by Claude
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Free trips remaining pill */}
          {!isPrem && (
            <button onClick={openPaywall}
              className={`hidden sm:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-colors ${
                tripsLeft <= 2
                  ? "border-brand-warn/40 text-brand-warn bg-brand-warn/8"
                  : "border-brand-border text-brand-muted"
              }`}>
              {tripsLeft}/{FREE_LIMIT} free trips
            </button>
          )}

          {/* Save / generate full plan */}
          <button onClick={() => setShowSave(true)}
            className="btn-secondary text-xs px-3 py-2 flex items-center gap-1.5">
            <Save size={13} /> Save as Trip
          </button>

          <button onClick={resetChat} className="btn-ghost text-xs flex items-center gap-1.5">
            <RotateCcw size={13} /> {t("chat.reset")}
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 md:px-8 py-6 flex flex-col gap-4">
        {messages.map((msg, i) => (
          <MessageBubble key={i} msg={msg} isNew={msg.isNew && i === messages.length - 1} />
        ))}
        {loading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Suggestion chips — only on first message */}
      <AnimatePresence>
        {messages.length === 1 && (
          <motion.div className="px-5 md:px-8 pb-3 flex gap-2 flex-wrap flex-shrink-0"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {Array.isArray(suggestions) && suggestions.map((s) => (
              <button key={s} onClick={() => checkAndSend(s)}
                className="text-xs px-3 py-1.5 rounded-full border border-brand-border text-brand-muted
                           hover:border-brand-accent/40 hover:text-white transition-all duration-200">
                {s}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input bar */}
      <div className="px-5 md:px-8 pb-6 pt-3 flex-shrink-0 border-t border-brand-border bg-brand-bg chat-input-bar">
        <div className="max-w-3xl mx-auto flex gap-3 items-end">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t("chat.placeholder")}
              rows={1}
              disabled={loading}
              className="input resize-none w-full leading-relaxed py-3 pr-4 disabled:opacity-50 max-h-36"
              style={{ scrollbarWidth: "none" }}
            />
          </div>
          <button onClick={() => checkAndSend()}
            disabled={loading || !input.trim()}
            className="btn-primary px-4 py-3 flex-shrink-0 disabled:opacity-40">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
        <p className="text-center text-xs text-brand-muted/40 mt-2 hidden md:block">
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>

      {/* Save trip dialog */}
      <AnimatePresence>
        {showSave && (
          <SaveTripDialog
            onSave={handleGenerateFull}
            onClose={() => setShowSave(false)}
            loading={saving}
          />
        )}
      </AnimatePresence>
    </div>
  );
}