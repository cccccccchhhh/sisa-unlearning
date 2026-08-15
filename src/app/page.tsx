"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Shield, Cpu, FileText, ArrowRight, ShieldAlert } from "lucide-react";

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  } as const;

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
  } as const;

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Background Gradient Orbs */}
      <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-[var(--blue-electric)]/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-[var(--cyan-bright)]/10 blur-[120px] pointer-events-none" />

      {/* Hero Section */}
      <div className="relative mx-auto max-w-7xl px-4 pt-20 pb-16 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--blue-indigo)]/8 border border-[var(--blue-indigo)]/15 text-xs font-semibold text-[var(--blue-indigo)] dark:text-[var(--cyan-bright)] mb-6"
        >
          <ShieldAlert className="h-4 w-4" />
          <span>UU PDP No. 27 Tahun 2022 Pasal 35 Compliance</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[var(--color-text)] mb-6"
        >
          Melindungi Privasi Pasien dengan <br />
          <span className="gradient-text">SISA Machine Unlearning</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mx-auto max-w-2xl text-base sm:text-lg text-[var(--color-text-secondary)] leading-relaxed mb-10"
        >
          Diabetes memengaruhi jutaan jiwa di Indonesia. Ketika pasien meminta data mereka dihapus (right to erasure), menghapus dari database saja tidak cukup. Temukan bagaimana arsitektur <strong>SISA (Sharded, Isolated, Sliced, Aggregated)</strong> secara instan menghapus memori model tanpa melatih ulang dari nol.
        </motion.p>

        {/* Stats Summary */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mx-auto max-w-4xl grid grid-cols-1 sm:grid-cols-3 gap-4 mb-16"
        >
          <div className="glass rounded-[28px] p-6 text-center shadow-md">
            <div className="font-mono text-3xl font-extrabold text-[var(--blue-indigo)] dark:text-[var(--cyan-bright)]">28.7×</div>
            <div className="text-xs font-semibold text-[var(--color-text-secondary)] mt-1.5">Speedup Maksimum (Dataset B)</div>
          </div>
          <div className="glass rounded-[28px] p-6 text-center shadow-md">
            <div className="font-mono text-3xl font-extrabold text-[var(--shard-done)]">100.0%</div>
            <div className="text-xs font-semibold text-[var(--color-text-secondary)] mt-1.5">Konsistensi Label Terjaga</div>
          </div>
          <div className="glass rounded-[28px] p-6 text-center shadow-md">
            <div className="font-mono text-3xl font-extrabold text-[var(--blue-mid)]">&lt;0.03 detik</div>
            <div className="text-xs font-semibold text-[var(--color-text-secondary)] mt-1.5">Waktu Unlearning Live</div>
          </div>
        </motion.div>
      </div>

      {/* Main Feature Cards Grid */}
      <div className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {/* Card 1: Patient Console */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col h-full rounded-[28px] p-6 shadow-md hover:shadow-xl hover:translate-y-[-4px] transition-all duration-300 group glass"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-blue-50 dark:bg-blue-900/20 text-[var(--blue-electric)] mb-5 group-hover:scale-110 transition-transform">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-[var(--color-text)] mb-2">
              Ruang 1: Patient Console
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed flex-grow mb-6">
              Simulasi portal pasien bergaya SatuSehat. Klik hapus data klinis pasien, dan saksikan proses unlearning berjalan seketika hanya pada shard data yang memuat record pasien tersebut.
            </p>
            <Link
              href="/patient-console"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[var(--blue-electric)] text-white hover:bg-[var(--blue-indigo)] font-semibold text-sm transition-colors"
            >
              Masuk Portal Pasien
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          {/* Card 2: Audit Privasi */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col h-full rounded-[28px] p-6 shadow-md hover:shadow-xl hover:translate-y-[-4px] transition-all duration-300 group glass"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-purple-50 dark:bg-purple-900/20 text-purple-500 mb-5 group-hover:scale-110 transition-transform">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-[var(--color-text)] mb-2">
              Ruang 2: Audit Privasi &amp; Faskes
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed flex-grow mb-6">
              Sertifikasi rekam medis &amp; uji simulasi kebocoran data. Lakukan audit kepatuhan fungsional UU PDP, pantau penghematan emisi karbon Green AI, dan simulasi serangan siber (MIA).
            </p>
            <Link
              href="/mechanism-lab"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[var(--blue-electric)] text-white hover:bg-[var(--blue-indigo)] font-semibold text-sm transition-colors"
            >
              Masuk Lab Audit
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          {/* Card 3: Policy Brief */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col h-full rounded-[28px] p-6 shadow-md hover:shadow-xl hover:translate-y-[-4px] transition-all duration-300 group sm:col-span-2 lg:col-span-1 glass"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 mb-5 group-hover:scale-110 transition-transform">
              <FileText className="h-6 w-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-[var(--color-text)] mb-2">
              Ruang 3: Policy Brief
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed flex-grow mb-6">
              Hasil pengamatan dan kesimpulan riset untuk pembuat kebijakan. Menghubungkan pembuktian matematis SISA dengan kepatuhan hukum Pasal 35 UU PDP demi AI kesehatan yang beretika.
            </p>
            <Link
              href="/policy-brief"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[var(--blue-electric)] text-white hover:bg-[var(--blue-indigo)] font-semibold text-sm transition-colors"
            >
              Baca Rekomendasi
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
