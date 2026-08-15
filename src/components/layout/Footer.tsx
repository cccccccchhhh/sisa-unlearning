import { Database } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-col items-center justify-center text-center">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
              <Database className="h-4 w-4 text-white" />
            </div>
            <span className="font-display font-bold text-[var(--color-text)]">
              SISA Unlearning Studio
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
