"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthorization } from "./useAuthorization";
import { useUser } from "@/components/UserProvider";

interface ProtectedPageProps {
  children: ReactNode;
  requiredPath?: string;
}

export function ProtectedPage({ children, requiredPath }: ProtectedPageProps) {
  const { user } = useUser();
  const { canAccessPage } = useAuthorization();
  const router = useRouter();

  useEffect(() => {
    // Assuming user === null means not logged in
    // Note: useUser might have an isLoading state, if so it should be handled.
    // Here we check if user is null.
    
    if (user === null) {
        // If we strictly know user is null (logged out), redirect.
        // If there's a loading state we might redirect prematurely.
        // Checking if user is undefined vs null is common strictly typed pattern.
        // But for now assuming null.
        router.push("/login");
        return;
    }

    if (user && requiredPath) {
      if (!canAccessPage(requiredPath)) {
        router.push("/dashboard"); 
      }
    }
  }, [user, requiredPath, canAccessPage, router]);

  if (!user) return null; // Or a loading spinner

  if (requiredPath && !canAccessPage(requiredPath)) {
    return null;
  }

  return <>{children}</>;
}
