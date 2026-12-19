import {
  GiftAction,
  GiftState,
  MAX_MESSAGE_LENGTH,
  MAX_RECIPIENT_LENGTH,
} from "./giftTypes";

export const initialGiftState: GiftState = {
  slots: [null, null, null],
  message: "",
  recipient: "",
  stage: "selecting",
};

export function giftReducer(state: GiftState, action: GiftAction): GiftState {
  switch (action.type) {
    case "ADD": {
      if (state.stage !== "selecting") return state;

      const index = state.slots.indexOf(null);
      if (index === -1) return state;

      const slots = [...state.slots] as GiftState["slots"];
      slots[index] = action.id;

      return { ...state, slots };
    }

    case "REMOVE": {
      if (state.stage !== "selecting") return state;

      if (
        !Number.isInteger(action.index) ||
        action.index < 0 ||
        action.index > 2
      ) {
        return state;
      }

      if (state.slots[action.index] === null) return state;

      const slots = [...state.slots] as GiftState["slots"];
      slots[action.index] = null;

      return { ...state, slots };
    }

    case "MESSAGE":
      return state.stage === "personalising"
        ? { ...state, message: action.value.slice(0, MAX_MESSAGE_LENGTH) }
        : state;

    case "RECIPIENT":
      return state.stage === "personalising"
        ? { ...state, recipient: action.value.slice(0, MAX_RECIPIENT_LENGTH) }
        : state;

    case "PERSONALISE":
      return state.stage === "selecting" && state.slots.every(Boolean)
        ? { ...state, stage: "personalising" }
        : state;

    case "WRAP":
      return state.stage === "personalising" && state.slots.every(Boolean)
        ? { ...state, stage: "wrapping" }
        : state;

    case "READY":
      return state.stage === "wrapping" ? { ...state, stage: "ready" } : state;

    case "ADDING":
      return state.stage === "ready" ? { ...state, stage: "adding" } : state;

    case "ADD_FAILED":
      return state.stage === "adding" ? { ...state, stage: "ready" } : state;

    case "EDIT":
      return state.stage !== "adding"
        ? { ...state, stage: "selecting" }
        : state;

    case "RESET":
      return initialGiftState;

    default:
      return state;
  }
}
