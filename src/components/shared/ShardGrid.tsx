"use client";

import { motion } from "framer-motion";
import { Loader2, Check, Database, AlertTriangle } from "lucide-react";

export type ShardState = "idle" | "training" | "retraining" | "done" | "affected";

export interface ShardData {
  id: number;
  state: ShardState;
  dataCount: number;
  forgetCount: number;
  trainTime?: number;
  label?: string;
}

interface ShardGridProps {
  shards: ShardData[];
  compact?: boolean;
  title?: string;
  subtitle?: string;
  highlightAffected?: boolean;
}

const stateConfig: Record<
  ShardState,
  {
    bg: string;
    border: string;
    text: string;
    icon: React.ElementType;
    label: string;
    animate: boolean;
  }
> = {
  idle: {
    bg: "bg-[var(--shard-retain)]",
    border: "border-[var(--shard-retain)]",
    text: "text-[var(--shard-retain-text)]",
    icon: Database,
    label: "Idle",
    animate: false,
  },
  training: {
    bg: "bg-[var(--shard-retraining-bg)]",
    border: "border-[var(--shard-retraining)]",
    text: "text-[var(--shard-retraining)]",
    icon: Loader2,
    label: "Training",
    animate: true,
  },
  retraining: {
    bg: "bg-[var(--shard-retraining-bg)]",
    border: "border-[var(--shard-retraining)]",
    text: "text-[var(--shard-retraining)]",
    icon: Loader2,
    label: "Retraining",
    animate: true,
  },
  done: {
    bg: "bg-[var(--shard-done-bg)]",
    border: "border-[var(--shard-done)]",
    text: "text-[var(--shard-done)]",
    icon: Check,
    label: "Terverifikasi",
    animate: false,
  },
  affected: {
    bg: "bg-amber-50 dark:bg-amber-900/20",
    border: "border-amber-400",
    text: "text-amber-600 dark:text-amber-400",
    icon: AlertTriangle,
    label: "Terdampak",
    animate: false,
  },
};

export default function ShardGrid({
  shards,
  compact = false,
  title,
  subtitle,
}: ShardGridProps) {
  const gridCols =
    shards.length <= 4
      ? "grid-cols-2 sm:grid-cols-4"
      : shards.length <= 6
      ? "grid-cols-3 sm:grid-cols-6"
      : shards.length <= 8
      ? "grid-cols-4 sm:grid-cols-4 lg:grid-cols-8"
      : "grid-cols-4 sm:grid-cols-5 lg:grid-cols-10";

  return (
    <div>
      {(title || subtitle) && (
        <div className="mb-4">
          {title && (
            <h3 className="font-display font-semibold text-[var(--color-text)] text-base">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      )}

      <div className={`grid ${gridCols} gap-3`}>
        {shards.map((shard, index) => {
          const config = stateConfig[shard.state];
          const Icon = config.icon;

          return (
            <motion.div
              key={shard.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{
                opacity: 1,
                scale: 1,
                ...(shard.state === "retraining" || shard.state === "training"
                  ? {}
                  : {}),
              }}
              transition={{
                duration: 0.3,
                delay: index * 0.05,
              }}
              className={`
                relative rounded-[20px] border-2 transition-all duration-300
                ${config.border} ${config.bg}
                ${compact ? "p-3" : "p-4"}
                ${
                  shard.state === "retraining" || shard.state === "training"
                    ? "animate-pulse-shard shadow-lg"
                    : ""
                }
                ${shard.state === "done" ? "shadow-md" : ""}
              `}
              role="status"
              aria-label={`Shard ${shard.id}: ${config.label}, ${shard.dataCount} data${
                shard.forgetCount > 0
                  ? `, ${shard.forgetCount} data dihapus`
                  : ""
              }`}
            >
              {/* Shimmer overlay for active states */}
              {(shard.state === "retraining" || shard.state === "training") && (
                <div className="absolute inset-0 rounded-[20px] animate-shimmer overflow-hidden" />
              )}

              <div className="relative z-10">
                {/* Header */}
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`font-mono text-xs font-semibold ${config.text}`}
                  >
                    S-{shard.id}
                  </span>
                  <Icon
                    className={`h-4 w-4 ${config.text} ${
                      shard.state === "retraining" || shard.state === "training"
                        ? "animate-spin-slow"
                        : ""
                    }`}
                  />
                </div>

                {/* Data count */}
                <div
                  className={`font-mono text-lg font-bold ${config.text} ${
                    compact ? "text-sm" : ""
                  }`}
                >
                  {shard.dataCount}
                </div>
                <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  rekaman
                </div>

                {/* Forget indicator */}
                {shard.forgetCount > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2 flex items-center gap-1"
                  >
                    <div className="h-1.5 w-1.5 rounded-full bg-red-400" />
                    <span className="text-xs text-red-500 dark:text-red-400 font-medium">
                      {shard.forgetCount} hapus
                    </span>
                  </motion.div>
                )}

                {/* Train time */}
                {shard.trainTime !== undefined && shard.state === "done" && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-2 font-mono text-xs text-[var(--shard-done)]"
                  >
                    {shard.trainTime.toFixed(1)}ms
                  </motion.div>
                )}

                {/* State label */}
                <div
                  className={`mt-2 text-xs font-medium ${config.text} flex items-center gap-1`}
                >
                  <div
                    className={`h-1.5 w-1.5 rounded-full ${
                      shard.state === "idle"
                        ? "bg-gray-400"
                        : shard.state === "retraining" ||
                          shard.state === "training"
                        ? "bg-[var(--shard-retraining)]"
                        : shard.state === "done"
                        ? "bg-[var(--shard-done)]"
                        : "bg-amber-400"
                    }`}
                  />
                  {config.label}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[var(--color-text-muted)]">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded bg-[var(--shard-retain)]" />
          Idle
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded bg-[var(--shard-retraining)]" />
          Retraining
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded bg-[var(--shard-done)]" />
          Terverifikasi
        </div>
      </div>
    </div>
  );
}
