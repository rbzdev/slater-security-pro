"use client";

import { createContext, useContext, ReactNode, useState, useEffect } from "react";
import { User } from "@/lib/types/user";

interface UserContextType {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children, initialUser = null }: { children: ReactNode, initialUser?: User | null }) {
  // Initialize with null or fetch from session
  const [user, setUser] = useState<User | null>(initialUser);
  const [isLoading, setIsLoading] = useState(!initialUser);

  // // dEBUG
  // console.log("Utilisateur connecté : ", user);

  useEffect(() => {
    // In a real app, we would fetch the current user here
    // For now we just set loading to false to allow the app to render
    if (!initialUser) {
        setIsLoading(false);
    }
  }, [initialUser]);

  return (
    <UserContext.Provider value={{ user, isLoading, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};
