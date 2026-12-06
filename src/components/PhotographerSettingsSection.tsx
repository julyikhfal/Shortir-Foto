import { useState } from 'react';
import { Check, Send } from 'lucide-react';
import { PhotographerConfig } from '../types/photo';
import { normalizeWhatsAppNumber } from '../utils/formatters';

interface PhotographerSettingsSectionProps {
  config: PhotographerConfig;
  onChange: (next: PhotographerConfig) => void;
  onGoToGallery: () => void;
  onOpenSendModal: () => void;
  isAdmin: boolean;
  onSaveProfile?: () => void;
}

export function PhotographerSettingsSection({
  config,
  onChange,
  onGoToGallery,
  onOpenSendModal,
  isAdmin,
  onSaveProfile,
}: PhotographerSettingsSectionProps) {
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const updateField = <K extends keyof PhotographerConfig>(
    key: K,
    value: PhotographerConfig[K]
  ) => {
    onChange({ ...config, [key]: value });
  };

  const normalizedWa = normalizeWhatsAppNumber(config.whatsappNumber);

  const handleSaveDone = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAdmin && onSaveProfile) {
      onSaveProfile();
      setSavedNotice('Profil Studio & Sesi Tersimpan');
    } else {
      setSavedNotice('Tersimpan Otomatis di Browser');
    }
    setTimeout(() => setSavedNotice(null), 2500);
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      <div className="border-b border-[#E5E5E2] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#5C5C58]">Pengaturan Sesi &amp; Tujuan Pengiriman</p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141413]">
            Profil Tukang Foto &amp; Data Klien
          </h2>
          <p className="text-sm text-[#5C5C58]">
            Data tersimpan rapi langsung di browser Anda (gratis 100% tanpa penyimpanan Google Cloud)
            agar daftar nama file siap dikirim ke kontak fotografer atau editor.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSendModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Send className="w-4 h-4" />
          <span>Kirim ke Tukang Foto</span>
        </button>
      </div>

      <form onSubmit={handleSaveDone} className="bg-white border border-[#E5E5E2] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label htmlFor="photographerName" className="block text-xs font-semibold text-[#141413]">
              Nama Tukang Foto / Editor
            </label>
            <input
              id="photographerName"
              type="text"
              value={config.photographerName}
              onChange={(e) => updateField('photographerName', e.target.value)}
              placeholder="Mis. Mas Dimas / Tim Editor"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D4D0] rounded-lg text-[#141413] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="studioName" className="block text-xs font-semibold text-[#141413]">
              Nama Studio Foto
            </label>
            <input
              id="studioName"
              type="text"
              value={config.studioName}
              onChange={(e) => updateField('studioName', e.target.value)}
              placeholder="Mis. Studio Rona Abadi"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D4D0] rounded-lg text-[#141413] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="whatsappNumber" className="block text-xs font-semibold text-[#141413]">
              Nomor WhatsApp Tukang Foto
            </label>
            <input
              id="whatsappNumber"
              type="tel"
              value={config.whatsappNumber}
              onChange={(e) => updateField('whatsappNumber', e.target.value)}
              placeholder="Mis. 081234567890"
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#D4D4D0] rounded-lg text-[#141413] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
            />
            <p className="text-xs text-[#5C5C58] font-mono">
              {normalizedWa ? `Tujuan WA: wa.me/${normalizedWa}` : 'Isi nomor agar langsung menuju chat tukang foto'}
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-xs font-semibold text-[#141413]">
              Email Tukang Foto (Opsional)
            </label>
            <input
              id="email"
              type="email"
              value={config.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="Mis. editor@studiofoto.id"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D4D0] rounded-lg text-[#141413] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
            />
          </div>
        </div>

        <hr className="border-[#ECECE9]" />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="space-y-1.5">
            <label htmlFor="clientName" className="block text-xs font-semibold text-[#141413]">
              Nama Klien
            </label>
            <input
              id="clientName"
              type="text"
              value={config.clientName}
              onChange={(e) => updateField('clientName', e.target.value)}
              placeholder="Mis. Raka & Nadia"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D4D0] rounded-lg text-[#141413] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="sessionTitle" className="block text-xs font-semibold text-[#141413]">
              Nama Sesi / Acara
            </label>
            <input
              id="sessionTitle"
              type="text"
              value={config.sessionTitle}
              onChange={(e) => updateField('sessionTitle', e.target.value)}
              placeholder="Mis. Prewedding / Wisuda / Akad"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D4D0] rounded-lg text-[#141413] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="maxQuota" className="block text-xs font-semibold text-[#141413]">
              Target Pilihan Klien (Opsional · 0 = Bebas)
            </label>
            <input
              id="maxQuota"
              type="number"
              min={0}
              max={5000}
              value={config.maxQuota}
              onChange={(e) => updateField('maxQuota', Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#D4D4D0] rounded-lg text-[#141413] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sourceLink" className="block text-xs font-semibold text-[#141413]">
            Link Sumber Google Drive / Google Foto (Otomatis Terisi Saat Muat Link)
          </label>
          <input
            id="sourceLink"
            type="url"
            value={config.sourceLink || ''}
            onChange={(e) => updateField('sourceLink', e.target.value)}
            placeholder="https://drive.google.com/drive/folders/... atau https://photos.app.goo.gl/..."
            className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#D4D4D0] rounded-lg text-[#141413] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="generalNotes" className="block text-xs font-semibold text-[#141413]">
            Catatan Umum untuk Tukang Foto
          </label>
          <textarea
            id="generalNotes"
            rows={3}
            value={config.generalNotes}
            onChange={(e) => updateField('generalNotes', e.target.value)}
            placeholder="Mis. Tone warna natural hangat, ukuran cetak album 20x30..."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D4D0] rounded-lg text-[#141413] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 resize-y"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onGoToGallery}
            className="px-4 py-2.5 text-sm font-medium text-[#5C5C58] hover:text-[#141413] rounded-lg hover:bg-[#F3F3F1] transition-colors"
          >
            Kembali ke Galeri Sortir
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#141413] hover:bg-[#2A2A28] rounded-lg transition-colors"
          >
            {savedNotice && <Check className="w-4 h-4 text-emerald-400" />}
            <span>{savedNotice || 'Simpan Pengaturan'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
