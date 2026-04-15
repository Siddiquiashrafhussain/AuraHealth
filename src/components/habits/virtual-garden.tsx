"use client";

import { motion } from "framer-motion";
import { GARDEN_STAGES } from "@/lib/constants";

interface VirtualGardenProps {
  completionPct: number;
}

export function VirtualGarden({ completionPct }: VirtualGardenProps) {
  const stage =
    GARDEN_STAGES.find(
      (s) => completionPct >= s.min && completionPct <= s.max
    ) || GARDEN_STAGES[0];

  const getGardenVisual = () => {
    if (completionPct >= 76) {
      return (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", bounce: 0.4, duration: 1 }}
          className="relative"
        >
          {/* Full tree with glow */}
          <div className="text-8xl animate-gentle-pulse filter drop-shadow-lg">
            🌲
          </div>
          {/* Particle effects */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute text-lg"
              initial={{ opacity: 0, y: 0 }}
              animate={{
                opacity: [0, 1, 0],
                y: [-20, -60],
                x: [0, (i % 2 === 0 ? 1 : -1) * (10 + i * 5)],
              }}
              transition={{
                duration: 2,
                delay: i * 0.3,
                repeat: Infinity,
                repeatDelay: 1,
              }}
              style={{
                left: `${40 + (i * 10 - 25)}%`,
                top: "20%",
              }}
            >
              ✨
            </motion.div>
          ))}
        </motion.div>
      );
    } else if (completionPct >= 51) {
      return (
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.3, duration: 0.8 }}
          className="text-7xl"
        >
          🌳
        </motion.div>
      );
    } else if (completionPct >= 26) {
      return (
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.3, duration: 0.8 }}
          className="text-6xl"
        >
          🌿
        </motion.div>
      );
    } else {
      return (
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.3, duration: 0.8 }}
          className="text-5xl"
        >
          🌱
        </motion.div>
      );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card rounded-2xl p-6 flex flex-col items-center justify-center relative overflow-hidden"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-glow/5 to-transparent" />

      {/* Ground */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-emerald-glow/10 to-transparent rounded-b-2xl" />

      <div className="relative z-10 flex flex-col items-center">
        <h3 className="font-semibold mb-6 text-sm text-muted-foreground uppercase tracking-wider">
          Your Wellness Garden
        </h3>

        <div className="mb-6">{getGardenVisual()}</div>

        <div className="text-center">
          <p className="text-lg font-bold gradient-text">{stage.label}</p>
          <p className="text-sm text-muted-foreground mt-1">
            {completionPct}% habits completed
          </p>
          {completionPct < 76 && (
            <p className="text-xs text-muted-foreground/60 mt-2">
              Complete more habits to grow your garden!
            </p>
          )}
          {completionPct >= 76 && (
            <p className="text-xs text-emerald-glow mt-2">
              🎉 Your garden is flourishing!
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
