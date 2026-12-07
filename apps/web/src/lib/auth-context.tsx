"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "./types";
import { api } from "./api-client";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isLoading: true,
  login: () => {},
  logout: () => {},
  refreshUser: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const savedToken = typeof window !== "undefined" ? localStorage.getItem("agroai_token") : null;
    const savedUser = typeof window !== "undefined" ? localStorage.getItem("agroai_user") : null;

    if (savedToken && savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        setToken(savedToken);
      } catch (_) {}
    } else if (savedToken) {
      setToken(savedToken);
    }

    if (savedToken) {
      api.get<User>("/auth/me")
        .then((userData) => {
          if (userData && (userData.id || userData.email)) {
            setUser(userData);
            localStorage.setItem("agroai_user", JSON.stringify(userData));
          }
        })
        .catch((err) => {
          console.warn("[AgroAI Auth] /auth/me check failed, keeping cached session:", err?.message);
          // Only clear if server explicitly returned 401 Unauthorized
          const msg = String(err?.message || "").toLowerCase();
          if (msg.includes("401") || msg.includes("unauthorized") || msg.includes("jwt expired")) {
            localStorage.removeItem("agroai_token");
            localStorage.removeItem("agroai_user");
            setToken(null);
            setUser(null);
          }
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = (newToken: string, newUser: User) => {
    localStorage.setItem("agroai_token", newToken);
    localStorage.setItem("agroai_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem("agroai_token");
    localStorage.removeItem("agroai_user");
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const updated = await api.get<User>("/auth/me");
      setUser(updated);
    } catch (_) {}
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
