import { create } from "zustand";
import { persist } from "zustand/middleware";

const FREE_LIMIT = 5;

const useTripStore = create(
  persist(
    (set, get) => ({
      freeTripsUsed: 0,
      showPaywall:   false,
      FREE_LIMIT,

      incrementFreeTrips: () => {
        const next = get().freeTripsUsed + 1;
        set({ freeTripsUsed: next });
        if (next >= FREE_LIMIT) set({ showPaywall: true });
      },

      canGenerateFree: () => {
        const store  = useAuthStore?.getState?.();
        if (store?.isPremium) return true;
        return get().freeTripsUsed < FREE_LIMIT;
      },

      freeTripsLeft: () => Math.max(0, FREE_LIMIT - get().freeTripsUsed),

      unlockPremium: () => set({ freeTripsUsed: 0, showPaywall: false }),
      openPaywall:   () => set({ showPaywall: true }),
      closePaywall:  () => set({ showPaywall: false }),
    }),
    { name: "tripkar-trips", partialize: (s) => ({ freeTripsUsed: s.freeTripsUsed }) }
  )
);

// lazy import to avoid circular dependency
let useAuthStore;
setTimeout(() => { import("./authStore").then((m) => { useAuthStore = m.default; }); }, 0);

export default useTripStore;