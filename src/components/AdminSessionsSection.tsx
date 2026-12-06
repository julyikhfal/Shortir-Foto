import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FolderOpen,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { SavedSessionSummary, SessionStatus } from '../services/sessionStore';

interface AdminSessionsSectionProps {
  sessions: SavedSessionSummary[];
  activeSessionId: string | null;
  currentPhotoCount: number;
  onRefresh: () => void;
  onOpenSession: (sessionId: string) => void;
  onSaveCurrentSession: () => void;
  onCreateNewBlank: () => void;
  onStatusChange: (sessionId: string, status: SessionStatus) => void;
  onDeleteSession: (sessionId: string) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => Promise<void>;
}

function formatDateId(ms: number): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return '-';
  }
}

function getSourceName(sourceType: string): string {
  if (sourceType === 'google-drive') return 'Google Drive';
  if (sourceType === 'google-photos') return 'Google Foto';
  if (sourceType === 'mixed') return 'Drive & Foto';
  return 'Contoh';
}

function getSessionStatusLabel(status: SessionStatus): string {
  if (status === 'sent') return 'Sudah Dikirim';
  if (status === 'draft') return 'Draft';
  return 'Aktif';
}

export function AdminSessionsSection({
  sessions,
  activeSessionId,
  currentPhotoCount,
  onRefresh,
  onOpenSession,
  onSaveCurrentSession,
  onCreateNewBlank,
  onStatusChange,
  onDeleteSession,
  onExportBackup,
  onImportBackup,
}: AdminSessionsSectionProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sessionToDelete = sessions.find((s) => s.id === confirmDeleteId) || null;

  const handleConfirmDelete = () => {
    if (!confirmDeleteId) return;
    onDeleteSession(confirmDeleteId);
    setConfirmDeleteId(null);
  };

  const handleBackupFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      await onImportBackup(file);
      setBackupNotice('Cadangan sesi berhasil dipulihkan.');
      setTimeout(() => setBackupNotice(null), 3000);
    } catch {
      setBackupNotice('Gagal membaca file cadangan .JSON.');
    }
  };

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E5E5E2] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#5C5C58]">Arsip Sesi Klien (Penyimpanan Lokal)</p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141413]">
            Daftar Sesi Tersimpan
          </h2>
          <p className="text-sm text-[#5C5C58] tabular-nums">
            {sessions.length} sesi tersimpan rapi di browser · Gratis 100% tanpa penyimpanan cloud
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleBackupFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-[#141413] bg-white border border-[#D4D4D0] hover:bg-[#F3F3F1] rounded-lg transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Segarkan</span>
          </button>

          {sessions.length > 0 && (
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-[#141413] bg-white border border-[#D4D4D0] hover:bg-[#F3F3F1] rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Ekspor Backup (.JSON)</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-[#141413] bg-white border border-[#D4D4D0] hover:bg-[#F3F3F1] rounded-lg transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>Impor Backup</span>
          </button>

          <button
            type="button"
            onClick={onCreateNewBlank}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#141413] bg-white border border-[#D4D4D0] hover:bg-[#F3F3F1] rounded-lg transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Sesi Baru</span>
          </button>

          {currentPhotoCount > 0 && (
            <button
              type="button"
              onClick={onSaveCurrentSession}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              <span>{activeSessionId ? 'Perbarui Sesi Aktif' : 'Simpan Sesi Aktif'}</span>
            </button>
          )}
        </div>
      </div>

      {backupNotice && (
        <p className="text-xs font-medium text-[#15803D]">{backupNotice}</p>
      )}

      {sessions.length === 0 ? (
        <div className="bg-white border border-[#E5E5E2] rounded-2xl p-12 text-center max-w-xl mx-auto space-y-4">
          <h3 className="text-lg font-semibold text-[#141413]">Belum ada sesi tersimpan</h3>
          <p className="text-sm text-[#5C5C58]">
            Muat foto klien dari link Google Drive atau Google Foto di Galeri Sortir, lalu simpan
            sesinya agar tersimpan rapi di sini.
          </p>
          {currentPhotoCount > 0 && (
            <button
              type="button"
              onClick={onSaveCurrentSession}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
            >
              Simpan Sesi Sekarang
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white border border-[#E5E5E2] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E5E2] bg-[#F8F8F7] text-xs font-medium text-[#5C5C58]">
                  <th className="py-3 px-4">Klien &amp; Sesi</th>
                  <th className="py-3 px-4">Sumber</th>
                  <th className="py-3 px-4">Total &amp; Pilihan</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Diperbarui</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECECE9]">
                {sessions.map((session) => {
                  const isCurrent = session.id === activeSessionId;

                  return (
                    <tr
                      key={session.id}
                      className={`hover:bg-[#F8F8F7] transition-colors ${
                        isCurrent ? 'bg-[#F5F7FF]' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <div className="text-sm font-semibold text-[#141413]">
                            {session.clientName}
                            {isCurrent ? ' (Sedang Dibuka)' : ''}
                          </div>
                          <div className="text-xs text-[#5C5C58]">{session.sessionTitle}</div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#5C5C58] whitespace-nowrap">
                        {getSourceName(session.sourceType)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#141413] tabular-nums whitespace-nowrap">
                        <span className="font-semibold">{session.selectedCount}</span> terpilih /{' '}
                        {session.totalPhotos} foto
                        <span className="text-[#5C5C58] ml-1.5">
                          ({session.printCount} cetak · {session.pickCount} edit)
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          aria-label={`Status sesi ${session.clientName}`}
                          value={session.status}
                          onChange={(e) =>
                            onStatusChange(session.id, e.target.value as SessionStatus)
                          }
                          className="px-2.5 py-1.5 text-xs font-medium bg-white border border-[#D4D4D0] rounded-md text-[#141413] focus:outline-none focus:border-[#2563EB]"
                        >
                          <option value="draft">Draft</option>
                          <option value="active">{getSessionStatusLabel('active')}</option>
                          <option value="sent">{getSessionStatusLabel('sent')}</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#5C5C58] tabular-nums whitespace-nowrap">
                        {formatDateId(session.updatedAtMs)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenSession(session.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#141413] bg-white border border-[#D4D4D0] hover:bg-[#F3F3F1] rounded-md transition-colors"
                          >
                            {isCurrent ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB]" />
                            ) : (
                              <FolderOpen className="w-3.5 h-3.5" />
                            )}
                            <span>{isCurrent ? 'Lihat Galeri' : 'Buka'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(session.id)}
                            aria-label={`Hapus sesi ${session.clientName}`}
                            className="p-1.5 text-[#73736E] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-md transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {sessionToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi hapus sesi"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setConfirmDeleteId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#E5E5E2] rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-semibold text-[#141413]">Hapus Sesi Sortir?</h3>
            <p className="text-sm text-[#5C5C58] leading-relaxed">
              Sesi <strong>{sessionToDelete.clientName}</strong> ({sessionToDelete.sessionTitle})
              beserta seluruh daftar nama file dan catatan revisinya akan dihapus permanen dari
              penyimpanan browser ini.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 text-sm font-medium text-[#141413] bg-white border border-[#D4D4D0] hover:bg-[#F3F3F1] rounded-lg"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg"
              >
                Ya, Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
