"use client";

import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: LucideIcon;
  trend?: "up" | "down" | "neutral";
  trendLabel?: string;
  highlight?: boolean;
  delay?: number;
  className?: string;
}

export default function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  trend,
  trendLabel,
  highlight = false,
  delay = 0,
  className = "",
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={`
        relative rounded-[24px] p-5 transition-all duration-300 glass
        ${
          highlight
            ? "border-[var(--blue-electric)]/40 bg-gradient-to-br from-[var(--blue-electric)]/10 to-[var(--blue-indigo)]/15 shadow-lg hover:shadow-xl"
            : "hover:border-[var(--blue-electric)]/30 hover:shadow-md"
        }
        ${className}
      `}
    >
      {/* Icon */}
      {Icon && (
        <div
          className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${
            highlight
              ? "gradient-primary text-white"
              : "bg-[var(--color-surface-alt)] text-[var(--blue-electric)]"
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
      )}

      {/* Label */}
      <div className="text-sm text-[var(--color-text-secondary)] mb-1">
        {label}
      </div>

      {/* Value */}
      <div className="flex items-baseline gap-1.5">
        <span
          className={`stat-number text-2xl font-bold ${
            highlight ? "gradient-text" : "text-[var(--color-text)]"
          }`}
        >
          {value}
        </span>
        {unit && (
          <span className="text-sm text-[var(--color-text-muted)]">{unit}</span>
        )}
      </div>

      {/* Trend */}
      {trend && trendLabel && (
        <div className="mt-2 flex items-center gap-1">
          <div
            className={`h-1.5 w-1.5 rounded-full ${
              trend === "up"
                ? "bg-green-500"
                : trend === "down"
                ? "bg-red-500"
                : "bg-gray-400"
            }`}
          />
          <span
            className={`text-xs font-medium ${
              trend === "up"
                ? "text-green-600 dark:text-green-400"
                : trend === "down"
                ? "text-red-600 dark:text-red-400"
                : "text-[var(--color-text-muted)]"
            }`}
          >
            {trendLabel}
          </span>
        </div>
      )}

      {/* Highlight glow */}
      {highlight && (
        <div className="absolute -inset-px rounded-[24px] bg-gradient-to-r from-[var(--cyan-bright)]/20 via-transparent to-[var(--blue-indigo)]/20 pointer-events-none" />
      )}
    </motion.div>
  );
}
