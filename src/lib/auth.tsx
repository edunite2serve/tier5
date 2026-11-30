import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { authenticate, requestPasswordReset } from "./store.functions";
import type { Role } from "./types";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  country: string;
  organization?: string | undefined;
  emailVerified?: boolean | undefined;
  avatarColor?: string | undefined;
}

interface AuthContextValue {
  user: SessionUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
  resetPassword: (email: string) => Promise<void>;
  updateUserSession: (u: SessionUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const STORAGE_KEY = "farmstew.session";
const ACTIVITY_KEY = "farmstew.lastActivity";

// Session timeout configuration (30 minutes of inactivity)
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;
const WARNING_AT_MS = 5 * 60 * 1000; // warn 5 min before lockout

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const auth = useServerFn(authenticate);
  const reset = useServerFn(requestPasswordReset);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw) as SessionUser);
    } catch {
      /* ignore */
    }
    setLoading(false);
  }, []);

  // --- Session inactivity tracking ---
  useEffect(() => {
    if (!user) return;

    const markActivity = () => {
      try {
        localStorage.setItem(ACTIVITY_KEY, String(Date.now()));
      } catch {
        /* ignore */
      }
    };

    markActivity();

    const events = ["mousedown", "keydown", "scroll", "touchstart", "click"];
    events.forEach((e) => window.addEventListener(e, markActivity, { passive: true }));

    const interval = window.setInterval(() => {
      try {
        const last = Number(localStorage.getItem(ACTIVITY_KEY) ?? Date.now());
        const idle = Date.now() - last;
        if (idle >= SESSION_TIMEOUT_MS) {
          // Auto sign-out
          setUser(null);
          localStorage.removeItem(STORAGE_KEY);
          localStorage.removeItem(ACTIVITY_KEY);
          window.location.assign("/login?reason=timeout");
        } else if (idle >= SESSION_TIMEOUT_MS - WARNING_AT_MS) {
          // Show warning toast (imported lazily to avoid SSR issues)
          const remaining = Math.ceil((SESSION_TIMEOUT_MS - idle) / 60000);
          import("sonner").then(({ toast }) => {
            toast.warning(
              `Session expires in ${remaining} min — stay active to remain signed in.`,
              {
                id: "session-timeout",
                duration: 10000,
              },
            );
          });
        }
      } catch {
        /* ignore */
      }
    }, 30 * 1000);

    return () => {
      events.forEach((e) => window.removeEventListener(e, markActivity));
      window.clearInterval(interval);
    };
  }, [user]);

  const signIn = async (email: string, password: string) => {
    if (!password) throw new Error("Please enter your password.");
    const u = await auth({ data: { email, password } });
    setUser(u);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    try {
      localStorage.setItem(ACTIVITY_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
  };

  const signOut = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ACTIVITY_KEY);
  };

  const resetPassword = async (email: string) => {
    await reset({ data: { email } });
  };

  const updateUserSession = (updated: SessionUser) => {
    setUser(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, signIn, signOut, resetPassword, updateUserSession }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
