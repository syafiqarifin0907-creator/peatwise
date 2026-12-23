import React, { useState } from 'react';
import { Eye, EyeOff, Phone, Lock, Info } from 'lucide-react';
import { PeatwiseLogo } from './PeatwiseLogo';
import { UserAccount } from '../types';

interface LoginViewProps {
  accounts: UserAccount[];
  onLogin: (account: UserAccount) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ accounts, onLogin }) => {
  const [phone, setPhone] = useState('0812-3456-7890');
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [showForgotInfo, setShowForgotInfo] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !password.trim()) {
      setError('Mohon masukkan nomor HP dan kata sandi Anda.');
      return;
    }
    setError('');
    const matched = accounts.find(
      (a) => a.phone.replace(/\D/g, '') === phone.replace(/\D/g, '')
    );
    onLogin(matched ?? accounts[0]);
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col lg:grid lg:grid-cols-12">
      {/* Left identity panel (desktop full height, mobile compact banner) */}
      <div className="bg-forest text-white lg:col-span-5 xl:col-span-5 px-6 py-8 lg:px-12 lg:py-12 flex flex-col justify-between">
        <div>
          <div className="animate-card-enter" style={{ animationDelay: '0ms' }}>
            <PeatwiseLogo variant="light" size="lg" />
          </div>
          <h1
            className="mt-8 lg:mt-14 text-3xl lg:text-4xl font-bold tracking-tight leading-tight text-balance animate-card-enter"
            style={{ animationDelay: '70ms' }}
          >
            Selamat Datang
          </h1>
          <p
            className="mt-3 text-base lg:text-lg text-white/85 max-w-md leading-relaxed animate-card-enter"
            style={{ animationDelay: '130ms' }}
          >
            Pantau air, lindungi gambut.
          </p>

          <div
            className="hidden lg:block mt-12 pt-8 border-t border-white/15 animate-card-enter"
            style={{ animationDelay: '190ms' }}
          >
            <p className="text-sm font-semibold text-white/90 mb-4">
              Alur kerja pemantauan desa
            </p>
            <ol className="space-y-3 text-sm text-white/80 leading-relaxed">
              <li className="flex gap-3 transition-transform duration-150 hover:translate-x-1">
                <span className="font-mono text-white/60 tabular-nums">01</span>
                <span>Data sensor, BMKG, penakar hujan, dan satelit masuk otomatis.</span>
              </li>
              <li className="flex gap-3 transition-transform duration-150 hover:translate-x-1">
                <span className="font-mono text-white/60 tabular-nums">02</span>
                <span>Sistem memprediksi muka air 3 hari ke depan dan menyusun draf saran.</span>
              </li>
              <li className="flex gap-3 transition-transform duration-150 hover:translate-x-1">
                <span className="font-mono text-white/60 tabular-nums">03</span>
                <span>Penyuluh atau ketua kelompok memeriksa lalu mengirim pesan WhatsApp/SMS ke petani.</span>
              </li>
              <li className="flex gap-3 transition-transform duration-150 hover:translate-x-1">
                <span className="font-mono text-white/60 tabular-nums">04</span>
                <span>Hasil pengecekan lapangan dicatat untuk evaluasi dan perbaikan prediksi.</span>
              </li>
            </ol>
          </div>
        </div>

        <p className="hidden lg:block text-xs text-white/65 mt-10">
          Desa Contoh, Muaro Jambi · Prototipe UI dengan data contoh
        </p>
      </div>

      {/* Right login form panel */}
      <div className="flex-1 lg:col-span-7 xl:col-span-7 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md animate-card-enter" style={{ animationDelay: '110ms' }}>
          <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-ink tracking-tight">
                Masuk ke Akun
              </h2>
              <p className="mt-1.5 text-sm text-neutral-600">
                Gunakan nomor HP dan kata sandi yang didaftarkan oleh admin desa.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="login-phone"
                  className="block text-sm font-semibold text-ink mb-2"
                >
                  Nomor HP
                </label>
                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="login-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Contoh: 0812-3456-7890"
                    className="w-full min-h-[48px] pl-11 pr-4 py-2.5 text-base font-mono tabular-nums bg-white border border-neutral-300 rounded-xl text-ink placeholder:text-neutral-400 hover:border-neutral-400 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-semibold text-ink mb-2"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full min-h-[48px] pl-11 pr-12 py-2.5 text-base bg-white border border-neutral-300 rounded-xl text-ink placeholder:text-neutral-400 hover:border-neutral-400 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-neutral-500 hover:text-ink hover:bg-neutral-100 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-dry-bg border border-dry-border text-dry-fg text-sm font-medium"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full min-h-[50px] px-6 py-3 bg-forest hover:bg-forest-hover active:scale-[0.99] text-white font-bold text-base rounded-xl transition-all cursor-pointer"
              >
                MASUK
              </button>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setShowForgotInfo((prev) => !prev)}
                  className="text-sm font-semibold text-forest hover:underline underline-offset-4 cursor-pointer min-h-[40px] inline-flex items-center"
                >
                  Lupa kata sandi?
                </button>
              </div>

              {showForgotInfo && (
                <div className="p-4 rounded-xl bg-warn-bg border border-warn-border text-warn-fg text-sm leading-relaxed flex gap-2.5 animate-card-enter">
                  <Info size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Hubungi Admin Desa</p>
                    <p className="mt-0.5">
                      Pengaturan ulang kata sandi dilakukan oleh admin desa (contoh: Ratna Sari, 0813-1122-3344).
                    </p>
                  </div>
                </div>
              )}
            </form>

            <div className="mt-6 pt-5 border-t border-neutral-200 flex flex-col gap-3">
              <p className="text-sm text-neutral-600">
                Akun dibuat oleh admin desa.
              </p>
              <div className="pt-1">
                <p className="text-xs font-medium text-neutral-500 mb-2">
                  Pilih cepat akun contoh untuk mencoba prototipe:
                </p>
                <div className="flex flex-wrap gap-2">
                  {accounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        setPhone(acc.phone);
                        setPassword('contoh123');
                        setError('');
                      }}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-neutral-200 bg-neutral-50 text-ink hover:border-forest hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {acc.role}: {acc.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-neutral-500 lg:hidden">
            Desa Contoh, Muaro Jambi · Prototipe dengan data contoh
          </p>
        </div>
      </div>
    </div>
  );
};
