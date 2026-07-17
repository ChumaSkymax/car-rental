"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    Keyboard,
    LoaderCircle,
    Mic,
    MicOff,
    Minus,
    PhoneOff,
    Send,
    Sparkles,
    X,
} from "lucide-react";

import { stateLabel, type VoiceState } from "./types";
import VoiceOrb from "./VoiceOrb";
import WaveBars from "./WaveBars";
import { useVapi } from "@/app/hooks/useVapi";
import { getCurrentUser } from "@/actions/user.actions";

interface VoiceAgentWidgetProps {
    /** Header title; defaults to the assistant's product name. */
    title?: string;
}

/**
 * A persistent, futuristic AI voice widget for the bottom-right of every page.
 * Collapsed it is a glowing orb button; expanded it becomes a glass panel with a
 * live voice orb. The mic starts and ends a real Vapi call; the orb and label
 * follow the live `voiceState`, and the running transcript renders under it.
 */
const VoiceAgentWidget = ({ title = "DriveX AI Assistant" }: VoiceAgentWidgetProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [draft, setDraft] = useState("");
    const {
        voiceState,
        status,
        isActive,
        messages,
        interim,
        volume,
        isMuted,
        startCall,
        endCall,
        toggleMute,
        sendText,
    } = useVapi();

    const transcriptRef = useRef<HTMLDivElement>(null);

    // Keep the newest transcript turn in view as it arrives.
    useEffect(() => {
        const el = transcriptRef.current;
        if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }, [messages, interim]);

    // --- Demo mode ---------------------------------------------------------
    // When no assistant id is configured, tapping the mic runs a simulated
    // conversation so the orb + waves animate without a live Vapi call.
    const [demo, setDemo] = useState(false);
    const [demoState, setDemoState] = useState<VoiceState>("idle");
    const [demoVolume, setDemoVolume] = useState(0);

    useEffect(() => {
        if (!demo) return;

        // thinking → listening → (speaking ⇄ listening) with a fluctuating level
        setDemoState("thinking");
        const toListening = setTimeout(() => setDemoState("listening"), 1200);

        let speaking = false;
        const phase = setInterval(() => {
            speaking = !speaking;
            setDemoState(speaking ? "speaking" : "listening");
        }, 2600);

        const level = setInterval(() => {
            setDemoVolume(0.25 + Math.random() * 0.75);
        }, 130);

        return () => {
            clearTimeout(toListening);
            clearInterval(phase);
            clearInterval(level);
            setDemoVolume(0);
        };
    }, [demo]);

    const stopDemo = () => {
        setDemo(false);
        setDemoState("idle");
    };

    // The values the UI renders — demo overrides the live call values.
    const activeVoiceState = demo ? demoState : voiceState;
    const activeVolume = demo ? demoVolume : volume;
    const activeIsActive = demo || isActive;
    const activeStatus = demo ? "active" : status;

    const handleCall = async () => {
        const assistantId: string | undefined = process.env.NEXT_PUBLIC_VAPI_USER_ASSISTANT_ID;
        // No assistant configured → run the visual simulation instead.
        if (!assistantId) {
            setDemo(true);
            return;
        }

        // Inject who's signed in + today's date so the assistant's booking tools
        // work. `userId` MUST be the Mongo _id (what the booking actions look up),
        // not the better-auth session id — so we read it from getCurrentUser().
        // `currentDate` lets the assistant resolve "tomorrow", "next Friday", etc.
        const currentUser = await getCurrentUser();
        const now = new Date();
        const currentDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

        await startCall(assistantId, {
            variableValues: {
                userId: currentUser?._id ?? "",
                currentDate,
                // Greeting name — falls back to "there" so a signed-out or
                // nameless account never produces "Hey , welcome".
                customerName: currentUser?.name || "there",
            },
        });
    };

    const handleDisconnect = () => {
        if (demo) {
            stopDemo();
            return;
        }
        endCall();
    };

    const handleSend = () => {
        const text = draft.trim();
        if (!text) return;
        sendText(text);
        setDraft("");
    };

    const close = () => {
        if (demo) stopDemo();
        else if (isActive) endCall();
        setIsTyping(false);
        setDraft("");
        setIsOpen(false);
    };

    return (
        <div className="fixed bottom-5 right-5 z-[9999] sm:bottom-6 sm:right-6">
            <AnimatePresence mode="wait">
                {isOpen ? (
                    <motion.section
                        key="panel"
                        role="dialog"
                        aria-label={title}
                        initial={{ opacity: 0, scale: 0.9, y: 24 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 24 }}
                        transition={{ type: "spring", stiffness: 260, damping: 24 }}
                        style={{
                            background:
                                "linear-gradient(160deg, var(--agent-surface-1), var(--agent-surface-2))",
                            boxShadow:
                                "0 24px 80px rgba(0,0,0,0.55), 0 0 60px rgb(var(--agent-glow)/0.12)",
                        }}
                        className="flex h-[620px] max-h-[82vh] w-[92vw] max-w-[400px] flex-col overflow-hidden rounded-[28px] border border-white/10 backdrop-blur-2xl"
                    >
                        {/* Header */}
                        <header className="flex items-center gap-3 px-5 pt-5">
                            <span className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_50%_30%,rgb(var(--agent-glow)/0.4),transparent)] text-[var(--agent-accent)]">
                                <Sparkles className="h-5 w-5" />
                            </span>
                            <div className="min-w-0">
                                <p className="truncate font-semibold text-white">{title}</p>
                                <p className="flex items-center gap-1.5 text-sm text-white/50">
                                    <motion.span
                                        className="h-2 w-2 rounded-full bg-success"
                                        animate={{ opacity: [1, 0.4, 1] }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                    />
                                    Online
                                </p>
                            </div>
                            <div className="ml-auto flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    aria-label="Minimize assistant"
                                    className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white/60 transition hover:bg-white/10 hover:text-white"
                                >
                                    <Minus className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={close}
                                    aria-label="Close assistant"
                                    className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white/60 transition hover:bg-white/10 hover:text-white"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </header>

                        {/* Body */}
                        <div className="flex flex-1 flex-col items-center justify-center gap-6 overflow-hidden px-6 text-center">
                            <div>
                                <h2 className="text-2xl font-semibold text-white">
                                    Hello{" "}
                                    <motion.span
                                        className="inline-block"
                                        animate={{ rotate: [0, 18, -8, 18, 0] }}
                                        transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.5 }}
                                    >
                                        👋
                                    </motion.span>
                                </h2>
                                <p className="mt-1 text-white/50">How can I help you today?</p>
                            </div>

                            <VoiceOrb state={activeVoiceState} size={200} amplitude={activeVolume} />

                            <AnimatePresence mode="wait">
                                <motion.p
                                    key={activeVoiceState}
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    className="text-sm font-medium tracking-wide text-[var(--agent-accent)]"
                                >
                                    {stateLabel[activeVoiceState]}
                                </motion.p>
                            </AnimatePresence>

                            {/* Live transcript */}
                            {(messages.length > 0 || interim) && (
                                <div
                                    ref={transcriptRef}
                                    className="w-full max-h-40 space-y-2 overflow-y-auto rounded-2xl border border-white/10 bg-black/20 p-3 text-left"
                                >
                                    {messages.map((message) => (
                                        <p key={message.id} className="text-sm leading-relaxed text-white/85">
                                            <span className="mr-1.5 text-[10px] font-semibold uppercase tracking-wide text-white/40">
                                                {message.role === "user" ? "You" : "AI"}
                                            </span>
                                            {message.content}
                                        </p>
                                    ))}
                                    {interim && (
                                        <p className="text-sm italic leading-relaxed text-white/45">
                                            {interim}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="space-y-2.5 px-5 pb-6">
                            {/* Text-input row — inject a typed turn into the live call */}
                            <AnimatePresence>
                                {isTyping && isActive && (
                                    <motion.form
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 8 }}
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            handleSend();
                                        }}
                                        className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-1.5"
                                    >
                                        <input
                                            autoFocus
                                            value={draft}
                                            onChange={(e) => setDraft(e.target.value)}
                                            placeholder="Type your question…"
                                            aria-label="Type your question"
                                            className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none"
                                        />
                                        <button
                                            type="submit"
                                            disabled={!draft.trim()}
                                            aria-label="Send message"
                                            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--agent-accent)] text-white transition disabled:opacity-40"
                                        >
                                            <Send className="h-4 w-4" />
                                        </button>
                                    </motion.form>
                                )}
                            </AnimatePresence>

                            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-2.5">
                                <motion.button
                                    type="button"
                                    onClick={activeIsActive ? handleDisconnect : handleCall}
                                    disabled={activeStatus === "connecting"}
                                    whileTap={{ scale: 0.92 }}
                                    aria-label={activeIsActive ? "End call" : "Start call"}
                                    aria-pressed={activeIsActive}
                                    className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-white transition disabled:cursor-not-allowed disabled:opacity-80 ${activeVoiceState === "idle"
                                        ? "border border-white/10 bg-white/5 hover:bg-white/10"
                                        : "bg-[var(--agent-accent)] shadow-[0_0_24px_rgb(var(--agent-glow)/0.6)]"
                                        }`}
                                >
                                    {activeStatus === "connecting" ? (
                                        <LoaderCircle className="h-5 w-5 animate-spin" />
                                    ) : activeIsActive ? (
                                        <PhoneOff className="h-5 w-5" />
                                    ) : (
                                        <Mic className="h-5 w-5" />
                                    )}
                                </motion.button>
                                <div className="flex-1 text-left">
                                    <p className="text-sm font-medium text-white">
                                        {activeIsActive ? "Tap to end" : "Tap to speak"}
                                    </p>
                                    <p className="text-xs text-white/45">
                                        {activeStatus === "connecting" ? "Connecting…" : "or type your question"}
                                    </p>
                                </div>
                                {/* Mute toggle — only meaningful during a live call */}
                                {isActive && (
                                    <button
                                        type="button"
                                        onClick={toggleMute}
                                        aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
                                        aria-pressed={isMuted}
                                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/10 transition hover:bg-white/10 ${isMuted ? "text-[var(--agent-accent)]" : "text-white/60 hover:text-white"
                                            }`}
                                    >
                                        {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setIsTyping((v) => !v)}
                                    disabled={!isActive}
                                    aria-label="Type your question"
                                    aria-pressed={isTyping}
                                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/10 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 ${isTyping ? "text-[var(--agent-accent)]" : "text-white/60 hover:text-white"
                                        }`}
                                >
                                    <Keyboard className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    </motion.section>
                ) : (
                    <motion.button
                        key="orb"
                        type="button"
                        onClick={() => setIsOpen(true)}
                        aria-label="Open DriveX AI voice assistant"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        whileHover={{ scale: 1.06 }}
                        whileTap={{ scale: 0.94 }}
                        style={{
                            background:
                                "radial-gradient(circle at 50% 35%, rgb(var(--agent-glow)/0.4), var(--agent-surface-2))",
                        }}
                        className="relative grid h-[60px] w-[60px] cursor-pointer place-items-center rounded-full border border-white/15 shadow-[0_0_30px_rgb(var(--agent-glow)/0.5)] sm:h-[72px] sm:w-[72px]"
                    >
                        {/* Pulsing ring */}
                        <motion.span
                            className="pointer-events-none absolute inset-0 rounded-full"
                            animate={{
                                boxShadow: [
                                    "0 0 0 0 rgb(var(--agent-glow)/0.5)",
                                    "0 0 0 14px rgb(var(--agent-glow)/0)",
                                ],
                            }}
                            transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
                        />
                        <div className="h-5 w-7 sm:h-6 sm:w-8">
                            <WaveBars state={activeVoiceState} barCount={5} amplitude={activeVolume} />
                        </div>
                    </motion.button>
                )}
            </AnimatePresence>
        </div>
    );
};

export default VoiceAgentWidget;
