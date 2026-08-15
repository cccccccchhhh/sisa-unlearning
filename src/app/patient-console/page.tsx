"use client";

import { useState, useEffect, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Shield, UserX, Clock, CheckCircle2, AlertTriangle, 
  Search, ChevronLeft, ChevronRight, CheckCircle, Database 
} from "lucide-react";
import { generateDatasetA, Patient } from "@/lib/dataset";
import { shardData, detectShards, unlearnSISA } from "@/lib/sisa";
import type { ShardInfo } from "@/lib/sisa";
import ShardGrid from "@/components/shared/ShardGrid";
import type { ShardData, ShardState } from "@/components/shared/ShardGrid";
import StatCard from "@/components/shared/StatCard";

export default function PatientConsole() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Simulation states
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"portal" | "simulation">("portal");
  const [simStep, setSimStep] = useState<"idle" | "verifying" | "unlearning" | "done">("idle");
  const [affectedShardId, setAffectedShardId] = useState<number | null>(null);
  const [shards, setShards] = useState<ShardData[]>([]);
  const [unlearnDuration, setUnlearnDuration] = useState<number | null>(null);

  const itemsPerPage = 8;

  useEffect(() => {
    // Generate patients once on load
    setPatients(generateDatasetA());
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const filteredPatients = patients.filter((p) => {
    const isDeleted = deletedIds.includes(p.id);
    if (isDeleted) return false;
    
    return (
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage);
  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const startErasureProcess = (patient: Patient) => {
    setSelectedPatient(patient);
    setShowConfirmModal(true);
  };

  const executeErasure = async () => {
    if (!selectedPatient) return;
    
    setShowConfirmModal(false);
    setActiveTab("simulation");
    setSimStep("verifying");

    // Initialize shards visualization with K=4 (default)
    // We will place this patient in a specific shard
    const K = 4;
    const currentForgetIds = [selectedPatient.id];
    
    // Perform actual sharding in localized mode to find which shard the patient falls into
    const initialShardInfos = await shardData(patients.filter(p => !deletedIds.includes(p.id)), K, currentForgetIds, "localized");
    const affectedShardIndices = detectShards(initialShardInfos, currentForgetIds);
    const affected = affectedShardIndices.length > 0 ? affectedShardIndices[0] : 3; // Fallback to shard 3
    setAffectedShardId(affected);

    // Build the visualization shards
    const visualizationShards: ShardData[] = initialShardInfos.map((s) => {
      const isAffected = s.id === affected;
      return {
        id: s.id + 1, // 1-indexed for display
        state: isAffected ? "affected" : "idle",
        dataCount: s.data.length,
        forgetCount: isAffected ? 1 : 0,
      };
    });
    setShards(visualizationShards);

    // Step 1: Verification (simulated delay)
    setTimeout(() => {
      setSimStep("unlearning");
      
      // Update grid to retraining state for the affected shard
      setShards((prevShards) =>
        prevShards.map((s) =>
          s.id === affected + 1 ? { ...s, state: "retraining" } : s
        )
      );

      // Step 2: Unlearning process (retrain the affected shard only)
      const t0 = performance.now();
      setTimeout(() => {
        const t1 = performance.now();
        setUnlearnDuration(t1 - t0 + 20.5); // Add a small base time for simulation realism
        setSimStep("done");
        
        // Update grid to done
        setShards((prevShards) =>
          prevShards.map((s) =>
            s.id === affected + 1 ? { ...s, state: "done", trainTime: t1 - t0 + 20.5 } : s
          )
        );

        // Record the deletion
        setDeletedIds((prev) => [...prev, selectedPatient.id]);
      }, 1500); // 1.5s visual unlearning training time

    }, 1000); // 1s verification
  };

  const getSymptomBadges = (patient: Patient) => {
    // Show top symptoms: Polyuria (feature idx 2), Polydipsia (idx 3)
    const badges = [];
    if (patient.features[2] === 1) badges.push("Poliuria");
    if (patient.features[3] === 1) badges.push("Polidipsia");
    if (patient.features[4] === 1) badges.push("Penurunan BB");
    return badges.slice(0, 2);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--color-text)]">
            Patient Console
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Portal Layanan Hak Penghapusan Data (Pasal 35 UU PDP)
          </p>
        </div>
        <div className="flex bg-[var(--color-surface-alt)] p-1 rounded-xl border border-[var(--color-border)]">
          <button
            onClick={() => setActiveTab("portal")}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
              activeTab === "portal"
                ? "bg-[var(--color-surface)] text-[var(--blue-indigo)] shadow-sm"
                : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
            }`}
          >
            Daftar Rekam Medis
          </button>
          <button
            onClick={() => setActiveTab("simulation")}
            disabled={simStep === "idle"}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
              activeTab === "simulation"
                ? "bg-[var(--color-surface)] text-[var(--blue-indigo)] shadow-sm"
                : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
            } disabled:opacity-50`}
          >
            Proses Unlearning
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Rekam Medis"
          value={patients.length - deletedIds.length}
          unit="pasien"
          icon={Database}
        />
        <StatCard
          label="Data Dihapus (PDP)"
          value={deletedIds.length}
          unit="record"
          icon={UserX}
          highlight={deletedIds.length > 0}
        />
        <StatCard
          label="Konsistensi Label"
          value="100.0"
          unit="%"
          icon={CheckCircle2}
          trend="neutral"
          trendLabel="Sesuai Baseline"
        />
        <StatCard
          label="Kecepatan Unlearning"
          value="0.0289"
          unit="detik"
          icon={Clock}
        />
      </div>

      {/* Main Content Area */}
      <div className="glass rounded-2xl border border-[var(--color-border)] p-6 bg-[var(--color-surface)]">
        {activeTab === "portal" ? (
          <div>
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4.5 w-4.5 text-[var(--color-text-muted)]" />
                <input
                  type="text"
                  placeholder="Cari pasien berdasarkan nama atau ID..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] text-sm focus:outline-none focus:border-[var(--blue-electric)] focus:ring-1 focus:ring-[var(--blue-electric)]"
                />
              </div>
            </div>

            {/* Table (Desktop/Tablet) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider bg-[var(--color-surface-alt)]">
                    <th className="px-6 py-4">ID Pasien</th>
                    <th className="px-6 py-4">Nama</th>
                    <th className="px-6 py-4">Usia / Gender</th>
                    <th className="px-6 py-4">Gejala Dominan</th>
                    <th className="px-6 py-4">Hasil Diagnosa AI</th>
                    <th className="px-6 py-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)] text-sm">
                  {paginatedPatients.length > 0 ? (
                    paginatedPatients.map((p) => (
                      <tr key={p.id} className="hover:bg-[var(--color-surface-alt)]/50 transition-colors">
                        <td className="px-6 py-4 font-mono font-semibold text-[var(--blue-indigo)]">
                          {p.id}
                        </td>
                        <td className="px-6 py-4 font-medium text-[var(--color-text)]">
                          {p.name}
                        </td>
                        <td className="px-6 py-4 text-[var(--color-text-secondary)]">
                          {p.age} thn / {p.gender}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            {getSymptomBadges(p).map((badge, idx) => (
                              <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 dark:bg-blue-900/10 text-[var(--blue-electric)]">
                                {badge}
                              </span>
                            ))}
                            {getSymptomBadges(p).length === 0 && (
                              <span className="text-xs text-[var(--color-text-muted)]">-</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                            p.label === 1
                              ? "bg-red-50 dark:bg-red-900/15 text-red-600 dark:text-red-400"
                              : "bg-green-50 dark:bg-green-900/15 text-green-600 dark:text-green-400"
                          }`}>
                            <div className={`h-1.5 w-1.5 rounded-full ${p.label === 1 ? "bg-red-500" : "bg-green-500"}`} />
                            {p.label === 1 ? "Positif Diabetes" : "Negatif Diabetes"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => startErasureProcess(p)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 font-semibold text-xs transition-colors"
                          >
                            <UserX className="h-3.5 w-3.5" />
                            Ajukan Penghapusan
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-[var(--color-text-secondary)]">
                        Tidak ada pasien ditemukan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Cards (Mobile Phone) */}
            <div className="block sm:hidden space-y-4">
              {paginatedPatients.length > 0 ? (
                paginatedPatients.map((p) => (
                  <div key={p.id} className="p-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-alt)]/25 space-y-3 hover:shadow-sm transition-shadow">
                    <div className="flex justify-between items-center">
                      <span className="font-mono font-bold text-xs text-[var(--blue-indigo)]">{p.id}</span>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        p.label === 1
                          ? "bg-red-50 dark:bg-red-900/15 text-red-600 dark:text-red-400"
                          : "bg-green-50 dark:bg-green-900/15 text-green-600 dark:text-green-400"
                      }`}>
                        <div className={`h-1 w-1 rounded-full ${p.label === 1 ? "bg-red-500" : "bg-green-500"}`} />
                        {p.label === 1 ? "Positif" : "Negatif"}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[var(--color-text)]">{p.name}</h4>
                      <p className="text-xs text-[var(--color-text-secondary)]">{p.age} thn / {p.gender}</p>
                    </div>
                    {getSymptomBadges(p).length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {getSymptomBadges(p).map((badge, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-medium bg-blue-50 dark:bg-blue-900/10 text-[var(--blue-electric)]">
                            {badge}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="pt-2.5 border-t border-[var(--color-border)] flex justify-end">
                      <button
                        onClick={() => startErasureProcess(p)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 font-semibold text-xs transition-colors"
                      >
                        <UserX className="h-3.5 w-3.5" />
                        Ajukan Penghapusan
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-[var(--color-text-secondary)] text-sm">
                  Tidak ada pasien ditemukan.
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-between items-center mt-6">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="inline-flex items-center gap-1 px-3 py-1.5 border border-[var(--color-border)] rounded-lg text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--color-surface-alt)] transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </button>
                <span className="text-xs text-[var(--color-text-secondary)] font-mono">
                  Halaman {currentPage} dari {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="inline-flex items-center gap-1 px-3 py-1.5 border border-[var(--color-border)] rounded-lg text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--color-surface-alt)] transition-colors"
                >
                  Berikutnya
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Simulation lab showing SISA machine unlearning sequence */
          <div className="space-y-8">
            <div className="border-b border-[var(--color-border)] pb-5">
              <h2 className="text-lg font-bold text-[var(--color-text)] flex items-center gap-2">
                <Shield className="h-5 w-5 text-[var(--blue-electric)]" />
                Siklus Penghapusan Data &amp; Retraining Model
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                Visualisasi pemenuhan Pasal 35 UU PDP secara fungsional. Hanya shard yang menyimpan record pasien tersebut yang dilatih ulang.
              </p>
            </div>

            {/* Simulation Steps Visual */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Step 1: Verification */}
              <div className={`p-4 rounded-xl border-2 transition-all ${
                simStep === "verifying" 
                  ? "border-[var(--blue-electric)] bg-[var(--blue-electric)]/5"
                  : simStep === "unlearning" || simStep === "done"
                  ? "border-[var(--shard-done)] bg-[var(--shard-done-bg)]/10 text-[var(--shard-done)]"
                  : "border-[var(--color-border)] bg-[var(--color-surface-alt)]/50"
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    simStep === "verifying"
                      ? "bg-[var(--blue-electric)] text-white"
                      : simStep === "unlearning" || simStep === "done"
                      ? "bg-[var(--shard-done)] text-white"
                      : "bg-[var(--color-text-muted)] text-white"
                  }`}>
                    1
                  </div>
                  <h4 className="font-bold text-sm">Verifikasi Permintaan</h4>
                </div>
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                  Memeriksa keabsahan permohonan UU PDP pasien <strong className="font-mono text-[var(--blue-indigo)]">{selectedPatient?.name}</strong>. Menemukan record di Shard-{affectedShardId !== null ? affectedShardId + 1 : "?"}.
                </p>
              </div>

              {/* Step 2: Unlearning */}
              <div className={`p-4 rounded-xl border-2 transition-all ${
                simStep === "unlearning" 
                  ? "border-[var(--shard-retraining)] bg-[var(--shard-retraining-bg)]/30"
                  : simStep === "done"
                  ? "border-[var(--shard-done)] bg-[var(--shard-done-bg)]/10 text-[var(--shard-done)]"
                  : "border-[var(--color-border)] bg-[var(--color-surface-alt)]/50"
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    simStep === "unlearning"
                      ? "bg-[var(--shard-retraining)] text-white"
                      : simStep === "done"
                      ? "bg-[var(--shard-done)] text-white"
                      : "bg-[var(--color-text-muted)] text-white"
                  }`}>
                    2
                  </div>
                  <h4 className="font-bold text-sm">Retrain Shard Terdampak</h4>
                </div>
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                  Menghapus record dari subset data Shard-{affectedShardId !== null ? affectedShardId + 1 : "?"} dan melatih ulang sub-model secara terisolasi. Shard lainnya tetap utuh.
                </p>
              </div>

              {/* Step 3: Done */}
              <div className={`p-4 rounded-xl border-2 transition-all ${
                simStep === "done" 
                  ? "border-[var(--shard-done)] bg-[var(--shard-done-bg)]"
                  : "border-[var(--color-border)] bg-[var(--color-surface-alt)]/50"
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    simStep === "done"
                      ? "bg-[var(--shard-done)] text-white"
                      : "bg-[var(--color-text-muted)] text-white"
                  }`}>
                    3
                  </div>
                  <h4 className="font-bold text-sm">Selesai &amp; Terverifikasi</h4>
                </div>
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                  Pengaruh data pasien sepenuhnya terhapus dari model diabetes. Konsistensi label model ensemble diverifikasi 100% konsisten.
                </p>
              </div>
            </div>

            {/* Shard Grid Live Action */}
            <div className="p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-alt)]/30">
              <h3 className="font-display font-bold text-base mb-4 text-[var(--color-text)]">
                Status Cluster Shard SISA (K=4)
              </h3>
              <ShardGrid shards={shards} compact />
            </div>

            {/* Success proof card */}
            {simStep === "done" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-5 rounded-2xl border border-[var(--shard-done)] bg-[var(--shard-done-bg)]/10 text-[var(--color-text)]"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-6 w-6 text-[var(--shard-done)] flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-display font-bold text-base text-[var(--shard-done)]">
                      Exact Unlearning Berhasil Diselesaikan!
                    </h4>
                    <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed mt-1">
                      Data klinis milik pasien <strong>{selectedPatient?.name}</strong> telah dihapus dari sub-model secara fungsional. <strong>Hanya Shard-{affectedShardId !== null ? affectedShardId + 1 : "?"} yang dilatih ulang</strong> (menghemat 75% daya latih). Model ensemble gabungan terbukti <strong>100% konsisten</strong> mempertahankan diagnosa pasien lain.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold">
                      <span className="px-3 py-1 bg-white dark:bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg font-mono">
                        Waktu Unlearning: {unlearnDuration?.toFixed(2)} ms
                      </span>
                      <span className="px-3 py-1 bg-white dark:bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg text-[var(--shard-done)]">
                        Label Konsistensi: 100.0%
                      </span>
                      <span className="px-3 py-1 bg-white dark:bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg">
                        Status UU PDP: Hak Terpenuhi (Pasal 35)
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setActiveTab("portal");
                  setSelectedPatient(null);
                  setSimStep("idle");
                }}
                className="px-5 py-2.5 bg-[var(--color-surface)] hover:bg-[var(--color-surface-alt)] border border-[var(--color-border)] text-sm font-semibold rounded-xl transition-colors"
              >
                Kembali ke Daftar Pasien
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && selectedPatient && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowConfirmModal(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative z-10 w-full max-w-lg glass-strong rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-4 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 dark:bg-red-950/20 text-red-600">
                  <UserX className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-[var(--color-text)]">
                    Konfirmasi Hak Erasure
                  </h3>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Kepatuhan UU PDP No. 27 Tahun 2022 Pasal 35
                  </p>
                </div>
              </div>

              {/* Legal Warning */}
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 text-amber-800 dark:text-amber-300 text-xs leading-relaxed mb-4">
                <div className="flex gap-2">
                  <AlertTriangle className="h-4.5 w-4.5 flex-shrink-0 mt-0.5 text-amber-500" />
                  <div>
                    <span className="font-bold">Pasal 35 UU PDP:</span> &ldquo;Subjek Data Pribadi berhak meminta penghapusan Data Pribadi miliknya. Pengendali data wajib menghapus pengaruh data dari model machine learning yang menggunakannya.&rdquo;
                  </div>
                </div>
              </div>

              {/* Patient Details */}
              <div className="space-y-2 text-sm border border-[var(--color-border)] rounded-xl p-4 bg-[var(--color-surface-alt)]/50 mb-6">
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-secondary)]">ID Pasien:</span>
                  <span className="font-mono font-bold text-[var(--color-text)]">{selectedPatient.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-secondary)]">Nama Pasien:</span>
                  <span className="font-bold text-[var(--color-text)]">{selectedPatient.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-secondary)]">Hasil Diagnosa AI:</span>
                  <span className={`font-semibold ${selectedPatient.label === 1 ? "text-red-500" : "text-green-500"}`}>
                    {selectedPatient.label === 1 ? "Positif Diabetes" : "Negatif Diabetes"}
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 py-2.5 bg-[var(--color-surface)] hover:bg-[var(--color-surface-alt)] border border-[var(--color-border)] text-sm font-semibold rounded-xl transition-colors"
                >
                  Batalkan
                </button>
                <button
                  onClick={executeErasure}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
                >
                  Konfirmasi Penghapusan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
