import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface User {
  name: string;
  email: string;
  phone: string;
  points: number;
  memberSince: string;
}

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  updateUser: (updates: Partial<User>) => void;
  logout: () => void;
}

const DEFAULT_USER: User = {
  name: "أحمد محمد",
  email: "ahmed@example.com",
  phone: "+966 50 123 4567",
  points: 450,
  memberSince: "2024-01-15",
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("@user")
      .then((v) => {
        if (v) {
          setUser(JSON.parse(v));
          setIsLoggedIn(true);
        } else {
          setUser(DEFAULT_USER);
          setIsLoggedIn(true);
          AsyncStorage.setItem("@user", JSON.stringify(DEFAULT_USER)).catch(() => {});
        }
      })
      .catch(() => {
        setUser(DEFAULT_USER);
        setIsLoggedIn(true);
      });
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      AsyncStorage.setItem("@user", JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.multiRemove(["@user", "@cart"]).catch(() => {});
    setUser(null);
    setIsLoggedIn(false);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoggedIn, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
