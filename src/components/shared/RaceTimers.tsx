"use client";

import { motion } from "framer-motion";
import { Timer, Zap } from "lucide-react";
import { useEffect, useState, useRef } from "react";

interface RaceTimersProps {
  fullRetrainTime: number | null; // ms
  sisaTime: number | null; // ms
  isRunning: boolean;
  onComplete?: () => void;
}

export default function RaceTimers({
  fullRetrainTime,
  sisaTime,
  isRunning,
}: RaceTimersProps) {
  const [fullProgress, setFullProgress] = useState(0);
  const [sisaProgress, setSisaProgress] = useState(0);
  const [displayFullTime, setDisplayFullTime] = useState(0);
  const [displaySisaTime, setDisplaySisaTime] = useState(0);
  const animFrameRef = useRef<number | undefined>(undefined);

  const speedup =
    fullRetrainTime && sisaTime && sisaTime > 0
      ? fullRetrainTime / sisaTime
      : null;

  useEffect(() => {
    if (!isRunning || !fullRetrainTime || !sisaTime) {
      if (!isRunning && fullRetrainTime && sisaTime) {
        setFullProgress(100);
        setSisaProgress(100);
        setDisplayFullTime(fullRetrainTime);
        setDisplaySisaTime(sisaTime);
      }
      return;
    }

    // Animate progress bars — scale visual duration for better viewing
    // but keep actual measured times for display
    const maxTime = Math.max(fullRetrainTime, sisaTime);
    const visualDuration = Math.max(1500, Math.min(maxTime * 50, 4000)); // 1.5s to 4s visual
    const startTime = performance.now();

    const animate = () => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(elapsed / visualDuration, 1);

      // SISA finishes proportionally earlier
      const sisaRatio = sisaTime / maxTime;
      const fullRatio = fullRetrainTime / maxTime;

      const sisaProg = Math.min(progress / sisaRatio, 1) * 100;
      const fullProg = Math.min(progress / fullRatio, 1) * 100;

      setSisaProgress(sisaProg);
      setFullProgress(fullProg);

      // Interpolate displayed times
      setDisplaySisaTime(Math.min(elapsed / visualDuration, 1) * sisaTime);
      setDisplayFullTime(
        Math.min(elapsed / visualDuration, 1) * fullRetrainTime
      );

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        setSisaProgress(100);
        setFullProgress(100);
        setDisplaySisaTime(sisaTime);
        setDisplayFullTime(fullRetrainTime);
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isRunning, fullRetrainTime, sisaTime]);

  // Reset when new race starts
  useEffect(() => {
    if (isRunning) {
      setFullProgress(0);
      setSisaProgress(0);
      setDisplayFullTime(0);
      setDisplaySisaTime(0);
    }
  }, [isRunning]);

  const hasResults = fullRetrainTime !== null && sisaTime !== null;

  return (
    <div className="rounded-[24px] p-6 glass">
      <div className="flex items-center gap-2 mb-5">
        <Timer className="h-5 w-5 text-[var(--blue-electric)]" />
        <h3 className="font-display font-semibold text-[var(--color-text)]">
          Balapan Kecepatan
        </h3>
      </div>

      <div className="space-y-5">
        {/* Full Retrain track */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-gray-400" />
              <span className="text-sm font-medium text-[var(--color-text-secondary)]">
                Full Retrain
              </span>
            </div>
            <span className="font-mono text-sm text-[var(--color-text-secondary)]">
              {hasResults ? `${displayFullTime.toFixed(2)}ms` : "—"}
            </span>
          </div>
          <div className="h-3 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gray-400"
              style={{ width: `${fullProgress}%` }}
              transition={{ ease: "linear" }}
            />
          </div>
        </div>

        {/* SISA track */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-[var(--blue-electric)]" />
              <span className="text-sm font-medium text-[var(--blue-electric)]">
                SISA Unlearning
              </span>
            </div>
            <span className="font-mono text-sm text-[var(--blue-electric)]">
              {hasResults ? `${displaySisaTime.toFixed(2)}ms` : "—"}
            </span>
          </div>
          <div className="h-3 rounded-full bg-blue-50 dark:bg-blue-900/20 overflow-hidden">
            <motion.div
              className="h-full rounded-full gradient-primary"
              style={{ width: `${sisaProgress}%` }}
              transition={{ ease: "linear" }}
            />
          </div>
        </div>
      </div>

      {/* Speedup result */}
      {speedup !== null && !isRunning && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6 flex items-center justify-center gap-3 p-4 rounded-[20px] bg-gradient-to-r from-[var(--blue-electric)]/10 to-[var(--blue-indigo)]/15 border border-[var(--blue-electric)]/25"
        >
          <Zap className="h-5 w-5 text-[var(--blue-electric)]" />
          <div className="text-center">
            <div className="font-mono text-2xl font-bold gradient-text">
              {speedup.toFixed(1)}×
            </div>
            <div className="text-xs text-[var(--color-text-secondary)]">
              {speedup >= 1 ? "lebih cepat" : "lebih lambat (worst-case)"}
            </div>
          </div>
          <div className="text-xs text-[var(--color-text-muted)] max-w-[140px]">
            {speedup >= 1
              ? "SISA hanya melatih ulang shard terdampak"
              : "Semua shard kena — overhead koordinasi"}
          </div>
        </motion.div>
      )}
    </div>
  );
}
