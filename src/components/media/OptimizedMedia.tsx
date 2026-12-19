"use client";

import React, { forwardRef, useEffect, useState } from "react";

export interface OptimizedMediaProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "alt"> {
  src: string;
  alt: string;
  fallbackSrc?: string;
  priority?: boolean;
  focalPosition?: string;
  objectFit?: "cover" | "contain" | "fill" | "none" | "scale-down";
  /** Keep previously decoded image visible until replacement src finishes decoding */
  keepPreviousWhileLoading?: boolean;
}

/**
 * Resilient media component with decode validation, single-step fallback
 * (no infinite retry loops), and optional zero-flash source swapping.
 */
export const OptimizedMedia = forwardRef<HTMLImageElement, OptimizedMediaProps>(
  function OptimizedMedia(
    {
      src,
      alt,
      fallbackSrc,
      priority = false,
      focalPosition,
      objectFit,
      keepPreviousWhileLoading = false,
      className = "",
      style,
      loading,
      decoding,
      onError,
      onLoad,
      ...rest
    },
    ref
  ) {
    const [activeSrc, setActiveSrc] = useState(src);
    const [failedPrimary, setFailedPrimary] = useState(false);
    const [failedFallback, setFailedFallback] = useState(false);

    useEffect(() => {
      if (src === activeSrc) return;

      if (!keepPreviousWhileLoading || typeof window === "undefined") {
        setActiveSrc(src);
        setFailedPrimary(false);
        setFailedFallback(false);
        return;
      }

      let cancelled = false;
      const preloader = new window.Image();
      preloader.src = src;

      const commit = () => {
        if (cancelled) return;
        setActiveSrc(src);
        setFailedPrimary(false);
        setFailedFallback(false);
      };

      if (typeof preloader.decode === "function") {
        preloader
          .decode()
          .then(commit)
          .catch(() => {
            if (!cancelled) {
              setActiveSrc(fallbackSrc && fallbackSrc !== src ? fallbackSrc : src);
              setFailedPrimary(true);
            }
          });
      } else {
        preloader.onload = commit;
        preloader.onerror = () => {
          if (!cancelled) {
            setActiveSrc(fallbackSrc && fallbackSrc !== src ? fallbackSrc : src);
            setFailedPrimary(true);
          }
        };
      }

      return () => {
        cancelled = true;
      };
    }, [src, activeSrc, fallbackSrc, keepPreviousWhileLoading]);

    const handleError: React.ReactEventHandler<HTMLImageElement> = (e) => {
      if (!failedPrimary && fallbackSrc && fallbackSrc !== activeSrc) {
        setFailedPrimary(true);
        setActiveSrc(fallbackSrc);
      } else {
        setFailedFallback(true);
      }
      onError?.(e);
    };

    if (failedFallback) {
      return (
        <div
          role="img"
          aria-label={alt}
          className={`flex items-center justify-center bg-[#EDE6D9] text-[#6B5D4D] ${className}`}
          style={style}
        >
          <span className="font-editorial text-xs uppercase tracking-[0.26em] opacity-65">
            ORÉA
          </span>
        </div>
      );
    }

    const mergedStyle: React.CSSProperties = {
      ...style,
      ...(focalPosition ? { objectPosition: focalPosition } : {}),
      ...(objectFit ? { objectFit } : {}),
    };

    return (
      <img
        ref={ref}
        src={activeSrc}
        alt={alt}
        loading={priority ? "eager" : loading ?? "lazy"}
        decoding={priority ? "sync" : decoding ?? "async"}
        fetchPriority={priority ? "high" : undefined}
        className={className}
        style={mergedStyle}
        onError={handleError}
        onLoad={onLoad}
        {...rest}
      />
    );
  }
);
