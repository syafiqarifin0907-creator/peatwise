import React, { useState } from 'react';
import {
  LogOut,
  RotateCcw,
  KeyRound,
  HelpCircle,
  User,
} from 'lucide-react';
import { UserAccount } from '../types';

interface ProfileViewProps {
  user: UserAccount;
  onLogout: () => void;
  onResetDemoData: () => void;
  showToast: (message: string) => void;
}

const workflowSteps = [
  'Data sensor, BMKG, penakar hujan, dan satelit masuk.',
  'Data dibersihkan dan digabung.',
  'Model memprediksi muka air.',
  'Sistem menentukan status dan draf saran.',
  'Penyuluh atau ketua kelompok memeriksa dan menyetujui.',
  'Pesan dikirim ke petani.',
  'Petani memeriksa lahan dan bertindak.',
  'Hasil dicatat dan dipakai untuk evaluasi model.',
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  onLogout,
  onResetDemoData,
  showToast,
}) => {
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPass || !newPass || !confirmPass) {
      setPassError('Lengkapi semua kolom kata sandi.');
      return;
    }
    if (newPass.length < 6) {
      setPassError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (newPass !== confirmPass) {
      setPassError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    setPassError('');
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    showToast('Kata sandi berhasil diperbarui (simulasi prototipe).');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
          Profil
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Informasi akun, keamanan kata sandi, dan panduan alur kerja PEATWISE.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Profile card + Change password */}
        <div className="lg:col-span-6 space-y-6">
          <section className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-forest text-white flex items-center justify-center shrink-0">
                <User size={26} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-ink">{user.name}</h2>
                <p className="text-sm font-semibold text-forest">{user.role}</p>
                <p className="text-sm text-neutral-600">{user.village}</p>
              </div>
            </div>

            <dl className="mt-5 pt-5 border-t border-neutral-200 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-neutral-600">Nomor HP</dt>
                <dd className="font-mono font-semibold tabular-nums text-ink">
                  {user.phone}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-neutral-600">Peran</dt>
                <dd className="font-semibold text-ink">{user.role}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-neutral-600">Desa</dt>
                <dd className="font-semibold text-ink">{user.village}</dd>
              </div>
            </dl>

            <div className="mt-6 pt-5 border-t border-neutral-200 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-dry-bg border border-dry-border text-dry-fg font-bold text-sm hover:brightness-[0.97] cursor-pointer transition-all"
              >
                <LogOut size={17} aria-hidden="true" />
                <span>Keluar</span>
              </button>

              {!showResetConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(true)}
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-ink font-semibold text-sm cursor-pointer transition-colors"
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  <span>Atur Ulang Data Contoh</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemoData();
                      setShowResetConfirm(false);
                    }}
                    className="min-h-[46px] px-4 rounded-xl bg-forest text-white text-xs font-bold cursor-pointer"
                  >
                    Ya, Atur Ulang
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(false)}
                    className="min-h-[46px] px-3 rounded-xl border border-neutral-300 text-xs font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <KeyRound size={18} className="text-forest" aria-hidden="true" />
              <h2 className="text-lg font-bold text-ink">Ubah Kata Sandi</h2>
            </div>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label htmlFor="pw-current" className="block text-sm font-semibold text-ink mb-1.5">
                  Kata sandi saat ini
                </label>
                <input
                  id="pw-current"
                  type="password"
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="pw-new" className="block text-sm font-semibold text-ink mb-1.5">
                  Kata sandi baru
                </label>
                <input
                  id="pw-new"
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="pw-confirm" className="block text-sm font-semibold text-ink mb-1.5">
                  Ulangi kata sandi baru
                </label>
                <input
                  id="pw-confirm"
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
              {passError && (
                <p role="alert" className="text-xs font-bold text-dry-fg">
                  {passError}
                </p>
              )}
              <button
                type="submit"
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-hover text-white font-bold text-sm cursor-pointer transition-colors"
              >
                Simpan Kata Sandi
              </button>
            </form>
          </section>
        </div>

        {/* Right: Bantuan & 8-Step Workflow (Section 5 of PDF) */}
        <section className="lg:col-span-6 bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2">
            <HelpCircle size={20} className="text-forest" aria-hidden="true" />
            <h2 className="text-lg font-bold text-ink">Bantuan & Alur Kerja</h2>
          </div>

          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-700 space-y-1.5">
            <p className="font-bold text-ink">Kontak Bantuan Desa</p>
            <p>Admin Desa (contoh): Ratna Sari · <span className="font-mono tabular-nums">0813-1122-3344</span></p>
            <p>Penyuluh (contoh): Budi Santoso · <span className="font-mono tabular-nums">0812-3456-7890</span></p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink mb-3">
              Alur Kerja PEATWISE (8 Tahapan)
            </h3>
            <ol className="divide-y divide-neutral-200 border border-neutral-200 rounded-xl overflow-hidden">
              {workflowSteps.map((step, index) => (
                <li
                  key={step}
                  className="p-3.5 bg-white flex items-start gap-3 text-sm leading-relaxed"
                >
                  <span className="w-6 h-6 rounded-lg bg-forest text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {index + 1}
                  </span>
                  <span className="text-ink">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <p className="text-xs text-neutral-500 leading-relaxed">
            Seluruh angka, nama petani, sensor, dan rekomendasi pada aplikasi ini
            adalah contoh untuk keperluan prototipe antarmuka PEATWISE.
          </p>
        </section>
      </div>
    </div>
  );
};
