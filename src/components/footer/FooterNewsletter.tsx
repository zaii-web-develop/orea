"use client";

import React, { useRef, useState } from "react";

const NEWSLETTER_ENDPOINT =
  process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT?.trim() || "";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function FooterNewsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error" | "unconfigured"
  >("idle");
  const [feedback, setFeedback] = useState("");
  const submittingRef = useRef(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const trimmed = email.trim();
    if (!trimmed || !EMAIL_RE.test(trimmed)) {
      setStatus("error");
      setFeedback("Please enter a valid email address.");
      return;
    }

    // Do not display fake subscription success if no backend service is configured
    if (!NEWSLETTER_ENDPOINT) {
      setStatus("unconfigured");
      setFeedback(
        "Newsletter delivery is not yet connected. Configure NEXT_PUBLIC_NEWSLETTER_ENDPOINT to activate live subscriptions."
      );
      return;
    }

    submittingRef.current = true;
    setStatus("loading");
    setFeedback("");

    try {
      const res = await fetch(NEWSLETTER_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });

      if (!res.ok) {
        throw new Error("Subscription request failed");
      }

      setStatus("success");
      setFeedback("Thank you. You are now subscribed to The ORÉA Letter.");
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("We could not complete your request right now. Please try again.");
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <div className="max-w-[440px]">
      <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#C9A66B]">
        THE ORÉA LETTER
      </p>

      <h2 className="font-editorial mt-4 text-[clamp(40px,4.4vw,66px)] font-normal leading-[0.94] tracking-[-0.025em] text-[#F5EEE3]">
        Stay
        <br />
        <span className="italic">in touch.</span>
      </h2>

      <p className="mt-4 max-w-[360px] text-[14px] leading-relaxed text-[#C8B8AE]">
        Discover new fragrances, private releases and stories from the world of
        ORÉA.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8">
        <label htmlFor="orea-newsletter-email" className="sr-only">
          Email address for The ORÉA Letter
        </label>

        <div className="group relative flex items-center border-b border-[#C9A66B]/65 pb-2.5 transition-colors focus-within:border-[#C9A66B]">
          <input
            id="orea-newsletter-email"
            type="email"
            autoComplete="email"
            value={email}
            disabled={status === "loading"}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status !== "idle") {
                setStatus("idle");
                setFeedback("");
              }
            }}
            placeholder="Your email address"
            aria-invalid={status === "error"}
            aria-describedby={feedback ? "orea-newsletter-feedback" : undefined}
            className="w-full bg-transparent pr-10 text-[15px] text-[#F5EEE3] placeholder:text-[#C8B8AE]/55 focus:outline-none disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={status === "loading"}
            aria-label="Subscribe to The ORÉA Letter"
            className="group/btn inline-flex h-10 w-10 shrink-0 items-center justify-center text-[#C9A66B] transition-colors hover:text-[#F5EEE3] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A66B] disabled:opacity-40"
          >
            <span className="inline-block text-[18px] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:translate-x-1">
              {status === "loading" ? "…" : "→"}
            </span>
          </button>
        </div>

        {feedback && (
          <p
            id="orea-newsletter-feedback"
            role={status === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`mt-3 text-[12px] leading-relaxed ${
              status === "error"
                ? "text-[#F2C4B8]"
                : status === "success"
                ? "text-[#C9A66B]"
                : "text-[#C8B8AE]/90"
            }`}
          >
            {feedback}
          </p>
        )}
      </form>
    </div>
  );
}
