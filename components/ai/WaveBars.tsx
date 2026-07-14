"use client";

import { motion, useReducedMotion } from "framer-motion";

import type { VoiceState } from "./types";

interface WaveBarsProps {
    state: VoiceState;
    /** Number of bars to render; odd counts read best (symmetric center peak). */
    barCount?: number;
    /**
     * Live output amplitude (0–1) from Vapi's `volume-level`. When provided it
     * scales the bar peaks so the waveform reacts to the real voice; omit it to
     * keep the purely time-based idle animation.
     */
    amplitude?: number;
    className?: string;
}

/**
 * Per-state motion profile: the [rest, peak] scaleY range each bar breathes
 * between, and how fast it cycles. Faster + taller = more energetic voice.
 */
const profile: Record<VoiceState, { range: [number, number]; duration: number }> = {
    idle: { range: [0.3, 0.55], duration: 1.6 },
    listening: { range: [0.25, 1], duration: 0.5 },
    thinking: { range: [0.35, 0.5], duration: 1 },
    speaking: { range: [0.2, 1], duration: 0.32 },
};

/**
 * A row of animated waveform bars. Bars near the center peak higher than the
 * edges so the group reads as a single voice signal rather than an equalizer.
 */
const WaveBars = ({
    state,
    barCount = 5,
    amplitude,
    className = "",
}: WaveBarsProps) => {
    const reduceMotion = useReducedMotion();
    const { range, duration } = profile[state];
    const center = (barCount - 1) / 2;
    // A live signal nudges the peaks up/down around the state's baseline; without
    // one (amplitude undefined) `boost` is 1 and the animation is unchanged.
    const boost =
        amplitude == null ? 1 : 0.7 + Math.min(Math.max(amplitude, 0), 1) * 0.6;

    return (
        <div
            className={`flex h-full w-full items-center justify-center gap-[3px] ${className}`}
            aria-hidden="true"
        >
            {Array.from({ length: barCount }).map((_, i) => {
                const falloff = 1 - Math.abs(i - center) / (center + 1);
                const peak = range[1] * (0.55 + 0.45 * falloff) * boost;
                const rest = range[0];

                return (
                    <motion.span
                        key={i}
                        className="block h-full w-[3px] rounded-full bg-[var(--agent-accent)] shadow-[0_0_8px_rgb(var(--agent-glow)/0.7)]"
                        style={{ transformOrigin: "center" }}
                        animate={
                            reduceMotion
                                ? { scaleY: (rest + peak) / 2 }
                                : { scaleY: [rest, peak, rest] }
                        }
                        transition={
                            reduceMotion
                                ? undefined
                                : {
                                    duration,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                    delay: (i * duration) / (barCount * 2),
                                }
                        }
                    />
                );
            })}
        </div>
    );
};

export default WaveBars;
