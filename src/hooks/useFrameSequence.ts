"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  computeResponsiveFrameRect,
  drawFrameToCanvas,
  type DrawRect,
} from "@/utils/drawResponsiveFrame";
import {
  FRAME_COUNT,
  FrameSequenceLoader,
} from "@/utils/frameSequenceCache";

export interface UseFrameSequenceResult {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  containerRef: React.RefObject<HTMLDivElement | null>;
  canvasReady: boolean;
  sequenceFailed: boolean;
  requestFrame: (frameIndex: number) => void;
}

/**
 * High-DPI, zero-blur Canvas 2D WebP sequence renderer hook.
 * - Coalesces pending draws into a single requestAnimationFrame.
 * - Draws only when the requested frame changes or becomes newly decoded.
 * - Caches responsive framing calculations and recalculates via ResizeObserver.
 * - Never clears the visible canvas before a replacement frame is ready.
 */
export function useFrameSequence(initialFrame = 0): UseFrameSequenceResult {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const loaderRef = useRef<FrameSequenceLoader | null>(null);

  const requestedFrameRef = useRef<number>(initialFrame);
  const lastDrawnFrameRef = useRef<number>(-1);
  const rafIdRef = useRef<number | null>(null);

  const viewportRef = useRef({ width: 0, height: 0, dpr: 1 });
  const cachedRectRef = useRef<{ imgW: number; imgH: number; rect: DrawRect } | null>(null);
  const readySignaledRef = useRef(false);

  const [canvasReady, setCanvasReady] = useState(false);
  const [sequenceFailed, setSequenceFailed] = useState(false);

  const performDraw = useCallback((force = false) => {
    rafIdRef.current = null;
    const canvas = canvasRef.current;
    const loader = loaderRef.current;
    if (!canvas || !loader) return;

    const { width, height } = viewportRef.current;
    if (width <= 0 || height <= 0) return;

    const targetIdx = requestedFrameRef.current;
    const entry = loader.getExactFrame(targetIdx) ?? loader.getNearestFrame(targetIdx);
    if (!entry) return;

    const isExact = loader.getExactFrame(targetIdx) !== null;
    if (!force && isExact && lastDrawnFrameRef.current === targetIdx) {
      return;
    }

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    if (
      !cachedRectRef.current ||
      cachedRectRef.current.imgW !== entry.width ||
      cachedRectRef.current.imgH !== entry.height
    ) {
      cachedRectRef.current = {
        imgW: entry.width,
        imgH: entry.height,
        rect: computeResponsiveFrameRect(width, height, entry.width, entry.height),
      };
    }

    drawFrameToCanvas(ctx, entry.source, cachedRectRef.current.rect, width, height);

    if (isExact) {
      lastDrawnFrameRef.current = targetIdx;
    }
    if (!readySignaledRef.current) {
      readySignaledRef.current = true;
      setCanvasReady(true);
    }
  }, []);

  const scheduleDraw = useCallback(
    (force = false) => {
      if (force && rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (rafIdRef.current === null) {
        rafIdRef.current = requestAnimationFrame(() => performDraw(force));
      }
    },
    [performDraw]
  );

  const requestFrame = useCallback(
    (frameIndex: number) => {
      const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(frameIndex)));
      requestedFrameRef.current = clamped;
      loaderRef.current?.setActiveFrame(clamped);
      if (lastDrawnFrameRef.current !== clamped) {
        scheduleDraw(false);
      }
    },
    [scheduleDraw]
  );

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const isMobile = window.innerWidth < 768;

    const syncCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const maxDpr = width < 768 ? 1.5 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

      viewportRef.current = { width, height, dpr };
      cachedRectRef.current = null;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext("2d", { alpha: false });
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      lastDrawnFrameRef.current = -1;
      scheduleDraw(true);
    };

    const loader = new FrameSequenceLoader({
      isMobile,
      onFrameDecoded: (decodedIndex) => {
        if (
          decodedIndex === requestedFrameRef.current ||
          !readySignaledRef.current
        ) {
          scheduleDraw(true);
        }
      },
      onError: (failedCount) => {
        if (failedCount >= FRAME_COUNT) {
          setSequenceFailed(true);
        }
      },
    });
    loaderRef.current = loader;

    syncCanvasSize();
    loader.setActiveFrame(requestedFrameRef.current);
    loader.startProgressivePreload();

    const ro = new ResizeObserver(() => {
      syncCanvasSize();
    });
    ro.observe(container);

    return () => {
      ro.disconnect();
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      loader.dispose();
      loaderRef.current = null;
    };
  }, [scheduleDraw]);

  return {
    canvasRef,
    containerRef,
    canvasReady,
    sequenceFailed,
    requestFrame,
  };
}
