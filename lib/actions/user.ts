"use server";
import { createSession, deleteSession, getSession } from "@/lib/session";
import { User, UserSession } from "../types/user";



// Server action to create a user session
export async function createClientSession({ userId, token, role }: UserSession) {
  await createSession({ userId, token, role })
}

// Server action to get a user session
export async function getClientSession() {
  const session = await getSession();
  return session;
}

// Server action to clear a user session
export async function clearClientSession() {
  // Implement session clearing logic here
  await deleteSession();
  return { success: true, message: "Session cleared" };
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession();

  if (!session || !session.token || !session.userId) {
    return null;
  }

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  try {
    const response = await fetch(`${API_URL}/accounts/users/me/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${session.token}`,
        'Content-Type': 'application/json',
      },
      next: { tags: ['user'] } // Optional: for revalidation
    });

    if (!response.ok) {
      if (response.status === 401) {
        await deleteSession();
      }
      console.error("Failed to fetch user", response.status, response.statusText);
      return null;
    }

    const userData = await response.json();
    return userData as User;

  } catch (error) {
    console.error("Error fetching user:", error);
    return null;
  }
}