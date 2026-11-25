import React, { createContext, useContext, useEffect, useState } from "react";
import { signOutAction } from "@/actions/auth";
import { getAdminSessionUser } from "@/lib/session";
import type { AdminUser } from "@/lib/types";

interface AuthContextType {
  adminUser: AdminUser | null;
  setAdminUser: (user: AdminUser | null) => void;
  signOut: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => getAdminSessionUser());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const user = getAdminSessionUser();
    setAdminUser(user);
    setIsLoading(false);
  }, []);

  const handleSignOut = async () => {
    await signOutAction();
    setAdminUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        adminUser,
        setAdminUser,
        signOut: handleSignOut,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
