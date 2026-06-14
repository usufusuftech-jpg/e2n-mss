import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { login as apiLogin, getMe, clearToken } from "./api";
import type { ApiUser } from "../types";

interface AuthContextValue {
  user: ApiUser | null;
  token: string | null;
  loading: boolean;
  login: (username: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("chat_token"));
  const [loading, setLoading] = useState(true);

  // On mount, check if existing token is valid
  useEffect(() => {
    const stored = localStorage.getItem("chat_token");
    if (!stored) {
      setLoading(false);
      return;
    }
    getMe()
      .then((data) => {
        setUser(data.user);
        setToken(stored);
      })
      .catch(() => {
        clearToken();
        setToken(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (username: string) => {
    const data = await apiLogin(username.trim());
    setUser(data.user);
    setToken(data.token);
  };

  const logout = () => {
    clearToken();
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
