import { vapi } from "@/lib/vapi.sdk";
import type { VoiceState } from "@/components/ai/types";
import { useEffect, useRef, useState } from "react";

export type CallStatus = "idle" | "connecting" | "active" | "finished";

interface SavedMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
}

interface TranscriptMessage {
  type: "transcript";
  transcriptType: "partial" | "final";
  role: SavedMessage["role"];
  transcript: string;
}

const isTranscript = (message: unknown): message is TranscriptMessage => {
  const m = message as Partial<TranscriptMessage>;
  return m?.type === "transcript" && typeof m?.transcriptType === "string";
};

// Derive args tyoe from the SDK methods- those types aren't exported the package entry
type StartArgs = Parameters<typeof vapi.start>;
type SendArgs = Parameters<typeof vapi.send>[0];

const newID = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 10);

const toVoiceState = (status: CallStatus, isSpeaking: boolean): VoiceState => {
  if (status === "connecting") return "thinking";
  if (status === "active") return isSpeaking ? "speaking" : "listening";
  return "idle";
};

export const useVapi = () => {
  const [status, setStatus] = useState<CallStatus>("idle");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState<SavedMessage[]>([]);
  /** Latest not-yet-final transcript, shown as a live caption; cleared on final. */
  const [interim, setInterim] = useState<string | null>("");
  /** Assistant output amplitude (0–1) from `volume-level`, driving the waveform. */
  const [volume, setVolume] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const statusRef = useRef(status);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    const onCallStart = () => setStatus("active");
    const resetCall = () => {
      setIsSpeaking(false);
      setVolume(0);
      setInterim("");
      setIsMuted(false);
    };

    const onCallEnd = () => {
      setStatus("finished");
      resetCall();
    };

    const onSpeechStart = () => setIsSpeaking(true);
    const onSpeechEnd = () => setIsSpeaking(false);

    const onVolume = (level: number) => {
      setVolume(typeof level === "number" ? level : 0);
    };

    const onMessage = (message: unknown) => {
      // TEMP diagnostic: surface why a call ended (endedReason) in the browser
      // console. Remove once the call-ending issue is resolved.
      const m = message as any;
      if (m?.type === "end-of-call-report" || m?.type === "status-update") {
        console.log("[Vapi]", m.type, "endedReason:", m.endedReason, m);
      }

      if (!isTranscript(message)) return;
      if (message.transcriptType === "final") {
        setMessages((prev) => [
          ...prev,
          {
            id: newID(),
            role: message.role,
            content: message.transcript,
          },
        ]);
        setInterim("");
      } else {
        setInterim(message.transcript);
      }
    };

    const onError = (err: unknown) => {
      const e = err as { error?: { message?: unknown }; message?: unknown };
      // Surface Vapi's nested cause — the top-level object collapses in the console.
      console.error("Vapi error:", e?.error?.message ?? e?.message ?? err, err);
      // Terminal-state rule: an error before the call goes active never happened
      // (→ idle); an error during a live call ends it (→ finished).
      setStatus((prev) => (prev === "connecting" ? "idle" : "finished"));
      resetCall();
    };

    vapi.on("call-start", onCallStart);
    vapi.on("call-end", onCallEnd);
    vapi.on("speech-start", onSpeechStart);
    vapi.on("speech-end", onSpeechEnd);
    vapi.on("volume-level", onVolume);
    vapi.on("message", onMessage);
    vapi.on("error", onError);

    return () => {
      vapi.off("call-start", onCallStart);
      vapi.off("call-end", onCallEnd);
      vapi.off("speech-start", onSpeechStart);
      vapi.off("speech-end", onSpeechEnd);
      vapi.off("volume-level", onVolume);
      vapi.off("message", onMessage);
      vapi.off("error", onError);

      if (
        statusRef.current === "connecting" ||
        statusRef.current === "active"
      ) {
        vapi.stop();
      }
    };
  }, []);

  const startCall = async (
    assistant: NonNullable<StartArgs[0]>,
    assistantOverrides?: StartArgs[1],
  ) => {
    // Each call is a fresh conversation — clear the previous transcript.
    setMessages([]);
    setInterim("");
    setVolume(0);
    setStatus("connecting");
    try {
      await vapi.start(assistant, assistantOverrides);
    } catch (error) {
      console.error("Failed to start Vapi call:", error);
      setStatus("idle");
    }
  };

  const endCall = async () => {
    await vapi.stop();
  };

  // **Flip the mic mute state, keeping the SDK as the source of truth.
  const toggleMute = () => {
    const next = !vapi.isMuted();
    vapi.setMuted(next);
    setIsMuted(next);
  };

  /** Inject a typed user turn into the live conversation and show it optimistically. */
  const sendText = (content: string) => {
    const trimmed = content.trim();
    if (!trimmed || (status !== "active" && status !== "connecting")) return;
    vapi.send({
      type: "add-message",
      message: { role: "user", content: trimmed },
    } as SendArgs);
    setMessages((prev) => [
      ...prev,
      { id: newID(), role: "user", content: trimmed },
    ]);
  };
  return {
    status,
    /** Derived conversational phase the widget renders (`VoiceState`). */
    voiceState: toVoiceState(status, isSpeaking),
    /** True while a call is connecting or in progress. */
    isActive: status === "connecting" || status === "active",
    /** Finalized transcript turns, oldest first. */
    messages,
    /** Live, not-yet-final transcript caption (empty when there is none). */
    interim,
    /** Assistant output amplitude (0–1) for volume-reactive visuals. */
    volume,
    /** Whether the microphone is currently muted. */
    isMuted,
    startCall,
    endCall,
    toggleMute,
    sendText,
  };
};
