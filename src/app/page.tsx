"use client";

import React, { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { PerfumeExperience } from "@/components/experience/PerfumeExperience";
import { CollectionShopSection } from "@/components/shop/CollectionShopSection";
import { GiftExperience } from "@/components/gifting/GiftExperience";
import { AboutOreaSection } from "@/components/about/AboutOreaSection";
import { Footer } from "@/components/footer/Footer";
import { SiteCartDrawer } from "@/components/ui/SiteCartDrawer";
import { ParfumId } from "@/data/products/parfumCollection";

const FragranceQuizModal = dynamic(
  () =>
    import("@/components/quiz/FragranceQuizModal").then(
      (m) => m.FragranceQuizModal
    ),
  { ssr: false }
);

export default function HomePage() {
  const [selectedFragrance, setSelectedFragrance] =
    useState<ParfumId>("signature");
  const [openRequest, setOpenRequest] = useState<{
    id: ParfumId;
    tick: number;
  } | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);

  const handleDiscoverInCollection = useCallback((id: ParfumId) => {
    setSelectedFragrance(id);
    const targetEl = document.getElementById("collection-shop");
    const lenis = (
      window as unknown as {
        __solisLenis?: { scrollTo: (target: HTMLElement | number, opts?: object) => void };
      }
    ).__solisLenis;

    if (targetEl) {
      if (lenis) {
        lenis.scrollTo(targetEl, { duration: 1.25 });
      } else {
        targetEl.scrollIntoView({ behavior: "smooth" });
      }
    }
    setTimeout(() => {
      setOpenRequest((prev) => ({ id, tick: (prev?.tick ?? 0) + 1 }));
    }, 650);
  }, []);

  const handleExploreQuizResult = useCallback((id: ParfumId) => {
    setSelectedFragrance(id);
    const w = window as unknown as {
      __oreaSelectAndExplore?: (f: ParfumId) => void;
    };
    w.__oreaSelectAndExplore?.(id);
  }, []);

  return (
    <main className="relative w-full overflow-x-hidden bg-[#F8F6F0]">
      <PerfumeExperience
        onActiveFragranceChange={setSelectedFragrance}
        onDiscoverInCollection={handleDiscoverInCollection}
        onOpenQuiz={() => setQuizOpen(true)}
      />
      <CollectionShopSection
        selectedFromCampaign={selectedFragrance}
        externalOpenRequest={openRequest}
      />
      <GiftExperience />
      <AboutOreaSection onExploreFragrance={handleDiscoverInCollection} />
      <Footer />
      <SiteCartDrawer />
      {quizOpen && (
        <FragranceQuizModal
          isOpen={quizOpen}
          onClose={() => setQuizOpen(false)}
          onExploreInUniverse={handleExploreQuizResult}
          onViewProduct={handleDiscoverInCollection}
        />
      )}
    </main>
  );
}
