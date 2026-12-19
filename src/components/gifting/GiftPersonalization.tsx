"use client";

import React from "react";
import {
  MAX_MESSAGE_LENGTH,
  MAX_RECIPIENT_LENGTH,
} from "@/lib/gifting/giftTypes";

interface GiftPersonalizationProps {
  recipient: string;
  message: string;
  onRecipientChange: (val: string) => void;
  onMessageChange: (val: string) => void;
  onWrap: () => void;
  onSkip: () => void;
  onBack: () => void;
}

export function GiftPersonalization({
  recipient,
  message,
  onRecipientChange,
  onMessageChange,
  onWrap,
  onSkip,
  onBack,
}: GiftPersonalizationProps) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#C7A56B]">
          07 / PERSONALISATION
        </p>
        <h3 className="font-editorial mt-3 text-[clamp(34px,3.6vw,52px)] font-normal leading-[0.98] tracking-[-0.02em] text-[#F3EBDD]">
          Write a note
          <br />
          <span className="italic text-[#FFF9F0]">they will keep.</span>
        </h3>
        <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-[#CFBDB1]">
          Printed on warm ivory cotton stationery with an embossed ORÉA
          monogram, tucked delicately beneath the lid.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onWrap();
        }}
        className="space-y-4"
      >
        <div>
          <div className="mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#CFBDB1]">
            <label htmlFor="gift-recipient-input">Recipient name</label>
            <span className="text-[#CFBDB1]/65">
              {recipient.length}/{MAX_RECIPIENT_LENGTH}
            </span>
          </div>
          <input
            id="gift-recipient-input"
            type="text"
            maxLength={MAX_RECIPIENT_LENGTH}
            value={recipient}
            onChange={(e) => onRecipientChange(e.target.value)}
            placeholder="e.g. Camille"
            className="w-full border-b border-[#F3EBDD]/25 bg-transparent pb-2.5 pt-1 text-[15px] text-[#FFF9F0] placeholder:text-[#CFBDB1]/40 focus:border-[#C7A56B] focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#CFBDB1]">
            <label htmlFor="gift-message-input">Personal message</label>
            <span className="text-[#CFBDB1]/65">
              {message.length}/{MAX_MESSAGE_LENGTH}
            </span>
          </div>
          <textarea
            id="gift-message-input"
            rows={3}
            maxLength={MAX_MESSAGE_LENGTH}
            value={message}
            onChange={(e) => onMessageChange(e.target.value)}
            placeholder="A fragrance to remember every golden evening..."
            className="w-full resize-none border border-[#F3EBDD]/20 bg-[#260C12]/45 p-3 text-[14px] leading-relaxed text-[#FFF9F0] placeholder:text-[#CFBDB1]/40 focus:border-[#C7A56B] focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#F3EBDD] px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.24em] text-[#260C12] transition-all hover:bg-[#FFF9F0]"
          >
            <span>Wrap my gift</span>
            <span aria-hidden="true">→</span>
          </button>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[36px] text-[11px] uppercase tracking-[0.2em] text-[#CFBDB1] transition-colors hover:text-[#FFF9F0]"
            >
              ← Edit selection
            </button>

            <button
              type="button"
              onClick={onSkip}
              className="min-h-[36px] border-b border-[#C7A56B]/45 pb-0.5 text-[11px] uppercase tracking-[0.2em] text-[#C7A56B] transition-opacity hover:opacity-80"
            >
              Skip message
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
