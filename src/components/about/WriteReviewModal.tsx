"use client";

import React, { useEffect, useRef, useState } from "react";
import { Star, X } from "lucide-react";
import {
  COLLECTION_GALLERY_ORDER,
  ParfumId,
  getParfumById,
} from "@/data/products/parfumCollection";
import { REVIEWS_ENDPOINT } from "@/lib/reviews/reviewTypes";

interface WriteReviewModalProps {
  isOpen: boolean;
  initialFragranceId?: ParfumId;
  onClose: () => void;
}

export function WriteReviewModal({
  isOpen,
  initialFragranceId = "signature",
  onClose,
}: WriteReviewModalProps) {
  const [fragranceId, setFragranceId] = useState<ParfumId>(initialFragranceId);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [customerName, setCustomerName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "submitted" | "error" | "unconfigured"
  >("idle");
  const [feedback, setFeedback] = useState("");
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setFragranceId(initialFragranceId);
    setStatus("idle");
    setFeedback("");

    const lenis = (
      window as unknown as {
        __solisLenis?: { stop: () => void; start: () => void };
      }
    ).__solisLenis;
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [isOpen, initialFragranceId, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;

    const cleanName = customerName.trim();
    const cleanReview = reviewText.trim();
    if (!cleanName || cleanName.length < 2) {
      setStatus("error");
      setFeedback("Please enter your display name.");
      return;
    }
    if (!cleanReview || cleanReview.length < 15) {
      setStatus("error");
      setFeedback("Please share at least a brief sentence about your experience.");
      return;
    }

    // Never display fake successful publication if no review backend is connected
    if (!REVIEWS_ENDPOINT) {
      setStatus("unconfigured");
      setFeedback(
        "Review submission backend is not yet connected. Configure NEXT_PUBLIC_REVIEWS_ENDPOINT to enable live moderated customer submissions."
      );
      return;
    }

    setStatus("submitting");
    setFeedback("");
    try {
      const res = await fetch(REVIEWS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fragranceId,
          rating,
          customerName: cleanName.slice(0, 60),
          review: cleanReview.slice(0, 800),
        }),
      });
      if (!res.ok) throw new Error("Review submit failed");
      setStatus("submitted");
      setFeedback(
        "Thank you. Your reflection has been received and will appear once approved by our moderation team."
      );
      setCustomerName("");
      setReviewText("");
    } catch {
      setStatus("error");
      setFeedback("Could not submit your review right now. Please try again.");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="write-review-title"
      className="fixed inset-0 z-[90] flex justify-end bg-[#19070C]/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        className="relative flex h-full w-full max-w-[480px] flex-col overflow-y-auto bg-[#F7F4EC] px-7 py-8 text-[#211815] shadow-2xl md:px-9"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-[#211815]/12 pb-5">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#B99A61]">
              THE ORÉA CIRCLE
            </p>
            <h3
              id="write-review-title"
              className="font-editorial mt-1.5 text-3xl font-normal text-[#211815]"
            >
              Share your experience.
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close review form"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#211815]/15 text-[#211815] transition-colors hover:bg-[#211815] hover:text-[#F7F4EC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-7 flex flex-1 flex-col gap-6">
          {/* Fragrance selection */}
          <div>
            <label
              htmlFor="review-fragrance-select"
              className="block text-[10px] font-medium uppercase tracking-[0.24em] text-[#6B6056]"
            >
              Fragrance
            </label>
            <select
              id="review-fragrance-select"
              value={fragranceId}
              onChange={(e) => setFragranceId(e.target.value as ParfumId)}
              className="mt-2 w-full border-b border-[#211815]/25 bg-transparent pb-2.5 text-[15px] text-[#211815] focus:border-[#B99A61] focus:outline-none"
            >
              {COLLECTION_GALLERY_ORDER.map((id) => {
                const d = getParfumById(id);
                return (
                  <option key={id} value={id}>
                    {d.name} — {d.category}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Interactive 1-5 Champagne-Gold Rating Stars */}
          <div>
            <span className="block text-[10px] font-medium uppercase tracking-[0.24em] text-[#6B6056]">
              Rating
            </span>
            <div
              role="radiogroup"
              aria-label="Rating out of 5 stars"
              className="mt-2.5 flex items-center gap-2"
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= (hoverRating || rating);
                return (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={rating === star}
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="flex h-10 w-10 items-center justify-center rounded-full transition-transform hover:scale-110 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B99A61]"
                  >
                    <Star
                      className="h-5 w-5 transition-colors"
                      fill={filled ? "#B99A61" : "none"}
                      stroke={filled ? "#B99A61" : "rgba(33,24,21,0.35)"}
                      strokeWidth={1.5}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-[12px] text-[#6B6056]">
                {rating} / 5
              </span>
            </div>
          </div>

          {/* Display name */}
          <div>
            <label
              htmlFor="review-customer-name"
              className="block text-[10px] font-medium uppercase tracking-[0.24em] text-[#6B6056]"
            >
              Your Display Name
            </label>
            <input
              id="review-customer-name"
              type="text"
              maxLength={60}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Claire M."
              className="mt-2 w-full border-b border-[#211815]/25 bg-transparent pb-2.5 text-[15px] text-[#211815] placeholder:text-[#211815]/35 focus:border-[#B99A61] focus:outline-none"
            />
          </div>

          {/* Review message */}
          <div>
            <label
              htmlFor="review-message-text"
              className="block text-[10px] font-medium uppercase tracking-[0.24em] text-[#6B6056]"
            >
              Your Story
            </label>
            <textarea
              id="review-message-text"
              rows={5}
              maxLength={800}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="How does this fragrance unfold on your skin, and what memory does it evoke?"
              className="mt-2 w-full resize-none border border-[#211815]/18 bg-white/60 p-3.5 text-[14px] leading-relaxed text-[#211815] placeholder:text-[#211815]/35 focus:border-[#B99A61] focus:outline-none"
            />
          </div>

          {feedback && (
            <div
              role={status === "error" ? "alert" : "status"}
              className={`border p-3.5 text-[12px] leading-relaxed ${
                status === "error"
                  ? "border-[#8B2B38]/40 bg-[#8B2B38]/8 text-[#5A1822]"
                  : "border-[#B99A61]/45 bg-[#FFF9EF] text-[#3B3026]"
              }`}
            >
              {feedback}
            </div>
          )}

          <div className="mt-auto pt-2">
            <button
              type="submit"
              disabled={status === "submitting"}
              className="min-h-[48px] w-full bg-[#211815] py-3.5 text-[11px] font-medium uppercase tracking-[0.24em] text-[#F7F4EC] transition-opacity hover:opacity-88 disabled:opacity-40"
            >
              {status === "submitting" ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
