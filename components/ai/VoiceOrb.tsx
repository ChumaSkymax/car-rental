"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import type { VoiceState } from "./types";
import WaveBars from "./WaveBars";

interface VoiceOrbProps {
    state: VoiceState;
    /** Outer diameter of the orb in pixels. */
    size?: number;
    /** Live output amplitude (0–1) forwarded to the waveform; see `WaveBars`. */
    amplitude?: number;
}

/**
 * The central glowing voice sphere. Layers, from back to front:
 * breathing radial glow → outward ripples (listening) → rotating neon ring →
 * orbiting particles (thinking) → glass sphere holding the waveform.
 */
const VoiceOrb = ({ state, size = 200, amplitude }: VoiceOrbProps) => {
    const reduceMotion = useReducedMotion();
    const isListening = state === "listening";
    const isThinking = state === "thinking";
    const isSpeaking = state === "speaking";

    const sphere = size * 0.78;
    const ring = size * 0.85;

    return (
        <div
            className="relative flex items-center justify-center"
            style={{ width: size, height: size }}
        >
            {/* Breathing ambient glow */}
            <motion.div
                className="absolute inset-0 rounded-full"
                style={{
                    background:
                        "radial-gradient(circle, rgb(var(--agent-glow)/0.35) 0%, transparent 68%)",
                }}
                animate={
                    reduceMotion ? {} : { scale: [1, 1.12, 1], opacity: [0.55, 0.9, 0.55] }
                }
                transition={{
                    duration: isSpeaking ? 0.7 : 3.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            />

            {/* Ripple rings radiating outward while listening */}
            <AnimatePresence>
                {isListening &&
                    !reduceMotion &&
                    [0, 1, 2].map((i) => (
                        <motion.span
                            key={i}
                            className="absolute rounded-full border border-[var(--agent-accent)]"
                            style={{ width: sphere, height: sphere }}
                            initial={{ scale: 0.85, opacity: 0.55 }}
                            animate={{ scale: 1.55, opacity: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{
                                duration: 1.8,
                                repeat: Infinity,
                                delay: i * 0.6,
                                ease: "easeOut",
                            }}
                        />
                    ))}
            </AnimatePresence>

            {/* Rotating neon accent ring (revealed as a band behind the sphere) */}
            <motion.div
                className="absolute rounded-full"
                style={{
                    width: ring,
                    height: ring,
                    background:
                        "conic-gradient(from 0deg, transparent 0deg, rgb(var(--agent-glow)/0.9) 90deg, transparent 200deg, rgb(var(--agent-glow)/0.5) 300deg, transparent 360deg)",
                }}
                animate={reduceMotion ? {} : { rotate: 360 }}
                transition={{
                    duration: isThinking ? 3 : 9,
                    repeat: Infinity,
                    ease: "linear",
                }}
            />

            {/* Orbiting particles while thinking */}
            <AnimatePresence>
                {isThinking && !reduceMotion && (
                    <motion.div
                        className="absolute"
                        style={{ width: ring, height: ring }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1, rotate: 360 }}
                        exit={{ opacity: 0 }}
                        transition={{
                            rotate: { duration: 4, repeat: Infinity, ease: "linear" },
                            opacity: { duration: 0.3 },
                        }}
                    >
                        {[0, 1, 2, 3, 4, 5].map((i) => (
                            <span
                                key={i}
                                className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-[var(--agent-accent)] shadow-[0_0_8px_rgb(var(--agent-glow)/0.9)]"
                                style={{
                                    transform: `rotate(${i * 60}deg) translateY(-${ring / 2}px)`,
                                }}
                            />
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Glass sphere with the waveform inside */}
            <motion.div
                className="relative flex items-center justify-center overflow-hidden rounded-full border border-white/10 backdrop-blur-xl"
                style={{
                    width: sphere,
                    height: sphere,
                    background:
                        "radial-gradient(circle at 50% 28%, rgb(var(--agent-glow)/0.28), transparent 55%), radial-gradient(circle at 50% 120%, var(--agent-surface-1), var(--agent-surface-2))",
                    boxShadow:
                        "inset 0 1px 1px rgba(255,255,255,0.18), 0 0 60px rgb(var(--agent-glow)/0.28)",
                }}
                animate={
                    reduceMotion
                        ? {}
                        : isSpeaking
                            ? { scale: [1, 1.02, 0.99, 1.01, 1] }
                            : isListening
                                ? { scale: [1, 1.05, 1] }
                                : { scale: 1 }
                }
                transition={{
                    duration: isSpeaking ? 0.45 : 2.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            >
                {/* Top glass highlight */}
                <div className="pointer-events-none absolute inset-x-8 top-4 h-1/3 rounded-full bg-gradient-to-b from-white/25 to-transparent blur-md" />
                <WaveBars
                    state={state}
                    barCount={7}
                    amplitude={amplitude}
                    className="h-1/4 w-1/2"
                />
            </motion.div>
        </div>
    );
};

export default VoiceOrb;
