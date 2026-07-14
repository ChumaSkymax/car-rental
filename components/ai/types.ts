export type VoiceState = "idle" | "listening" | "thinking" | "speaking";

// Human-readable status shown beneath the orb for each state

export const stateLabel: Record<VoiceState, string> = {
  idle: "Tap to speak",
  listening: "Listening...",
  thinking: "Thinking...",
  speaking: "Speaking...",
};

// Demo cycle order used when the mic button is tapped

export const stateOrder: VoiceState[] = [
  "idle",
  "listening",
  "thinking",
  "speaking",
];
