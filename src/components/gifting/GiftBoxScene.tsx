"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { X } from "lucide-react";
import { getParfumById } from "@/data/products/parfumCollection";
import { GiftState, LaunchOrigin } from "@/lib/gifting/giftTypes";
import { GiftBoxLighting } from "./GiftBoxLighting";
import { GiftBoxRig } from "./GiftBoxRig";
import { GiftBoxCamera } from "./GiftBoxCamera";

interface GiftBoxSceneProps {
  state: GiftState;
  scrollProgressRef: React.MutableRefObject<number>;
  hasInteracted: boolean;
  isActive?: boolean;
  animatingSlots: Record<number, "entering" | "removing">;
  launchOrigin: LaunchOrigin | null;
  hoveredSlot: number | null;
  skipWrapTick: number;
  isMobile?: boolean;
  reducedMotion?: boolean;
  onEnterComplete: (slotIndex: number) => void;
  onRemoveComplete: (slotIndex: number) => void;
  onRequestRemove: (slotIndex: number) => void;
  onHoverSlot: (slotIndex: number | null) => void;
  onWrapComplete: () => void;
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function GiftBoxScene({
  state,
  scrollProgressRef,
  hasInteracted,
  isActive = true,
  animatingSlots,
  launchOrigin,
  hoveredSlot,
  skipWrapTick,
  isMobile = false,
  reducedMotion = false,
  onEnterComplete,
  onRemoveComplete,
  onRequestRemove,
  onHoverSlot,
  onWrapComplete,
}: GiftBoxSceneProps) {
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [sweepTick, setSweepTick] = useState(0);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const wrapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
  }, []);

  // In non-WebGL fallback mode, complete wrapping gracefully
  useEffect(() => {
    if (!webglAvailable && state.stage === "wrapping") {
      const id = window.setTimeout(onWrapComplete, reducedMotion ? 10 : 750);
      return () => window.clearTimeout(id);
    }
  }, [webglAvailable, state.stage, reducedMotion, onWrapComplete]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!wrapContainerRef.current || e.pointerType === "touch") return;
    const rect = wrapContainerRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
    pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    pointerRef.current.active = true;
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  const selectedCount = state.slots.filter(Boolean).length;
  const triggerSweep = useCallback(() => setSweepTick((t) => t + 1), []);

  return (
    <div
      ref={wrapContainerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative h-full w-full select-none"
    >
      {webglAvailable ? (
        <Canvas
          frameloop={isActive ? "always" : "never"}
          dpr={isMobile ? [1, 1.4] : [1, 1.75]}
          shadows={!isMobile}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
          camera={{ position: [2.25, 2.15, 5.55], fov: isMobile ? 38 : 34, near: 0.1, far: 40 }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              setWebglAvailable(false);
            });
          }}
          style={{ background: "transparent" }}
        >
          <GiftBoxLighting sweepTick={sweepTick} isMobile={isMobile} />

          <GiftBoxCamera
            stage={state.stage}
            selectedCount={selectedCount}
            scrollProgressRef={scrollProgressRef}
            hasInteracted={hasInteracted}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />

          <Suspense fallback={null}>
            <GiftBoxRig
              state={state}
              scrollProgressRef={scrollProgressRef}
              hasInteracted={hasInteracted}
              isActive={isActive}
              animatingSlots={animatingSlots}
              launchOrigin={launchOrigin}
              hoveredSlot={hoveredSlot}
              pointerRef={pointerRef}
              skipWrapTick={skipWrapTick}
              reducedMotion={reducedMotion}
              onEnterComplete={onEnterComplete}
              onRemoveComplete={onRemoveComplete}
              onHoverSlot={onHoverSlot}
              onWrapComplete={onWrapComplete}
              onTriggerSweep={triggerSweep}
            />
          </Suspense>
        </Canvas>
      ) : (
        /* Accessible Non-WebGL Architectural Fallback */
        <div
          data-testid="gift-webgl-fallback"
          className="flex h-full w-full flex-col items-center justify-center p-6"
        >
          <div className="relative w-full max-w-[540px] rounded-sm border border-[#C7A56B]/35 bg-[#F3EBDD] p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#C7A56B]/25 pb-2.5 text-[10px] uppercase tracking-[0.26em] text-[#6B5435]">
              <span>ORÉA · Ivory &amp; Gold Coffret</span>
              <span>
                {state.stage === "ready" || state.stage === "adding"
                  ? "Wrapped"
                  : "Open Presentation"}
              </span>
            </div>

            {state.stage === "ready" || state.stage === "adding" ? (
              <div className="relative flex h-48 flex-col items-center justify-center rounded-sm bg-[#EFE6D6] text-center">
                <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 bg-[#C7A56B]/85" />
                <div className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 bg-[#C7A56B]/85" />
                <span className="relative z-10 rounded-full border border-[#C7A56B] bg-[#F3EBDD] px-4 py-1.5 font-editorial text-lg tracking-[0.22em] text-[#351218]">
                  ORÉA
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3 rounded-sm bg-[#5B1929] p-4">
                {state.slots.map((id, idx) => {
                  const def = id ? getParfumById(id) : null;
                  return (
                    <div
                      key={idx}
                      className="flex h-40 flex-col items-center justify-center rounded-sm border border-[#C7A56B]/20 bg-[#3B0F1A]/85 p-2 text-center"
                    >
                      {def ? (
                        <>
                          <img
                            src={def.galleryImage}
                            alt={def.name}
                            className="h-24 w-auto object-contain"
                          />
                          <span className="mt-1.5 truncate text-[10px] tracking-[0.12em] text-[#F3EBDD]">
                            {def.name}
                          </span>
                        </>
                      ) : (
                        <span className="text-[10px] uppercase tracking-[0.22em] text-[#CFBDB1]/55">
                          Slot 0{idx + 1}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Accessible Slot Inspection & Remove Controls Overlay (during selecting stage) */}
      {state.stage === "selecting" && (
        <div
          aria-label="Selected gift box slots"
          className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-4 md:bottom-5"
        >
          <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
            {state.slots.map((id, idx) => {
              const def = id ? getParfumById(id) : null;
              const isBusy = Boolean(animatingSlots[idx]);
              const isHot = hoveredSlot === idx;
              return (
                <div
                  key={idx}
                  onMouseEnter={() => onHoverSlot(idx)}
                  onMouseLeave={() => onHoverSlot(null)}
                  className={`flex min-h-[38px] items-center gap-2 rounded-full border px-3 py-1.5 backdrop-blur-md transition-all duration-300 ${
                    def
                      ? isHot
                        ? "border-[#C7A56B] bg-[#260C12]/90 text-[#FFF9F0]"
                        : "border-[#C7A56B]/45 bg-[#260C12]/75 text-[#F3EBDD]"
                      : "border-[#F3EBDD]/15 bg-[#260C12]/45 text-[#CFBDB1]/60"
                  }`}
                >
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#C7A56B]">
                    0{idx + 1}
                  </span>
                  <span className="max-w-[92px] truncate text-[11px] tracking-[0.06em] sm:max-w-[120px]">
                    {def ? def.name : "Empty"}
                  </span>
                  {def && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onRequestRemove(idx)}
                      aria-label={`Remove ${def.name} from slot ${idx + 1}`}
                      className="flex h-5 w-5 items-center justify-center rounded-full border border-[#F3EBDD]/20 text-[#CFBDB1] transition-colors hover:border-[#C7A56B] hover:text-[#FFF9F0] disabled:opacity-35"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
