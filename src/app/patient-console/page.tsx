"use client";

import { useState, useEffect, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, UserX, CheckCircle2, AlertTriangle, Search, ChevronLeft, ChevronRight, CheckCircle, Database } from "lucide-react";
import { generateDatasetA, Patient } from "@/lib/dataset";
import StatCard from "@/components/shared/StatCard";

export default function PatientConsole() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Application state
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"portal" | "status">("portal");
  const [tickets, setTickets] = useState<Array<any>>([]);

  // small UI simulation state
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

    // Close modal and create a ticket representing a batch-processed erasure request
    setShowConfirmModal(false);

    const ticketId = `#DEL-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000 + 1000)}`;
    const now = new Date();
    const scheduledBatch = "Diproses setiap 24 jam";

    const newTicket = {
      id: ticketId,
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      status: "Diajukan",
      timestamps: { created: now.toISOString() },
      scheduledBatch,
      note: "Simulasi: status akan berubah otomatis untuk demo (batch-asynchronous).",
    };

    setTickets((t) => [newTicket, ...t]);
    setSelectedPatient(null);
    setActiveTab("status");

    // Simulate asynchronous batch processing for demo purposes only
    setTimeout(() => {
      setTickets((prev) =>
        prev.map((tk) =>
          tk.id === ticketId ? { ...tk, status: "Menunggu Batch Berikutnya", timestamps: { ...tk.timestamps, queued: new Date().toISOString() } } : tk
        )
      );

      setTimeout(() => {
        setTickets((prev) =>
          prev.map((tk) =>
            tk.id === ticketId
              ? { ...tk, status: "Diverifikasi & Selesai", timestamps: { ...tk.timestamps, finished: new Date().toISOString() }, reportId: `RPT-${ticketId.replace("#DEL-", "")}` }
              : tk
          )
        );

        // Record deletion for demo once finished
        setDeletedIds((prev) => [...prev, ticketId]);
      }, 3000);
    }, 2000);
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
            onClick={() => setActiveTab("status")}
            disabled={tickets.length === 0}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
              activeTab === "status"
                ? "bg-[var(--color-surface)] text-[var(--blue-indigo)] shadow-sm"
                : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
            } disabled:opacity-50`}
          >
            Status Permintaan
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
          label="Permintaan Diproses"
          value={tickets.filter((t) => t.status === "Diverifikasi & Selesai").length}
          unit="tiket"
          icon={CheckCircle2}
        />
        <StatCard
          label="Rata-rata Waktu Tunggu"
          value={tickets.length > 0 ? `${Math.round((tickets.reduce((acc, t) => {
            if (t.timestamps?.created && t.timestamps?.finished) {
              const created = new Date(t.timestamps.created);
              const finished = new Date(t.timestamps.finished);
              return acc + (finished.getTime() - created.getTime());
            }
            return acc;
          }, 0) / Math.max(1, tickets.filter((t) => t.timestamps?.finished).length)) / (1000 * 60 * 60 * 24))} hari` : "-"}
          unit=""
          icon={Shield}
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
          <div className="space-y-8">
            <div className="border-b border-[var(--color-border)] pb-5">
              <h2 className="text-lg font-bold text-[var(--color-text)] flex items-center gap-2">
                <Shield className="h-5 w-5 text-[var(--blue-electric)]" />
                Status Permintaan Penghapusan (Simulasi Batch)
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                Semua permintaan diproses secara berkala (batch). Halaman ini menampilkan linimasa status tiket untuk demo prototipe.
              </p>
            </div>

            <div className="space-y-4">
              {tickets.length === 0 && (
                <div className="p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-alt)]/30 text-center text-[var(--color-text-secondary)]">
                  Belum ada permintaan. Ajukan penghapusan data pasien dari daftar rekam medis.
                </div>
              )}

              {tickets.map((tk) => (
                <div key={tk.id} className="p-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/50">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-sm font-mono text-[var(--blue-indigo)]">{tk.id}</div>
                      <div className="font-bold text-[var(--color-text)]">Permintaan penghapusan untuk <span className="font-mono">{tk.patientName}</span></div>
                      <div className="text-xs text-[var(--color-text-secondary)] mt-1">{tk.note}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-[var(--color-text-secondary)]">Status</div>
                      <div className="font-semibold">{tk.status}</div>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-[var(--color-text-secondary)]">
                    <div>
                      <div className="font-bold text-[var(--color-text)]">Diajukan</div>
                      <div>{new Date(tk.timestamps.created).toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="font-bold text-[var(--color-text)]">Batch</div>
                      <div>{tk.scheduledBatch}</div>
                    </div>
                    <div>
                      <div className="font-bold text-[var(--color-text)]">Selesai</div>
                      <div>{tk.timestamps.finished ? new Date(tk.timestamps.finished).toLocaleString() : "-"}</div>
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end gap-3">
                    {tk.status === "Diverifikasi & Selesai" && (
                      <a href={`/mechanism-lab?ticket=${encodeURIComponent(tk.id)}`} className="px-4 py-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg text-sm font-semibold">Lihat Bukti Audit</a>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setActiveTab("portal")}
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

              <div className="p-3 text-sm text-[var(--color-text-secondary)] leading-relaxed rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)]/40 mb-4">
                Anda akan mengajukan penghapusan data klinis atas nama <strong>{selectedPatient?.name}</strong> sesuai hak yang dijamin Pasal 35 UU PDP No. 27/2022. Permintaan akan diverifikasi dan diproses secara berkala (batch) oleh sistem, bukan seketika, agar proses unlearning dapat dilakukan secara efisien untuk beberapa permintaan sekaligus.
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
                  Ajukan Penghapusan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
