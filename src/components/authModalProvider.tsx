"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { authService } from "@/lib/api/api.base.service";
import { useAuthModal } from "@/store/useAuthModalStore";

const AuthModal = dynamic(() => import("./authModal"), { ssr: false });

export default function AuthModalProvider() {
  const isOpen = useAuthModal((state) => state.isOpen);
  const setAuth = useAuthModal((state) => state.setAuth);
  const setAuthInitialized = useAuthModal((state) => state.setAuthInitialized);
  const [hasOpened, setHasOpened] = useState(false);

  useEffect(() => {
    let active = true;

    // Remove any previous localStorage snapshot that may contain legacy JWTs.
    localStorage.removeItem("auth-modal-storage");

    authService
      .getCustomerProfile()
      .then((response) => {
        if (!active) return;
        const profile = response.data?.data?.user ?? response.data?.data;
        if (profile?.id && profile?.email && profile?.role === "USER") setAuth(profile);
        else setAuthInitialized(true);
        else setAuthInitialized(true);
      })
      .catch(() => {
        if (active) setAuthInitialized(true);
      });

    return () => {
      active = false;
    };
  }, [setAuth, setAuthInitialized]);

  useEffect(() => {
    if (isOpen && !hasOpened) setHasOpened(true);
  }, [isOpen, hasOpened]);

  return hasOpened ? <AuthModal /> : null;
}
