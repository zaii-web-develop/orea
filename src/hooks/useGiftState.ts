"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { giftReducer, initialGiftState } from "@/lib/gifting/giftReducer";
import {
  FragranceId,
  GiftState,
  LaunchOrigin,
} from "@/lib/gifting/giftTypes";
import {
  canAddFragrance,
  DEFAULT_GIFT_INVENTORY,
} from "@/lib/gifting/giftValidation";

const SESSION_KEY = "orea_gift_session_v1";

export function useGiftState(
  inventoryMap: Record<FragranceId, number> = DEFAULT_GIFT_INVENTORY
) {
  const [state, dispatch] = useReducer(giftReducer, initialGiftState);
  const [animatingSlots, setAnimatingSlots] = useState<Record<number, "entering" | "removing">>({});
  const [launchOrigin, setLaunchOrigin] = useState<LaunchOrigin | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const hydratedRef = useRef(false);
  const tickRef = useRef(0);

  // Restore session memory only (never localStorage or URLs for personal messages)
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    try {
      const raw = window.sessionStorage.getItem(SESSION_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<GiftState>;
      if (Array.isArray(parsed.slots) && parsed.slots.length === 3) {
        parsed.slots.forEach((id) => {
          if (id) dispatch({ type: "ADD", id });
        });
      }
      if (parsed.stage === "personalising" || parsed.stage === "ready") {
        dispatch({ type: "PERSONALISE" });
        if (typeof parsed.recipient === "string" && parsed.recipient) {
          dispatch({ type: "RECIPIENT", value: parsed.recipient });
        }
        if (typeof parsed.message === "string" && parsed.message) {
          dispatch({ type: "MESSAGE", value: parsed.message });
        }
        if (parsed.stage === "ready") {
          dispatch({ type: "WRAP" });
          dispatch({ type: "READY" });
        }
      }
    } catch {
      // Ignore sessionStorage restrictions
    }
  }, []);

  // Persist non-adding states to sessionStorage so scrolling away and back preserves everything
  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      const toStore: GiftState = {
        ...state,
        stage: state.stage === "wrapping" || state.stage === "adding" ? "ready" : state.stage,
      };
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(toStore));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const selectedCount = state.slots.filter(Boolean).length;
  const isComplete = selectedCount === 3;
  const isAnySlotAnimating = Object.keys(animatingSlots).length > 0;

  const markSlotAnimating = useCallback(
    (index: number, mode: "entering" | "removing" | null) => {
      setAnimatingSlots((prev) => {
        const next = { ...prev };
        if (mode === null) {
          delete next[index];
        } else {
          next[index] = mode;
        }
        return next;
      });
    },
    []
  );

  const addFragrance = useCallback(
    (id: FragranceId, sourceEl?: HTMLElement | null) => {
      setFeedbackError(null);
      if (state.stage !== "selecting") return false;

      const targetIndex = state.slots.indexOf(null);
      if (targetIndex === -1) return false;
      if (animatingSlots[targetIndex]) return false;

      const check = canAddFragrance(id, state.slots, inventoryMap);
      if (!check.allowed) {
        setFeedbackError(check.reason ?? "This fragrance is unavailable.");
        return false;
      }

      // Compute normalized device coordinates of clicked thumbnail for flying bottle launch
      let ndcX = -0.58;
      let ndcY = -0.1;
      if (sourceEl) {
        const rect = sourceEl.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        ndcX = (cx / Math.max(1, window.innerWidth)) * 2 - 1;
        ndcY = -((cy / Math.max(1, window.innerHeight)) * 2 - 1);
      }

      tickRef.current += 1;
      setHasInteracted(true);
      markSlotAnimating(targetIndex, "entering");
      setLaunchOrigin({
        ndcX,
        ndcY,
        slotIndex: targetIndex,
        fragranceId: id,
        tick: tickRef.current,
      });
      dispatch({ type: "ADD", id });
      return true;
    },
    [state.stage, state.slots, animatingSlots, inventoryMap, markSlotAnimating]
  );

  const requestRemoveSlot = useCallback(
    (index: number) => {
      setFeedbackError(null);
      if (state.stage !== "selecting") return;
      if (state.slots[index] === null) return;
      if (animatingSlots[index]) return;
      setHasInteracted(true);
      markSlotAnimating(index, "removing");
    },
    [state.stage, state.slots, animatingSlots, markSlotAnimating]
  );

  const finalizeRemoveSlot = useCallback(
    (index: number) => {
      dispatch({ type: "REMOVE", index });
      markSlotAnimating(index, null);
    },
    [markSlotAnimating]
  );

  const finalizeEnterSlot = useCallback(
    (index: number) => {
      markSlotAnimating(index, null);
    },
    [markSlotAnimating]
  );

  const startPersonalise = useCallback(() => {
    setFeedbackError(null);
    setHasInteracted(true);
    dispatch({ type: "PERSONALISE" });
  }, []);

  const setRecipient = useCallback((value: string) => {
    dispatch({ type: "RECIPIENT", value });
  }, []);

  const setMessage = useCallback((value: string) => {
    dispatch({ type: "MESSAGE", value });
  }, []);

  const startWrap = useCallback(() => {
    setFeedbackError(null);
    setHasInteracted(true);
    dispatch({ type: "WRAP" });
  }, []);

  const markReady = useCallback(() => {
    dispatch({ type: "READY" });
  }, []);

  const editGift = useCallback(() => {
    setFeedbackError(null);
    setHasInteracted(true);
    dispatch({ type: "EDIT" });
  }, []);

  const resetGift = useCallback(() => {
    setFeedbackError(null);
    setAnimatingSlots({});
    setLaunchOrigin(null);
    dispatch({ type: "RESET" });
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  return {
    state,
    dispatch,
    selectedCount,
    isComplete,
    animatingSlots,
    isAnySlotAnimating,
    launchOrigin,
    feedbackError,
    setFeedbackError,
    hasInteracted,
    addFragrance,
    requestRemoveSlot,
    finalizeRemoveSlot,
    finalizeEnterSlot,
    startPersonalise,
    setRecipient,
    setMessage,
    startWrap,
    markReady,
    editGift,
    resetGift,
  };
}
