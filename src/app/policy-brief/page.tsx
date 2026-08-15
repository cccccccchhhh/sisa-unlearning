"use client";

import { motion } from "framer-motion";
import { 
  FileText, ShieldCheck, TrendingUp, Cpu, Award, 
  BookOpen, HelpCircle, Activity, Globe, Scale 
} from "lucide-react";
import { getDatasetA, getDatasetB, getForgetQuality } from "@/lib/data";

export default function PolicyBrief() {
  const datasetA = getDatasetA();
  const datasetB = getDatasetB();
  const forgetQuality = getForgetQuality();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  } as const;

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
  } as const;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          <FileText className="h-3.5 w-3.5" />
          Rekomendasi Kebijakan (Policy Brief)
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--color-text)]">
          SISA untuk Kesehatan Digital Indonesia
        </h1>
        <p className="text-sm sm:text-base text-[var(--color-text-secondary)] leading-relaxed">
          Mengintegrasikan Kepatuhan Hukum Hak Penghapusan Data (Pasal 35 UU PDP No. 27/2022) dengan Efisiensi Arsitektur AI Kesehatan Nasional
        </p>
      </div>

      {/* Context: Indonesia Diabetes Crisis */}
      <div className="glass rounded-2xl border border-[var(--color-border)] p-6 bg-[var(--color-surface)] grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-display font-bold text-lg text-[var(--color-text)] flex items-center gap-2">
            <Activity className="h-5 w-5 text-red-500" />
            Latar Belakang: Krisis Diabetes &amp; AI Kesehatan
          </h2>
          <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
            Diabetes Melitus merupakan salah satu tantangan kesehatan terbesar di Indonesia. Menurut International Diabetes Federation (IDF) 2023, Indonesia memiliki lebih dari <strong>19.5 juta penderita diabetes</strong>, dan angka ini diproyeksikan melonjak hingga <strong>28.6 juta pada 2045</strong>. 
          </p>
          <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
            Sistem SatuSehat Kementerian Kesehatan dan BPJS Kesehatan secara agresif mengadopsi model prediktif berbasis Machine Learning untuk melakukan skrining diabetes sejak dini. Namun, tanpa mekanisme unlearning, model-model ini melanggar hak privasi subjek data jika ada pasien yang meminta datanya dihapus.
          </p>
        </div>
        <div className="bg-red-50 dark:bg-red-950/10 border border-red-100 dark:border-red-900/30 rounded-2xl p-5 flex flex-col justify-center text-center">
          <div className="font-mono text-3xl font-extrabold text-red-600 dark:text-red-400">19.5 Juta</div>
          <div className="text-xs font-bold text-[var(--color-text-secondary)] mt-1">Penderita Diabetes Indonesia (2023)</div>
          <div className="font-mono text-3xl font-extrabold text-red-600 dark:text-red-400 mt-4">28.6 Juta</div>
          <div className="text-xs font-bold text-[var(--color-text-secondary)] mt-1">Proyeksi Penderita pada Tahun 2045</div>
        </div>
      </div>

      {/* Concept Map: PDP to SISA */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-lg text-[var(--color-text)]">Peta Konsep: Regulasi PDP Ke Solusi SISA</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="border border-[var(--color-border)] rounded-2xl p-5 bg-[var(--color-surface)]">
            <div className="h-9 w-9 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-[var(--blue-electric)] flex items-center justify-center mb-3">
              <Scale className="h-4.5 w-4.5" />
            </div>
            <h4 className="font-bold text-sm mb-1.5 text-[var(--color-text)]">Pasal 35 (Right to Erasure)</h4>
            <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
              Pasien berhak meminta penghapusan datanya. SISA memastikan pengaruh data hilang secara matematis dari memori model, bukan hanya dari database.
            </p>
          </div>

          <div className="border border-[var(--color-border)] rounded-2xl p-5 bg-[var(--color-surface)]">
            <div className="h-9 w-9 rounded-lg bg-purple-50 dark:bg-purple-900/20 text-purple-500 flex items-center justify-center mb-3">
              <Cpu className="h-4.5 w-4.5" />
            </div>
            <h4 className="font-bold text-sm mb-1.5 text-[var(--color-text)]">Isolated Training</h4>
            <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
              Data dipartisi ke K shard yang independen. Pelatihan sub-model terisolasi satu sama lain agar kebocoran privasi antar shard terblokir.
            </p>
          </div>

          <div className="border border-[var(--color-border)] rounded-2xl p-5 bg-[var(--color-surface)]">
            <div className="h-9 w-9 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 flex items-center justify-center mb-3">
              <TrendingUp className="h-4.5 w-4.5" />
            </div>
            <h4 className="font-bold text-sm mb-1.5 text-[var(--color-text)]">Efisiensi Retraining</h4>
            <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
              Jika 1 pasien meminta erasure, hanya 1 shard yang dilatih ulang. Menghemat 90%+ biaya komputasi pada model skala nasional.
            </p>
          </div>

          <div className="border border-[var(--color-border)] rounded-2xl p-5 bg-[var(--color-surface)]">
            <div className="h-9 w-9 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-500 flex items-center justify-center mb-3">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <h4 className="font-bold text-sm mb-1.5 text-[var(--color-text)]">Ensemble Aggregation</h4>
            <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
              Prediksi gabungan merata-ratakan hasil sub-model. Menjamin ketahanan prediksi ensemble jika ada shard tunggal yang sedang offline/latih ulang.
            </p>
          </div>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="glass rounded-2xl border border-[var(--color-border)] p-6 bg-[var(--color-surface)] space-y-4">
        <h3 className="font-display font-bold text-base text-[var(--color-text)]">
          Tabel Komparasi Metode: Full Retrain vs SISA
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-xs font-semibold text-[var(--color-text-secondary)] uppercase bg-[var(--color-surface-alt)]">
                <th className="px-6 py-4">Metrik / Parameter</th>
                <th className="px-6 py-4">Full Retrain (Gold Standard)</th>
                <th className="px-6 py-4 text-[var(--blue-indigo)]">SISA Unlearning (K-Ensemble)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              <tr>
                <td className="px-6 py-3.5 font-medium">Kepatuhan Hukum (Pasal 35)</td>
                <td className="px-6 py-3.5 text-green-600 dark:text-green-400 font-semibold">Sempurna (Exact)</td>
                <td className="px-6 py-3.5 text-green-600 dark:text-green-400 font-semibold">Sempurna (Exact)</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-medium">Waktu Unlearning (Dataset A, n=10)</td>
                <td className="px-6 py-3.5 font-mono">0.0652 detik</td>
                <td className="px-6 py-3.5 font-mono text-[var(--blue-indigo)]">0.0289 detik (2.26× lebih cepat)</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-medium">Waktu Unlearning (Dataset B, n=1000)</td>
                <td className="px-6 py-3.5 font-mono">0.7460 detik</td>
                <td className="px-6 py-3.5 font-mono text-[var(--blue-indigo)]">0.0260 detik (28.7× lebih cepat)</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-medium">Rata-rata Retrain Shard</td>
                <td className="px-6 py-3.5">Semua data latih (100%)</td>
                <td className="px-6 py-3.5 text-[var(--blue-indigo)]">Hanya Shard Terdampak (2.5% - 25%)</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-medium">Konsistensi Label Diagnosa</td>
                <td className="px-6 py-3.5 font-mono">100.0%</td>
                <td className="px-6 py-3.5 font-mono text-[var(--blue-indigo)]">100.0% (Konsisten)</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-medium">Kompleksitas Komputasi</td>
                <td className="px-6 py-3.5 font-mono">O(N)</td>
                <td className="px-6 py-3.5 font-mono text-[var(--blue-indigo)]">O(N/K)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Key Findings Cards */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-lg text-[var(--color-text)]">Temuan Eksperimen Utama</h3>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {/* Card 1 */}
          <motion.div variants={cardVariants} className="border border-[var(--color-border)] rounded-2xl p-5 bg-[var(--color-surface)]">
            <h4 className="font-bold text-sm text-[var(--color-text)] flex items-center gap-2 mb-2">
              <Award className="h-4.5 w-4.5 text-[var(--blue-electric)]" />
              1. Akurasi Terjaga Tinggi (&gt;93%)
            </h4>
            <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
              Setelah proses unlearning dilakukan (n=10), akurasi model ensemble pada Dataset A hanya mengalami sedikit fluktuasi dari <strong>98.08%</strong> ke <strong>94.23%</strong>. Penurunan minor ini dapat diterima demi jaminan perlindungan data pasien yang mutlak.
            </p>
          </motion.div>

          {/* Card 2 - HIGHLIGHTED */}
          <motion.div 
            variants={cardVariants} 
            className="border-2 border-[var(--blue-electric)] rounded-2xl p-5 bg-gradient-to-br from-[var(--blue-electric)]/5 to-[var(--blue-indigo)]/5 shadow-md"
          >
            <h4 className="font-bold text-sm text-[var(--blue-indigo)] flex items-center gap-2 mb-2">
              <ShieldCheck className="h-4.5 w-4.5 text-[var(--blue-indigo)]" />
              2. 100% Konsistensi Label
            </h4>
            <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
              <strong>Temuan terkuat:</strong> pengujian unlearning membuktikan konsistensi keputusan klasifikasi (label consistency) tetap berada di angka <strong>100%</strong>. Artinya tidak ada satu pun diagnosa pasien lain yang berubah pasca-unlearning data target.
            </p>
          </motion.div>

          {/* Card 3 */}
          <motion.div variants={cardVariants} className="border border-[var(--color-border)] rounded-2xl p-5 bg-[var(--color-surface)]">
            <h4 className="font-bold text-sm text-[var(--color-text)] flex items-center gap-2 mb-2">
              <TrendingUp className="h-4.5 w-4.5 text-[var(--blue-electric)]" />
              3. Speedup 28.7× Skala Besar
            </h4>
            <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
              Pada Dataset B (Diabetes 130-US Hospitals, 101.766 baris, K=40), SISA memotong waktu retraining secara masif. Speedup meningkat seiring volume forget, mencapai efisiensi waktu hingga <strong>28.7 kali lebih cepat</strong> dibanding model baseline.
            </p>
          </motion.div>

          {/* Card 4 */}
          <motion.div variants={cardVariants} className="border border-[var(--color-border)] rounded-2xl p-5 bg-[var(--color-surface)]">
            <h4 className="font-bold text-sm text-[var(--color-text)] flex items-center gap-2 mb-2">
              <BookOpen className="h-4.5 w-4.5 text-[var(--blue-electric)]" />
              4. Rigoritas &amp; Kejujuran Worst-Case
            </h4>
            <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
              Eksperimen tidak menutupi bahwa pada dataset kecil (Dataset A) dengan skenario n &ge; 20 (worst-case forget tersebar), speedup SISA drop hingga 0.3×. Hal ini dilaporkan terbuka untuk menegaskan bahwa efisiensi SISA optimal pada skenario lokalisasi/skala besar.
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* Policy Recommendations */}
      <div className="glass rounded-2xl border-2 border-[var(--blue-indigo)] p-6 bg-gradient-to-r from-[var(--blue-indigo)]/5 to-[var(--blue-electric)]/5 relative overflow-hidden">
        <div className="relative z-10 space-y-4">
          <h3 className="font-display font-bold text-xl text-[var(--indigo-darkest)] dark:text-[var(--cyan-bright)] flex items-center gap-2">
            <Award className="h-6 w-6" />
            Rekomendasi Kebijakan AI Kesehatan Nasional
          </h3>
          <p className="text-sm text-[var(--color-text)] leading-relaxed font-medium">
            Agar Kementerian Kesehatan (SatuSehat) dan BPJS Kesehatan merekomendasikan metode **SISA (Sharded, Isolated, Sliced, Aggregated)** sebagai arsitektur referensi machine unlearning nasional untuk model AI prediktif yang mengolah data klinis masyarakat.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed text-[var(--color-text-secondary)]">
            <div className="p-3 bg-white/60 dark:bg-[var(--color-surface)]/60 rounded-xl">
              <strong>Mendukung SDG 3 (Kesehatan Baik &amp; Kesejahteraan):</strong> <br />
              Menjamin kepastian diagnosis AI prediktif yang tetap stabil tanpa membahayakan hak privasi pasien yang mengajukan pencabutan persetujuan rekam medis.
            </div>
            <div className="p-3 bg-white/60 dark:bg-[var(--color-surface)]/60 rounded-xl">
              <strong>Selaras Asta Cita Poin Ke-4:</strong> <br />
              Memperkuat penyelarasan teknologi nasional dengan hukum yang berlaku demi kemandirian digital berkeadilan dan beradab menuju Indonesia Emas 2045.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
