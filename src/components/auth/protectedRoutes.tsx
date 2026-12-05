"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthModal } from "@/store/useAuthModalStore";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "SUPERADMIN" | "ADMIN" | "USER";
  redirectTo?: string;
}

const roleHierarchy = { SUPERADMIN: 3, ADMIN: 2, USER: 1 } as const;

export const ProtectedRoute = ({
  children,
  requiredRole,
  redirectTo = "/",
}: ProtectedRouteProps) => {
  const router = useRouter();
  const user = useAuthModal((state) => state.user);
  const isAuthInitialized = useAuthModal((state) => state.isAuthInitialized);
  const openModal = useAuthModal((state) => state.openModal);

  useEffect(() => {
    if (!isAuthInitialized) return;

    if (!user) {
      sessionStorage.setItem("redirectAfterLogin", window.location.pathname);
      openModal("login");
      router.push(redirectTo);
      return;
    }

    if (requiredRole && roleHierarchy[user.role] < roleHierarchy[requiredRole]) {
      router.push(redirectTo);
    }
  }, [user, isAuthInitialized, requiredRole, router, openModal, redirectTo]);

  if (!isAuthInitialized || !user) return null;
  if (requiredRole && roleHierarchy[user.role] < roleHierarchy[requiredRole]) {
    return null;
  }

  return <>{children}</>;
};
