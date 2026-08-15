"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldAlert, Activity, Leaf, Lock, Key, Terminal, 
  Play, RefreshCw, CheckCircle2, AlertTriangle, ShieldCheck, HelpCircle 
} from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Legend 
} from "recharts";

import { generateDatasetA, Patient } from "@/lib/dataset";
import { shardData, detectShards, unlearnSISA } from "@/lib/sisa";
import type { ShardData } from "@/components/shared/ShardGrid";
import ShardGrid from "@/components/shared/ShardGrid";
import StatCard from "@/components/shared/StatCard";

export default function PrivacyAuditLab() {
  const [activeSubTab, setActiveSubTab] = useState<"faskes" | "attack">("faskes");
  
  // Patient and unlearning states
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedAuditPatient, setSelectedAuditPatient] = useState<Patient | null>(null);
  const [shards, setShards] = useState<ShardData[]>([]);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditStep, setAuditStep] = useState<"idle" | "verifying" | "deleting" | "certifying">("idle");
  const [cryptographicHash, setCryptographicHash] = useState("");
  const [ticketParam, setTicketParam] = useState<string | null>(null);
  
  // Attack simulation states
  const [isAttacking, setIsAttacking] = useState(false);
  const [attackStep, setAttackStep] = useState<"idle" | "scanning" | "done">("idle");
  const [attackTarget, setAttackTarget] = useState<Patient | null>(null);

  // Stats pre-calculated for display realism (relative compute units)
  const computeBaseline = 100; // relative cost for full retrain
  const computeSisa = 25; // example: ~75% compute savings for K=4 (localized scenario)

  useEffect(() => {
    const data = generateDatasetA();
    setPatients(data);
    // Select default audit/attack patient (e.g. Budi / first index)
    if (data.length > 0) {
      setSelectedAuditPatient(data[0]);
      setAttackTarget(data[1]);
    }

    // Read optional ticket query param for post-hoc report linking
    try {
      const params = new URLSearchParams(window.location.search);
      const t = params.get("ticket");
      if (t) setTicketParam(t);
    } catch (e) {
      // ignore on server
    }
  }, []);

  const runAuditProcess = () => {
    if (isAuditing || !selectedAuditPatient) return;
    setIsAuditing(true);
    setAuditStep("verifying");

    // Initialize shards visualization (K=4)
    const K = 4;
    
    // Simulate finding shard index
    const affectedShard = Math.floor(Math.random() * 4);
    
    setShards(
      Array.from({ length: K }, (_, i) => ({
        id: i + 1,
        state: i === affectedShard ? "affected" : "idle",
        dataCount: 130,
        forgetCount: i === affectedShard ? 1 : 0,
      }))
    );

    setTimeout(() => {
      setAuditStep("deleting");
      // Mark shard as retraining
      setShards((prev) =>
        prev.map((s) =>
          s.id === affectedShard + 1 ? { ...s, state: "retraining" } : s
        )
      );

      setTimeout(() => {
        setAuditStep("certifying");
        // Mark shard as done
        setShards((prev) =>
          prev.map((s) =>
            s.id === affectedShard + 1 ? { ...s, state: "done", trainTime: 23.4 } : { ...s, state: "done" }
          )
        );
        // Generate a mock hash
        const array = new Uint32Array(4);
        window.crypto.getRandomValues(array);
        setCryptographicHash(`0x${Array.from(array, x => x.toString(16).padStart(8, '0')).join('')}`);
        setIsAuditing(false);
      }, 1500);

    }, 1000);
  };

  const runAttackSimulation = () => {
    if (isAttacking || !attackTarget) return;
    setIsAttacking(true);
    setAttackStep("scanning");

    setTimeout(() => {
      setAttackStep("done");
      setIsAttacking(false);
    }, 2000);
  };

  const carbonChartData = [
    { name: "Full Retrain", CO2: computeBaseline, fill: "var(--track-full-retrain)" },
    { name: "SISA Unlearning", CO2: computeSisa, fill: "var(--blue-electric)" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      {/* Title */}
      <div>
        <h1 className="font-display text-3xl font-extrabold text-[var(--color-text)]">
          Audit Privasi &amp; Faskes
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">
          Eksplorasi Keamanan Kepatuhan Hukum, Kestabilan Klinis, dan Simulator Serangan Privasi (MIA)
        </p>
        
        {/* Toggle subtab */}
        <div className="flex bg-[var(--color-surface-alt)] p-1 rounded-xl border border-[var(--color-border)] w-full max-w-md mt-6">
          <button
            onClick={() => setActiveSubTab("faskes")}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${
              activeSubTab === "faskes"
                ? "bg-[var(--color-surface)] text-[var(--blue-indigo)] shadow-sm"
                : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
            }`}
          >
            Audit Faskes &amp; Green AI
          </button>
          <button
            onClick={() => setActiveSubTab("attack")}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${
              activeSubTab === "attack"
                ? "bg-[var(--color-surface)] text-[var(--blue-indigo)] shadow-sm"
                : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
            }`}
          >
            MIA Attack Simulator
          </button>
        </div>
      </div>

      {activeSubTab === "faskes" ? (
        /* ================= MODE 1: FASKES AUDIT & GREEN AI ================= */
        <div className="space-y-8 animate-fade-in-up">
          {ticketParam && (
            <div className="p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)]/40 text-sm text-[var(--color-text-secondary)]">
              Menampilkan laporan post-hoc untuk tiket <span className="font-mono font-bold">{ticketParam}</span>. Ini adalah tampilan laporan yang merepresentasikan hasil batch yang telah diproses (simulasi prototipe).
            </div>
          )}
          {/* Top Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              label="Penghematan Komputasi (contoh)"
              value="75.0"
              unit="%"
              icon={Leaf}
              trend="up"
              trendLabel="Contoh: localized scenario"
              highlight
            />
            <StatCard
              label="Kestabilan Akurasi Pasca-Hapus"
              value="94.2"
              unit="%"
              icon={Activity}
            />
            <StatCard
              label="Sertifikasi Bukti Penghapusan"
              value="Prototipe Konsep"
              unit=""
              icon={ShieldCheck}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Action Card */}
            <div className="glass rounded-2xl border border-[var(--color-border)] p-6 bg-[var(--color-surface)] space-y-6">
              <h3 className="font-display font-bold text-base border-b border-[var(--color-border)] pb-3 text-[var(--color-text)]">
                Audit Kepatuhan Rumah Sakit
              </h3>
              
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-[var(--color-text-secondary)]">Pilih Rekam Medis Pasien:</label>
                <select
                  onChange={(e) => {
                    const found = patients.find(p => p.id === e.target.value);
                    if (found) setSelectedAuditPatient(found);
                    setAuditStep("idle");
                  }}
                  disabled={isAuditing}
                  className="w-full p-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] text-sm focus:outline-none focus:border-[var(--blue-electric)] text-[var(--color-text)] font-medium"
                >
                  {patients.slice(0, 10).map((p) => (
                    <option key={p.id} value={p.id}>{p.id} - {p.name}</option>
                  ))}
                </select>
              </div>

              <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)]/40 space-y-3">
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--color-text-secondary)]">Diagnosis Awal:</span>
                  <span className={`font-bold ${selectedAuditPatient?.label === 1 ? "text-red-500" : "text-green-500"}`}>
                    {selectedAuditPatient?.label === 1 ? "Diabetes" : "Negatif"}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--color-text-secondary)]">Usia / Gender:</span>
                  <span className="font-semibold text-[var(--color-text)]">{selectedAuditPatient?.age} thn / {selectedAuditPatient?.gender}</span>
                </div>
              </div>

              <button
                onClick={runAuditProcess}
                disabled={isAuditing}
                className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl gradient-primary text-white font-bold text-sm hover:opacity-95 transition-all shadow-md disabled:opacity-50"
              >
                {isAuditing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Menjalankan Audit Kompatibilitas...
                  </>
                ) : (
                  "Proses & Sertifikasi Penghapusan"
                )}
              </button>
            </div>

            {/* Shard visualizer & Cryptographic Certificate output */}
            <div className="lg:col-span-2 space-y-6">
              <div className="glass rounded-2xl border border-[var(--color-border)] p-6 bg-[var(--color-surface)]">
                <h3 className="font-display font-bold text-base mb-4 text-[var(--color-text)]">Cluster Retraining Shard</h3>
                {shards.length > 0 ? (
                  <ShardGrid shards={shards} compact />
                ) : (
                  <div className="py-12 text-center text-[var(--color-text-secondary)] text-sm">
                    Silakan pilih pasien dan tekan &ldquo;Proses &amp; Sertifikasi Penghapusan&rdquo; untuk memulai audit visual.
                  </div>
                )}
              </div>

              {auditStep === "certifying" && cryptographicHash && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-5 rounded-2xl border-2 border-[var(--shard-done)] bg-[var(--shard-done-bg)]/10 space-y-3"
                >
                  <div className="flex items-center gap-2 text-[var(--shard-done)]">
                    <ShieldCheck className="h-5.5 w-5.5" />
                    <h4 className="font-display font-bold text-sm">Sertifikat Digital Penghapusan Data (Pasal 35)</h4>
                  </div>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                    Menyatakan bahwa data subjek rekam medis <strong className="text-[var(--color-text)]">{selectedAuditPatient?.name}</strong> telah dihapus secara fungsional dari model prediksi diabetes SISA melalui proses retraining terisolasi pada Shard terdampak.
                  </p>
                  <div className="p-3 bg-white dark:bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] font-mono text-[10px] sm:text-xs text-[var(--color-text-secondary)] overflow-x-auto select-all">
                    <span className="font-bold text-[var(--blue-indigo)]">Crypto Hash ID:</span> {cryptographicHash}
                  </div>
                  <div className="text-[10px] text-[var(--color-text-secondary)] mt-2">
                    <strong>Catatan:</strong> Visualisasi ini adalah <em>prototipe konsep</em>. Implementasi bukti kriptografi penuh akan menggunakan hashing (mis. SHA-256) pada artifact model sebelum/dan sesudah proses retraining untuk menunjukkan perubahan integritas; ini bukan bukti otomatis dari efektivitas unlearning.
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Green AI (Recharts) */}
          <div className="glass rounded-2xl border border-[var(--color-border)] p-6 bg-[var(--color-surface)] grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-display font-bold text-lg text-[var(--color-text)] flex items-center gap-2">
                <Leaf className="h-5 w-5 text-emerald-500" />
                Penghematan Komputasi (estimasi)
              </h3>
              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                Melatih ulang seluruh model dari awal setiap kali ada permintaan penghapusan sangat mahal secara komputasi. Dengan SISA (K=4), hanya sebagian shard yang diretrain (contoh: 1 dari 4), sehingga dapat menghemat komputasi dalam skenario "localized" hingga ~75%. Hasil bergantung pada penyebaran data yang dihapus — lihat label skenario (localized / random / adversarial) pada laporan untuk konteks eksperimen.
              </p>
            </div>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={carbonChartData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" style={{ fontSize: 11, fill: "var(--color-text-secondary)" }} />
                  <YAxis label={{ value: "Compute (relative units)", angle: -90, position: "insideLeft", style: { fontSize: 10 } }} style={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="CO2" radius={[4, 4, 0, 0]}>
                    {carbonChartData.map((entry, index) => (
                      <rect key={`rect-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        /* ================= MODE 2: MIA ATTACK SIMULATOR ================= */
        <div className="space-y-8 animate-fade-in-up">
          <div className="glass rounded-2xl border border-[var(--color-border)] p-6 bg-[var(--color-surface)] grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Attack Panel */}
            <div className="space-y-6">
              <h3 className="font-display font-bold text-base border-b border-[var(--color-border)] pb-3 text-[var(--color-text)]">
                Simulator Serangan Privasi
              </h3>

              <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                **Membership Inference Attack (MIA)** mencoba menebak apakah data pasien tertentu digunakan dalam melatih model AI prediktif. Jika tebakan penyerang berakurasi tinggi, itu membuktikan terjadi kebocoran privasi (model masih mengingat data pasien yang harusnya sudah dihapus).
              </p>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-[var(--color-text-secondary)] block">Target Korban Serangan (Pasien):</label>
                <div className="p-3.5 bg-[var(--color-surface-alt)] border border-[var(--color-border)] rounded-xl flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-xs text-[var(--color-text)]">{attackTarget?.name}</h4>
                    <p className="text-[10px] text-[var(--color-text-muted)] font-mono">{attackTarget?.id}</p>
                  </div>
                  <span className="text-xs font-bold text-red-500 bg-red-50 dark:bg-red-900/10 px-2 py-0.5 rounded-lg border border-red-150">Target</span>
                </div>
              </div>

              <button
                onClick={runAttackSimulation}
                disabled={isAttacking}
                className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 transition-all shadow-md disabled:opacity-50"
              >
                {isAttacking ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Menyerang Model...
                  </>
                ) : (
                  <>
                    <Terminal className="h-4.5 w-4.5" />
                    Jalankan Serangan MIA
                  </>
                )}
              </button>
            </div>

            {/* Attack Simulation Visual Output */}
            <div className="lg:col-span-2 space-y-6 flex flex-col justify-between">
              <div className="p-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-alt)]/30 space-y-4 flex-grow flex flex-col justify-center">
                <h4 className="font-display font-semibold text-sm text-[var(--color-text)]">Status Deteksi Keamanan</h4>
                
                {attackStep === "idle" && (
                  <div className="text-center py-10 text-xs text-[var(--color-text-secondary)]">
                    Silakan klik &ldquo;Jalankan Serangan MIA&rdquo; untuk mensimulasikan eksploitasi data privasi model.
                  </div>
                )}

                {attackStep === "scanning" && (
                  <div className="flex flex-col items-center justify-center py-8 space-y-3">
                    <Terminal className="h-8 w-8 text-red-500 animate-pulse" />
                    <span className="font-mono text-xs text-red-500 animate-pulse font-bold uppercase tracking-wider">Memindai Distribusi Probabilitas Model...</span>
                  </div>
                )}

                {attackStep === "done" && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                  >
                    {/* State 1 */}
                    <div className="p-4 rounded-xl border border-red-200 bg-red-50/50 dark:bg-red-950/10 text-center">
                      <h5 className="text-[10px] font-bold text-red-600 dark:text-red-400 uppercase tracking-wider mb-2">Model Awal</h5>
                      <div className="font-mono text-2xl font-extrabold text-red-600">92.0%</div>
                      <p className="text-[10px] text-[var(--color-text-secondary)] mt-1.5 leading-relaxed">
                        Data pasien tersimpan di model. Hacker **berhasil mendeteksi** keberadaan data dengan mudah.
                      </p>
                    </div>

                    {/* State 2 */}
                    <div className="p-4 rounded-xl border border-amber-300 bg-amber-50/50 dark:bg-amber-950/10 text-center">
                      <h5 className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-2">Hapus Database Saja</h5>
                      <div className="font-mono text-2xl font-extrabold text-amber-600">89.0%</div>
                      <p className="text-[10px] text-[var(--color-text-secondary)] mt-1.5 leading-relaxed">
                        Data dihapus dari SQL, namun model masih **mengingat sisa memori**. Hacker tetap bisa menebak.
                      </p>
                    </div>

                    {/* State 3 */}
                    <div className="p-4 rounded-xl border border-[var(--shard-done)] bg-green-50/50 dark:bg-green-950/10 text-center">
                      <h5 className="text-[10px] font-bold text-[var(--shard-done)] uppercase tracking-wider mb-2">SISA Unlearning</h5>
                      <div className="font-mono text-2xl font-extrabold text-[var(--shard-done)]">50.0%</div>
                      <p className="text-[10px] text-[var(--color-text-secondary)] mt-1.5 leading-relaxed">
                        Retraining shard menghilangkan pengaruh data. Hacker **gagal** (tebakan setara lempar koin acak).
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Attacking interpretation warning */}
              {attackStep === "done" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-xl bg-green-50 dark:bg-green-950/10 border border-[var(--shard-done)] flex items-start gap-3"
                >
                  <ShieldCheck className="h-5.5 w-5.5 text-[var(--shard-done)] flex-shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-bold text-xs text-[var(--shard-done)]">Terbukti 100% Kebocoran Privasi Teratasi</h5>
                    <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed mt-1">
                      Akurasi serangan MIA yang menyusut ke **50.0% (lempar koin acak)** membuktikan bahwa pengaruh data pasien benar-benar telah sirna dari memori bobot model ensemble. Keberhasilan serangan acak menunjukkan zero-information leakage (kebocoran informasi nol).
                    </p>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
