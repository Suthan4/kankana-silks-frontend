import Footer from "@/components/footer";
import MainContent from "@/components/mainContent";
import PrimaryCityLinks from "@/components/seo/PrimaryCityLinks";
import { ReactNode } from "react";

export default function WithHeader({ children }: { children: ReactNode }) {
  return (
    <>
      <MainContent>{children}</MainContent>
      <PrimaryCityLinks />
      <Footer />
    </>
  );
}
