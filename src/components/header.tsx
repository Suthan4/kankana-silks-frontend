"use client";
import { useCallback, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
const VideoConsultationModal = dynamic(() => import("./video-consultationModal"));
const UnifiedSearchModal = dynamic(() => import("./unifiedSearchModal"));
import { useHeaderData } from "@/features/header/hooks/useHeaderData";
import { useHeaderLocation } from "@/features/header/hooks/useHeaderLocation";
import { useHeaderScroll } from "@/features/header/hooks/useHeaderScroll";
import { useHeaderMegaMenuModel } from "@/features/header/hooks/useHeaderMegaMenuModel";
import { useHeaderNavigation } from "@/features/header/hooks/useHeaderNavigation";
import { MobileHeaderBar } from "@/features/header/components/MobileHeaderBar";
import { MobileLocationSheet } from "@/features/header/components/MobileLocationSheet";
import { MobileBottomNavigation } from "@/features/header/components/MobileBottomNavigation";
import { MobileMenuDrawer } from "@/features/header/components/MobileMenuDrawer";
import { DesktopHeader } from "@/features/header/components/DesktopHeader";

function Header() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("");
  const [activeSubNav, setActiveSubNav] = useState("");
  const [isHeaderHovered, setIsHeaderHovered] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [hasOpenedSearchModal, setHasOpenedSearchModal] = useState(false);
  const [hasOpenedVideoModal, setHasOpenedVideoModal] = useState(false);

  const openSearch = useCallback(() => {
    setHasOpenedSearchModal(true);
    setIsSearchOpen(true);
  }, []);

  const openWhatsApp = useCallback(() => {
    window.open(
      "https://api.whatsapp.com/send?phone=916364945568&text=Hello%20Kankana%20Silks,%20I%E2%80%99m%20interested%20in%20exploring%20your%20saree%20collection.",
      "_blank",
      "noopener,noreferrer",
    );
  }, []);

  const setHeaderConsultationOpen = useCallback((open: boolean) => {
    if (open) setHasOpenedVideoModal(true);
    setIsModalOpen(open);
  }, []);
  const mobileLocationRef = useRef<HTMLDivElement | null>(null);

  const {
    user,
    openModal,
    cartItemsCount,
    wishlistCount,
    categories,
    isCategoriesLoading: loading,
    addresses,
    defaultAddress,
    handleLogout: handleSessionLogout,
  } = useHeaderData();
  const locationState = useHeaderLocation({
    user,
    defaultAddress,
    locationModalOpen,
    onClose: () => setLocationModalOpen(false),
  });
  const {
    pathname,
    hasHeroBehindHeader,
    isScrolled,
    showNav,
    showMobileHeader,
    navBottom,
    navRef,
    handleHeaderEnter,
    handleHeaderLeave,
    handleCategoryHover,
  } = useHeaderScroll({
    setHoveredCategory,
    setUserMenuOpen,
    setLocationModalOpen,
    setIsHeaderHovered,
  });

  const isMyAccountPage = pathname?.startsWith("/my-account");
  const isProductDetailPage = Boolean(
    pathname?.match(/^\/products\/[^/]+$/) ||
    (pathname?.match(/^\/[^/]+\/[^/]+$/) &&
      !pathname?.startsWith("/shop/") &&
      !pathname?.startsWith("/my-account")),
  );
  const isCategoryPage = Boolean(
    pathname?.match(/^\/shop\/[^/]+$/) || pathname?.match(/^\/[^/]+\/[^/]+$/),
  );

  const { getCategoryUrl, icons } = useHeaderNavigation({
    user,
    cartItemsCount,
    wishlistCount,
    isModalOpen,
    setIsModalOpen: setHeaderConsultationOpen,
  });
  const handleLogout = async () => {
    await handleSessionLogout();
    locationState.setLocation(null);
  };
  const megaMenu = useHeaderMegaMenuModel(categories, hoveredCategory);
  const isHeaderWhite =
    !hasHeroBehindHeader ||
    isScrolled ||
    isHeaderHovered ||
    Boolean(hoveredCategory) ||
    locationModalOpen ||
    userMenuOpen;

  return (
    <>
      <DesktopHeader
        isHeaderWhite={isHeaderWhite}
        onMouseEnter={handleHeaderEnter}
        onMouseLeave={handleHeaderLeave}
        location={locationState.location}
        setLocation={locationState.setLocation}
        addresses={addresses}
        user={user}
        locationModalOpen={locationModalOpen}
        setLocationModalOpen={setLocationModalOpen}
        pincode={locationState.pincode}
        setPincode={locationState.setPincode}
        isCheckingPincode={locationState.isCheckingPincode}
        isGettingLocation={locationState.isGettingLocation}
        onSubmitPincode={locationState.handlePincodeSubmit}
        onUseCurrentLocation={locationState.handleUseCurrentLocation}
        onLogin={() => openModal("login")}
        icons={icons}
        userMenuOpen={userMenuOpen}
        setUserMenuOpen={setUserMenuOpen}
        onSearch={openSearch}
        onLogout={handleLogout}
        navRef={navRef}
        showNav={showNav}
        categories={categories}
        loading={loading}
        hoveredCategory={hoveredCategory}
        setHoveredCategory={setHoveredCategory}
        activeCategory={megaMenu.activeCategory}
        activeCategoryImages={megaMenu.activeCategoryImages}
        hasCategoryImages={megaMenu.hasCategoryImages}
        useVerticalCategoryList={megaMenu.useVerticalCategoryList}
        shouldUseGrid={megaMenu.shouldUseGrid}
        balancedTextColumns={megaMenu.balancedTextColumns}
        navBottom={navBottom}
        onHoverCategory={handleCategoryHover}
        getCategoryUrl={getCategoryUrl}
      />

      <MobileHeaderBar
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        isProductDetailPage={isProductDetailPage}
        isCategoryPage={isCategoryPage}
        location={locationState.location}
        onOpenLocation={() => setLocationModalOpen(true)}
        onOpenSearch={openSearch}
        onOpenWhatsApp={openWhatsApp}
        isVisible={showMobileHeader || mobileMenuOpen || locationModalOpen}
      />
      <MobileLocationSheet
        open={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        user={user}
        addresses={addresses}
        location={locationState.location}
        setLocation={locationState.setLocation}
        pincode={locationState.pincode}
        setPincode={locationState.setPincode}
        isCheckingPincode={locationState.isCheckingPincode}
        isGettingLocation={locationState.isGettingLocation}
        onSubmitPincode={locationState.handlePincodeSubmit}
        onUseCurrentLocation={locationState.handleUseCurrentLocation}
        onLogin={() => openModal("login")}
        mobileLocationRef={mobileLocationRef}
      />
      <MobileMenuDrawer
        open={mobileMenuOpen}
        categories={categories}
        loading={loading}
        user={user}
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        activeSubNav={activeSubNav}
        setActiveSubNav={setActiveSubNav}
        getCategoryUrl={getCategoryUrl}
        onClose={() => setMobileMenuOpen(false)}
        onLogin={() => openModal("login")}
        onLogout={() => {
          setMobileMenuOpen(false);
          handleLogout();
        }}
      />
      <MobileBottomNavigation
        items={icons}
        user={user}
        pathname={pathname}
        isMyAccountPage={Boolean(isMyAccountPage)}
        isProductDetailPage={isProductDetailPage}
        isCategoryPage={isCategoryPage}
        onAccountClick={() => {
          if (!user) openModal("login");
          else {
            window.dispatchEvent(new Event("app:navigation-start"));
            router.push("/my-account");
          }
        }}
        openLogin={() => openModal("login")}
      />

      {hasOpenedSearchModal && (
        <UnifiedSearchModal
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
        />
      )}
      {hasOpenedVideoModal && (
        <VideoConsultationModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
}

export default Header;
