import { create } from "zustand";
import { useCartStore } from "@/store/useCartStore";

export type UserRole = "SUPERADMIN" | "ADMIN" | "USER";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
}

interface AuthModalState {
  isOpen: boolean;
  showPasswordModal: boolean;
  mode: "login" | "register" | "forgot";
  user: User | null;
  isAuthInitialized: boolean;
  openModal: (mode?: "login" | "register" | "forgot") => void;
  closeModal: () => void;
  setMode: (mode: "login" | "register" | "forgot") => void;
  setAuth: (user: User) => void;
  setUser: (user: User | null) => void;
  setAuthInitialized: (value: boolean) => void;
  logout: () => void;
  handlePostLoginRedirect: () => void;
  setShowPasswordModal: (value: boolean) => void;
  togglePasswordModal: () => void;
}

export const authModalStore = create<AuthModalState>((set, get) => ({
  isOpen: false,
  showPasswordModal: false,
  mode: "login",
  user: null,
  isAuthInitialized: false,

  openModal: (mode = "login") => set({ isOpen: true, mode }),
  closeModal: () => set({ isOpen: false }),
  setShowPasswordModal: (value) => set({ showPasswordModal: value }),
  togglePasswordModal: () =>
    set((state) => ({ showPasswordModal: !state.showPasswordModal })),
  setMode: (mode) => set({ mode }),

  // Access and refresh tokens are deliberately never stored in browser state.
  // The API sets HttpOnly cookies; JavaScript cannot read them.
  setAuth: (user) => {
    set({ user, isAuthInitialized: true });
    get().handlePostLoginRedirect();
  },

  setUser: (user) => set({ user }),
  setAuthInitialized: (value) => set({ isAuthInitialized: value }),

  handlePostLoginRedirect: () => {
    if (typeof window === "undefined") return;

    const redirectAfterLogin = sessionStorage.getItem("redirectAfterLogin");
    if (redirectAfterLogin) {
      sessionStorage.removeItem("redirectAfterLogin");
      set({ isOpen: false });
      window.location.href = redirectAfterLogin;
      return;
    }

    const pendingAction = sessionStorage.getItem("pendingAction");
    const checkoutAfterLogin = sessionStorage.getItem("checkoutAfterLogin");

    if (pendingAction === "buyNow") {
      sessionStorage.removeItem("pendingAction");
      const buyNowData = sessionStorage.getItem("buyNowData");
      if (buyNowData) {
        try {
          const data = JSON.parse(buyNowData);
          const buyNowItem = {
            productId: data.productId,
            variantId: data.variantId,
            quantity: data.quantity || 1,
            productName: data.productName,
            slug: data.slug,
            price: Number(data.price),
            basePrice: Number(data.basePrice || data.price),
            image: data.image,
            stock: data.stock,
            variant: data.variant,
          };
          sessionStorage.setItem("buyNowItem", JSON.stringify(buyNowItem));
          set({ isOpen: false });
          window.location.href = "/checkout?mode=buyNow";
        } catch (error) {
          console.error("Error parsing buyNowData:", error);
          sessionStorage.removeItem("buyNowData");
        }
      }
    } else if (checkoutAfterLogin === "true") {
      sessionStorage.removeItem("checkoutAfterLogin");
      set({ isOpen: false });
      window.location.href = "/checkout";
    }
  },

  logout: () => {
    set({ user: null, isOpen: false, isAuthInitialized: true });
    useCartStore.setState({ items: [], appliedCoupon: null });

    if (typeof window !== "undefined") {
      localStorage.removeItem("cart-storage");
      // Remove the legacy Zustand auth snapshot, which may contain old JWTs.
      localStorage.removeItem("auth-modal-storage");
      sessionStorage.removeItem("pendingAction");
      sessionStorage.removeItem("buyNowData");
      sessionStorage.removeItem("buyNowItem");
      sessionStorage.removeItem("checkoutAfterLogin");
      sessionStorage.removeItem("redirectAfterLogin");
    }
  },
}));

export const useAuthModal = authModalStore;
