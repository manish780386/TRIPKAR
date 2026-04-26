import { create } from "zustand";
import { persist, devtools } from "zustand/middleware";

function getTokenExpiry(token) {
  try { const p = JSON.parse(atob(token.split(".")[1])); return p.exp ? p.exp * 1000 : null; }
  catch { return null; }
}

const INITIAL = { user: null, accessToken: null, refreshToken: null, isAuthenticated: false, isPremium: false, sessionExpiry: null, isHydrated: false };

const useAuthStore = create(
  devtools(
    persist(
      (set, get) => ({
        ...INITIAL,
        login: (user, accessToken, refreshToken) => set({
          user, accessToken, refreshToken, isAuthenticated: true,
          isPremium: user?.plan === "pro" || user?.plan === "team",
          sessionExpiry: getTokenExpiry(accessToken),
        }, false, "auth/login"),
        setTokens: (accessToken, refreshToken) => set({
          accessToken, refreshToken, sessionExpiry: getTokenExpiry(accessToken),
        }, false, "auth/setTokens"),
        updateUser: (updates) => set({ user: { ...get().user, ...updates }, isPremium: updates.plan === "pro" || updates.plan === "team" }, false, "auth/updateUser"),
        setPremium: (isPremium) => set({ isPremium }, false, "auth/setPremium"),
        setHydrated: () => set({ isHydrated: true }, false, "auth/setHydrated"),
        logout: () => set({ ...INITIAL, isHydrated: true }, false, "auth/logout"),
        firstName: () => get().user?.name?.split(" ")[0] ?? "Traveller",
      }),
      {
        name: "tripkar-auth",
        partialize: (s) => ({ user: s.user, accessToken: s.accessToken, refreshToken: s.refreshToken, isAuthenticated: s.isAuthenticated, isPremium: s.isPremium, sessionExpiry: s.sessionExpiry }),
        onRehydrateStorage: () => (state) => state?.setHydrated(),
        version: 1,
      }
    ),
    { name: "TripKar — AuthStore" }
  )
);

export default useAuthStore;