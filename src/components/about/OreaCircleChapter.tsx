"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  COLLECTION_GALLERY_ORDER,
  ParfumId,
  getParfumById,
} from "@/data/products/parfumCollection";
import { getFragranceAssets } from "@/lib/assets/assetManifest";
import { WebGLErrorBoundary } from "@/components/media/WebGLErrorBoundary";
import { CustomerReview } from "@/lib/reviews/reviewTypes";
import { WriteReviewModal } from "./WriteReviewModal";

interface OreaCircleChapterProps {
  initialReviews?: CustomerReview[];
  reducedMotion: boolean;
  onExploreFragrance?: (id: ParfumId) => void;
}

const REVIEWS_ENDPOINT = process.env.NEXT_PUBLIC_REVIEWS_ENDPOINT ?? "";

const FRAGRANCE_LIGHTING: Record<
  ParfumId,
  { glow: string; rim: string; bgAccent: string }
> = {
  signature: { glow: "#D4A359", rim: "#F5DEB3", bgAccent: "rgba(199,165,107,0.16)" },
  "rose-de-soie": { glow: "#D98A9C", rim: "#F7D4DC", bgAccent: "rgba(217,138,156,0.16)" },
  "oud-nocturne": { glow: "#B87A3D", rim: "#E0AE6E", bgAccent: "rgba(184,122,61,0.18)" },
  "neroli-verde": { glow: "#8BA872", rim: "#D4E4BE", bgAccent: "rgba(139,168,114,0.16)" },
  "iris-lunaire": { glow: "#A794C9", rim: "#DED2F2", bgAccent: "rgba(167,148,201,0.16)" },
  "sel-azur": { glow: "#6AAEC2", rim: "#C5E8F2", bgAccent: "rgba(106,174,194,0.16)" },
  "vanille-ambree": { glow: "#CF9654", rim: "#F4D6AE", bgAccent: "rgba(207,150,84,0.16)" },
};

function CircleBottlePreview({
  fragranceId,
  reducedMotion,
}: {
  fragranceId: ParfumId;
  reducedMotion: boolean;
}) {
  const assets = getFragranceAssets(fragranceId);
  const { scene } = useGLTF(assets.glbModel);
  const groupRef = useRef<THREE.Group>(null);

  const normalized = useMemo(() => {
    const def = getParfumById(fragranceId);
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const scale = 2.25 / Math.max(size.y, 0.001);
    clone.scale.setScalar(scale);
    clone.position.set(
      -center.x * scale,
      -center.y * scale + 0.14,
      -center.z * scale
    );

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const n = mesh.name.toLowerCase();
        const mat = mesh.material as THREE.MeshPhysicalMaterial | undefined;
        const mName = (mat?.name ?? "").toLowerCase();

        if (n.includes("liquid") || mName.includes("liquid")) {
          mesh.material = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(def.palette.liquidColor),
            emissive: new THREE.Color(def.palette.liquidEmissive),
            emissiveIntensity: 0.34,
            roughness: 0.12,
            metalness: 0.08,
            clearcoat: 1.0,
          });
        } else if (
          n.includes("cap") ||
          n.includes("collar") ||
          n.includes("nozzle") ||
          mName.includes("gold") ||
          mName.includes("cap")
        ) {
          mesh.material = new THREE.MeshStandardMaterial({
            color: new THREE.Color(def.palette.capColor),
            metalness: Math.min(def.palette.capMetalness, 0.72),
            roughness: Math.max(def.palette.capRoughness, 0.24),
          });
        } else if (mat && "transmission" in mat && mat.transmission > 0.2) {
          const clonedMat = mat.clone();
          clonedMat.transmission = 0;
          clonedMat.transparent = true;
          clonedMat.opacity = 0.28;
          clonedMat.roughness = 0.08;
          clonedMat.clearcoat = 1.0;
          clonedMat.depthWrite = false;
          mesh.material = clonedMat;
        }
      }
    });

    return clone;
  }, [scene, fragranceId]);

  useFrame((state) => {
    if (!groupRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y = Math.sin(t * 0.45) * 0.35 + t * 0.14;
    groupRef.current.position.y = Math.sin(t * 0.8) * 0.06;
  });

  return (
    <group ref={groupRef}>
      <primitive object={normalized} />
    </group>
  );
}

/**
 * Chapter 04 — The ORÉA Circle
 * Deep burgundy spatial review studio with curved elliptical 3D orbit math,
 * live matching 3D perfume bottle + fragrance-specific studio lighting,
 * drag/swipe/keyboard controls, and authentic zero-fabrication review state.
 */
export function OreaCircleChapter({
  initialReviews = [],
  reducedMotion,
  onExploreFragrance,
}: OreaCircleChapterProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [reviews, setReviews] = useState<CustomerReview[]>(initialReviews);
  const [activeIdx, setActiveIdx] = useState(0);
  const [previewFragrance, setPreviewFragrance] =
    useState<ParfumId>("signature");
  const [modalOpen, setModalOpen] = useState(false);
  const dragStartXRef = useRef<number | null>(null);

  // Strict active-range gating for the 3D bottle preview canvas
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setIsActive(entries.some((e) => e.isIntersecting)),
      { rootMargin: "180px 0px 180px 0px", threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Optional live fetch only when a real backend endpoint is configured
  useEffect(() => {
    if (!REVIEWS_ENDPOINT || initialReviews.length > 0) return;
    let cancelled = false;
    fetch(REVIEWS_ENDPOINT)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data)) {
          setReviews(data as CustomerReview[]);
        }
      })
      .catch(() => {
        // Keep authentic empty state if backend is unreachable
      });
    return () => {
      cancelled = true;
    };
  }, [initialReviews.length]);

  const hasReviews = reviews.length > 0;
  const activeReview = hasReviews ? reviews[activeIdx % reviews.length] : null;
  const currentFragranceId: ParfumId =
    activeReview?.fragranceId ?? previewFragrance;
  const currentFragrance = getParfumById(currentFragranceId);
  const lighting = FRAGRANCE_LIGHTING[currentFragranceId];

  const stepReview = useCallback(
    (dir: -1 | 1) => {
      if (hasReviews) {
        setActiveIdx((i) => (i + dir + reviews.length) % reviews.length);
      } else {
        const cur = COLLECTION_GALLERY_ORDER.indexOf(previewFragrance);
        const next =
          (cur + dir + COLLECTION_GALLERY_ORDER.length) %
          COLLECTION_GALLERY_ORDER.length;
        setPreviewFragrance(COLLECTION_GALLERY_ORDER[next]);
      }
    },
    [hasReviews, reviews.length, previewFragrance]
  );

  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepReview(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepReview(-1);
    }
  };

  const handlePointerDown: React.PointerEventHandler<HTMLDivElement> = (e) => {
    dragStartXRef.current = e.clientX;
  };

  const handlePointerUp: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    if (Math.abs(dx) > 42) {
      stepReview(dx < 0 ? 1 : -1);
    }
  };

  const handleReviewPublished = (review: CustomerReview) => {
    setReviews((prev) => [review, ...prev]);
    setActiveIdx(0);
  };

  return (
    <div
      ref={sectionRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      aria-label="The ORÉA Circle — Customer Stories"
      className="relative w-full overflow-hidden bg-[#310E17] px-[5.5vw] py-24 text-[#FFF9EF] focus:outline-none md:py-32"
    >
      {/* Dynamic Fragrance-Tuned Studio Radial Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 72% 48%, ${lighting.bgAccent} 0%, rgba(49,14,23,0) 62%)`,
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1380px]">
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#FFF9EF]/14 pb-10 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#CDAF76]">
              04 / THE ORÉA CIRCLE
            </p>
            <h3
              className="mt-4 font-editorial font-normal tracking-[-0.035em] text-[#FFF9EF]"
              style={{ fontSize: "clamp(42px, 5.2vw, 82px)", lineHeight: 0.96 }}
            >
              Worn &amp; <span className="italic text-[#E9D8BE]">remembered.</span>
            </h3>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => stepReview(-1)}
              aria-label="Previous fragrance story"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#FFF9EF]/22 text-sm text-[#FFF9EF] transition-colors hover:border-[#CDAF76] hover:text-[#CDAF76]"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => stepReview(1)}
              aria-label="Next fragrance story"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#FFF9EF]/22 text-sm text-[#FFF9EF] transition-colors hover:border-[#CDAF76] hover:text-[#CDAF76]"
            >
              →
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="ml-2 rounded-full border border-[#CDAF76]/75 px-6 py-3 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFF9EF] transition-all hover:bg-[#CDAF76] hover:text-[#211815]"
            >
              Write a Review
            </button>
          </div>
        </div>

        {/* Main 3D Spatial Orbit + Live Perfume Preview Split */}
        <div className="mt-14 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* LEFT (7 cols): Curved 3D Elliptical Spatial Review Orbit */}
          <div className="relative lg:col-span-7">
            {hasReviews ? (
              <div
                className="relative flex min-h-[340px] items-center justify-center overflow-visible"
                style={{ perspective: "1200px" }}
              >
                {reviews.map((rev, idx) => {
                  let delta = idx - activeIdx;
                  if (delta > reviews.length / 2) delta -= reviews.length;
                  if (delta < -reviews.length / 2) delta += reviews.length;
                  const clamped = Math.max(-2, Math.min(2, delta));
                  const angle = clamped * 0.56;
                  const radiusX = 320;
                  const radiusZ = 190;
                  const x = Math.sin(angle) * radiusX;
                  const z = (Math.cos(angle) - 1) * radiusZ;
                  const rotY = -angle * 0.65 * (180 / Math.PI);
                  const isFront = delta === 0;

                  return (
                    <article
                      key={rev.id}
                      onClick={() => setActiveIdx(idx)}
                      style={{
                        transform: `translate3d(${x}px, 0px, ${z}px) rotateY(${rotY}deg) scale(${
                          isFront ? 1 : 0.86
                        })`,
                        opacity: Math.abs(delta) > 1 ? 0 : isFront ? 1 : 0.34,
                        zIndex: isFront ? 20 : 10,
                        pointerEvents: Math.abs(delta) > 1 ? "none" : "auto",
                      }}
                      className="absolute w-full max-w-[540px] cursor-pointer border border-[#FFF9EF]/16 bg-[#3E131E]/90 p-8 backdrop-blur-sm transition-all duration-700 ease-out md:p-10"
                    >
                      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.22em] text-[#CDAF76]">
                        <span>{getParfumById(rev.fragranceId).name}</span>
                        <span aria-label={`${rev.rating} out of 5 stars`}>
                          {"★".repeat(rev.rating)}
                          {"☆".repeat(Math.max(0, 5 - rev.rating))}
                        </span>
                      </div>
                      <p className="mt-5 font-editorial text-2xl leading-snug text-[#FFF9EF]">
                        “{rev.review}”
                      </p>
                      <div className="mt-6 flex items-center justify-between border-t border-[#FFF9EF]/12 pt-4 text-[11px] uppercase tracking-[0.2em] text-[#C8B8AE]">
                        <span>
                          {rev.customerName}
                          {rev.location ? ` · ${rev.location}` : ""}
                        </span>
                        {rev.date && <span>{rev.date}</span>}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              /* Authentic Production Empty State — Zero Fabricated Testimonials */
              <div className="border border-[#FFF9EF]/15 bg-[#3A111C]/70 p-9 md:p-12">
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#CDAF76]">
                  {currentFragrance.name} · {currentFragrance.notes}
                </p>
                <h4
                  className="mt-4 font-editorial font-normal text-[#FFF9EF]"
                  style={{ fontSize: "clamp(28px, 3vw, 44px)", lineHeight: 1.08 }}
                >
                  Be the first to share your ORÉA experience.
                </h4>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#D8C9BE]">
                  We publish only genuine reflections from verified ORÉA
                  wearers. Select any of our seven creations to explore its
                  silhouette, or leave your own impression below.
                </p>

                {/* Interactive Fragrance Atmosphere Switcher */}
                <div className="mt-8 flex flex-wrap gap-2.5">
                  {COLLECTION_GALLERY_ORDER.map((id) => {
                    const p = getParfumById(id);
                    const selected = id === currentFragranceId;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPreviewFragrance(id)}
                        className={`rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.18em] transition-all ${
                          selected
                            ? "border-[#CDAF76] bg-[#CDAF76] text-[#211815]"
                            : "border-[#FFF9EF]/20 text-[#E6D9CE] hover:border-[#CDAF76]/70"
                        }`}
                      >
                        {p.name.replace("ORÉA ", "")}
                      </button>
                    );
                  })}
                </div>

                {onExploreFragrance && (
                  <button
                    type="button"
                    onClick={() => onExploreFragrance(currentFragranceId)}
                    className="mt-8 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.24em] text-[#CDAF76] transition-colors hover:text-[#FFF9EF]"
                  >
                    Explore {currentFragrance.name} in the Collection ↗
                  </button>
                )}
              </div>
            )}
          </div>

          {/* RIGHT (5 cols): Matching 3D Perfume Bottle with Fragrance-Specific Studio Lighting */}
          <div className="relative h-[380px] w-full md:h-[440px] lg:col-span-5">
            <WebGLErrorBoundary label="ORÉA Circle 3D Bottle">
              <Canvas
                frameloop={isActive ? "always" : "never"}
                dpr={[1, 1.5]}
                camera={{ position: [0, 0.15, 4.4], fov: 36 }}
                gl={{ antialias: true, alpha: true }}
                className="h-full w-full"
              >
                <hemisphereLight args={[lighting.rim, "#310E17", 0.9]} />
                <ambientLight intensity={0.5} color="#FFF4E6" />
                <directionalLight
                  position={[3.5, 5, 4]}
                  intensity={2.0}
                  color={lighting.rim}
                />
                <pointLight
                  position={[-3, 1, 2.5]}
                  intensity={1.8}
                  color={lighting.glow}
                />
                <Suspense fallback={null}>
                  <CircleBottlePreview
                    fragranceId={currentFragranceId}
                    reducedMotion={reducedMotion}
                  />
                </Suspense>
              </Canvas>
            </WebGLErrorBoundary>

            <div className="pointer-events-none absolute bottom-2 inset-x-0 text-center">
              <p className="font-editorial text-lg italic text-[#E9D8BE]">
                {currentFragrance.name}
              </p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.24em] text-[#C8B8AE]/75">
                {currentFragrance.notes}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Preserved Functional Write a Review Modal */}
      <WriteReviewModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialFragranceId={currentFragranceId}
      />
    </div>
  );
}
