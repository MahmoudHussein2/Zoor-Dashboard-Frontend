// src/context/AuthContext.tsx
import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { getUsers }
  from "../services/api/usersApi";

interface AuthUser {
  token: string;
  role: "super_admin" | "admin";
  name: string;
  email: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isSuperAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Rehydrate from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem("zoor_auth");
      if (raw) {
        const parsed = JSON.parse(raw) as AuthUser;
        if (parsed.token && parsed.email) setUser(parsed);
      }
    } catch {
      localStorage.removeItem("zoor_auth");
    } finally {
      setIsLoading(false);
    }
  }, []);

  async function login(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    // Simulate tiny async delay for UX
    await new Promise((r) => setTimeout(r, 700));

   try {

  const response =
    await getUsers();

  const found =
    response.users.find(
      (u: any) =>
        u.email.toLowerCase()
        === email.toLowerCase()
    );

  if (!found) {

    return {
      success: false,
      error:
        "Invalid email",
    };
  }

  if (
    password !== "Hasony@superAdmin123456"
  ) {

    return {
      success: false,
      error:
        "Wrong password",
    };
  }

  const authUser: AuthUser = {

    token:
      btoa(
        `${found.email}:${Date.now()}`
      ),

    role:
      found.role ===
      "Super Admin"
        ? "super_admin"
        : "admin",

    name:
      found.full_name,

    email:
      found.email,
  };

  localStorage.setItem(
    "zoor_auth",
    JSON.stringify(
      authUser
    )
  );

  setUser(authUser);

  return {
    success: true,
  };

} catch (error) {

  return {
    success: false,
    error:
      "Server error",
  };
}
  }
  function logout() {
    localStorage.removeItem("zoor_auth");
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        isSuperAdmin: user?.role === "super_admin",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
