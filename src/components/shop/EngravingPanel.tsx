"use client";

import React, { useState } from "react";
import { ParfumId } from "@/data/products/parfumCollection";
import {
  BOTTLE_ENGRAVING_ANCHORS,
  ENGRAVING_FINISHES,
  ENGRAVING_FONTS,
  ENGRAVING_FULFILLMENT_ENABLED,
  EngravingSpec,
  sanitizeEngravingText,
} from "@/lib/engraving/engravingConfig";

interface EngravingPanelProps {
  fragranceId: ParfumId;
  value: EngravingSpec;
  onChange: (next: EngravingSpec) => void;
  onConfirmReveal: () => void;
  isDark: boolean;
}

/**
 * FEATURE 03 — Real-Time Personalized Bottle Engraving UI
 * Integrates seamlessly inside Section 06 ProductDetailOverlay right after
 * size selection, preserving the live 3D bottle preview.
 */
export function EngravingPanel({
  fragranceId,
  value,
  onChange,
  onConfirmReveal,
  isDark,
}: EngravingPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  const anchor = BOTTLE_ENGRAVING_ANCHORS[fragranceId];
  const maxChars = anchor.maxChars;
  const trimmedLen = value.text.trim().length;

  const borderCol = isDark ? "rgba(255,249,240,0.16)" : "rgba(25,24,20,0.14)";
  const mutedText = isDark ? "rgba(246,241,233,0.68)" : "rgba(25,24,20,0.62)";

  const handleTextChange = (raw: string) => {
    const { cleaned, warning } = sanitizeEngravingText(raw, maxChars);
    setValidationMsg(warning);
    onChange({
      ...value,
      text: cleaned,
      confirmed: false,
    });
  };

  const handleConfirm = () => {
    if (!value.text.trim()) {
      setValidationMsg("Enter an inscription to preview on the bottle.");
      return;
    }
    setValidationMsg(null);
    onChange({ ...value, confirmed: true });
    onConfirmReveal();
  };

  const handleRemove = () => {
    setValidationMsg(null);
    onChange({
      ...value,
      text: "",
      confirmed: false,
    });
  };

  return (
    <div
      className="mt-7 border-t pt-6"
      style={{ borderColor: borderCol }}
    >
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        aria-expanded={expanded}
        className="group flex w-full items-center justify-between text-left focus:outline-none focus-visible:underline"
      >
        <div>
          <span className="inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.2em]">
            <span>Personalise your bottle</span>
            <span
              aria-hidden="true"
              className="text-[#C9A463] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            >
              ↗
            </span>
          </span>
          <p className="mt-0.5 text-[12px]" style={{ color: mutedText }}>
            {value.text.trim()
              ? `Previewing “${value.text.trim()}” · ${
                  ENGRAVING_FULFILLMENT_ENABLED ? "Custom engraving" : "Interactive design preview"
                }`
              : "Make it yours."}
          </p>
        </div>
        <span
          className="text-xs uppercase tracking-[0.18em] text-[#C9A463]"
          aria-hidden="true"
        >
          {expanded ? "Hide" : "Edit"}
        </span>
      </button>

      {expanded && (
        <div className="mt-5 space-y-5">
          {/* Honest Preview-Only Notice when physical engraving backend is absent */}
          {!ENGRAVING_FULFILLMENT_ENABLED && (
            <p
              className="border-l-2 border-[#C9A463]/70 pl-3 text-[11px] leading-relaxed"
              style={{ color: mutedText }}
            >
              Interactive 3D design preview — complimentary visualization only.
              No engraving surcharge is added to your bag.
            </p>
          )}

          {/* Personalized Text Input + Counter */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor={`engraving-input-${fragranceId}`}
                className="text-[10px] font-medium uppercase tracking-[0.22em]"
                style={{ color: mutedText }}
              >
                Inscription
              </label>
              <span
                className="text-[10px] tracking-[0.14em]"
                style={{ color: mutedText }}
              >
                {value.text.length} / {maxChars}
              </span>
            </div>
            <input
              id={`engraving-input-${fragranceId}`}
              type="text"
              maxLength={maxChars}
              value={value.text}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder="e.g. ASHRIF"
              className="mt-2 w-full border-b bg-transparent pb-2 font-editorial text-xl tracking-[0.14em] placeholder:opacity-35 focus:border-[#C9A463] focus:outline-none"
              style={{ borderColor: borderCol }}
            />
            {validationMsg && (
              <p className="mt-1.5 text-[11px] text-[#C9A463]">{validationMsg}</p>
            )}
          </div>

          {/* Three Metallic Finishes */}
          <div>
            <p
              className="text-[10px] font-medium uppercase tracking-[0.22em]"
              style={{ color: mutedText }}
            >
              Metallic Finish
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {ENGRAVING_FINISHES.map((fin) => {
                const active = value.finish === fin.id;
                return (
                  <button
                    key={fin.id}
                    type="button"
                    onClick={() => onChange({ ...value, finish: fin.id })}
                    className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] tracking-[0.1em] transition-all ${
                      active
                        ? "border-[#C9A463] font-medium"
                        : "border-current/15 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ background: fin.swatchGradient }}
                    />
                    <span>{fin.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Three Typography Styles */}
          <div>
            <p
              className="text-[10px] font-medium uppercase tracking-[0.22em]"
              style={{ color: mutedText }}
            >
              Typography Style
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {ENGRAVING_FONTS.map((f) => {
                const active = value.font === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onChange({ ...value, font: f.id })}
                    className={`border px-2.5 py-2 text-center text-[11px] transition-all ${
                      active
                        ? "border-[#C9A463] bg-[#C9A463]/12 font-medium"
                        : "border-current/15 opacity-72 hover:opacity-100"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions: Confirm Preview & Remove */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={trimmedLen === 0}
              className="min-h-[42px] flex-1 border border-[#C9A463] bg-[#C9A463] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#171412] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {value.confirmed ? "Preview Confirmed ✓" : "Preview on Bottle"}
            </button>
            {trimmedLen > 0 && (
              <button
                type="button"
                onClick={handleRemove}
                className="min-h-[42px] border border-current/20 px-4 py-2 text-[11px] uppercase tracking-[0.18em] opacity-75 transition-opacity hover:opacity-100"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
