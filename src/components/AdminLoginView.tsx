import { useState } from 'react';
import { Check, FolderKanban, KeyRound, Loader2, LogOut, Settings, ShieldCheck } from 'lucide-react';

interface AdminLoginViewProps {
  authReady: boolean;
  needsSetup: boolean;
  hasEnvPasscode: boolean;
  isAdmin: boolean;
  isSigningIn: boolean;
  authError: string | null;
  onSetupAdmin: (password: string) => Promise<void>;
  onLogin: (password: string) => Promise<void>;
  onChangePassword: (newPassword: string) => Promise<boolean>;
  onLogout: () => void;
  onGoToSessions: () => void;
  onGoToPhotographerSettings: () => void;
}

export function AdminLoginView({
  authReady,
  needsSetup,
  hasEnvPasscode,
  isAdmin,
  isSigningIn,
  authError,
  onSetupAdmin,
  onLogin,
  onChangePassword,
  onLogout,
  onGoToSessions,
  onGoToPhotographerSettings,
}: AdminLoginViewProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordChangedNotice, setPasswordChangedNotice] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (needsSetup) {
      if (password.length < 1) {
        setLocalError('Masukkan password atau PIN admin.');
        return;
      }
      if (password !== confirmPassword) {
        setLocalError('Konfirmasi password tidak cocok.');
        return;
      }
      await onSetupAdmin(password);
      setPassword('');
      setConfirmPassword('');
      return;
    }

    if (!password) {
      setLocalError('Masukkan password admin terlebih dahulu.');
      return;
    }
    await onLogin(password);
    setPassword('');
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setPasswordChangedNotice(false);
    if (newPassword.length < 1) {
      setLocalError('Masukkan password admin baru terlebih dahulu.');
      return;
    }
    const ok = await onChangePassword(newPassword);
    if (ok) {
      setNewPassword('');
      setPasswordChangedNotice(true);
      setTimeout(() => setPasswordChangedNotice(false), 3000);
    }
  };

  const activeError = localError || authError;

  return (
    <section className="max-w-xl mx-auto px-4 sm:px-8 py-12 sm:py-16">
      <div className="bg-white border border-[#E5E5E2] rounded-2xl p-8 sm:p-10 space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#5C5C58]">Akses Pengelola Studio</p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141413]">
            {isAdmin
              ? 'Admin Studio Aktif'
              : needsSetup
                ? 'Buat Password Admin Studio'
                : 'Login Admin Studio'}
          </h2>
          <p className="text-sm text-[#5C5C58] leading-relaxed">
            Gratis 100% tanpa Google Cloud atau biaya langganan. Kelola sesi sortir foto klien,
            ekspor cadangan data, dan simpan profil tukang foto dengan aman di perangkat Anda.
          </p>
        </div>

        {!authReady ? (
          <div className="py-6 text-sm text-[#5C5C58]">Memeriksa status akses admin...</div>
        ) : isAdmin ? (
          <div className="space-y-6">
            <div className="p-4 bg-[#F8F8F7] border border-[#E5E5E2] rounded-xl flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#141413] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-[#141413]">
                  Sesi Admin Studio Terverifikasi
                </div>
                <p className="text-xs text-[#15803D] font-medium mt-0.5">
                  Penyimpanan lokal aktif · Gratis 100% tanpa penyimpanan cloud berbayar
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onGoToSessions}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
              >
                <FolderKanban className="w-4 h-4" />
                <span>Buka Sesi Tersimpan</span>
              </button>

              <button
                type="button"
                onClick={onGoToPhotographerSettings}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#141413] bg-white border border-[#D4D4D0] hover:bg-[#F3F3F1] rounded-lg transition-colors"
              >
                <Settings className="w-4 h-4" />
                <span>Atur Tukang Foto</span>
              </button>
            </div>

            {!hasEnvPasscode && (
              <form
                onSubmit={handleChangePasswordSubmit}
                className="pt-4 border-t border-[#ECECE9] space-y-3"
              >
                <label htmlFor="admin-new-password" className="block text-xs font-semibold text-[#141413]">
                  Ubah Password / PIN Admin
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="admin-new-password"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (localError) setLocalError(null);
                    }}
                    placeholder="Masukkan password / PIN baru..."
                    className="flex-1 px-3.5 py-2 text-sm bg-white border border-[#D4D4D0] rounded-lg text-[#141413] focus:outline-none focus:border-[#2563EB]"
                  />
                  <button
                    type="submit"
                    disabled={isSigningIn}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-[#141413] bg-white border border-[#D4D4D0] hover:bg-[#F3F3F1] rounded-lg transition-colors whitespace-nowrap disabled:opacity-60"
                  >
                    {passwordChangedNotice && <Check className="w-4 h-4 text-[#15803D]" />}
                    <span>{passwordChangedNotice ? 'Password Diperbarui' : 'Ubah Password'}</span>
                  </button>
                </div>
                {activeError && (
                  <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                    {activeError}
                  </p>
                )}
              </form>
            )}

            <div className="pt-2 border-t border-[#ECECE9] flex justify-end">
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#5C5C58] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar dari Admin</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <ul className="space-y-2 text-sm text-[#5C5C58] border-t border-b border-[#ECECE9] py-4">
              <li>1. Gratis 100% tanpa penyimpanan Google Cloud, tanpa billing, langsung siap terbit.</li>
              <li>2. Simpan seluruh daftar foto klien &amp; nama file asli secara rapi di browser.</li>
              <li>3. Unduh atau pulihkan cadangan data sesi kapan saja lewat file .JSON.</li>
            </ul>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label htmlFor="admin-password" className="block text-xs font-semibold text-[#141413]">
                  {needsSetup ? 'Buat Password / PIN Admin' : 'Password Admin Studio'}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (localError) setLocalError(null);
                  }}
                  placeholder="Masukkan password atau PIN admin..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D4D0] rounded-lg text-[#141413] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                />
              </div>

              {needsSetup && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-password-confirm"
                    className="block text-xs font-semibold text-[#141413]"
                  >
                    Ulangi Password / PIN Admin
                  </label>
                  <input
                    id="admin-password-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (localError) setLocalError(null);
                    }}
                    placeholder="Ketik ulang password atau PIN admin..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D4D0] rounded-lg text-[#141413] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                </div>
              )}
            </div>

            {activeError && (
              <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                {activeError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSigningIn}
              className="w-full flex items-center justify-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-[#141413] hover:bg-[#2A2A28] rounded-lg transition-colors duration-150 disabled:opacity-60"
            >
              {isSigningIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <KeyRound className="w-4 h-4" />
              )}
              <span>
                {isSigningIn
                  ? 'Memproses...'
                  : needsSetup
                    ? 'Simpan Password & Masuk Admin'
                    : 'Masuk sebagai Admin'}
              </span>
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
