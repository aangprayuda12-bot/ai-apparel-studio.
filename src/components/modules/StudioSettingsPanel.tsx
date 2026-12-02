'use client';

import React, { useState } from 'react';
import { SlidersHorizontal, CheckCircle2, RotateCcw } from 'lucide-react';
import { StudioSettingsConfig } from '@/lib/studioModulesStorage';
import { Language } from '@/types/studio';

interface StudioSettingsPanelProps {
  settings: StudioSettingsConfig;
  lang: Language;
  onSaveSettings: (next: StudioSettingsConfig) => void;
  onResetAllLocalData: () => void;
}

export function StudioSettingsPanel({
  settings,
  lang,
  onSaveSettings,
  onResetAllLocalData,
}: StudioSettingsPanelProps) {
  const [draft, setDraft] = useState<StudioSettingsConfig>(settings);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(draft);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <SlidersHorizontal className="w-4 h-4 text-[#E8E4DC]" />
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#707070]">
              {lang === 'id' ? 'PREFERENSI WORKSPACE LOKAL' : 'LOCAL WORKSPACE PREFERENCES'}
            </span>
            <h1 className="font-serif text-2xl text-[#F5F5F5]">
              {lang === 'id' ? 'Pengaturan Studio' : 'Studio Settings'}
            </h1>
          </div>
        </div>
        {savedBanner && (
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#D4F34A]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {lang === 'id' ? 'Pengaturan tersimpan' : 'Settings saved'}
          </span>
        )}
      </div>

      <form
        onSubmit={handleSave}
        className="border border-[#303030] bg-[#171717] rounded-[6px] p-6 space-y-5 max-w-3xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
              {lang === 'id' ? 'Satuan Ukuran' : 'Measurement Unit'}
            </label>
            <select
              value={draft.unitSystem}
              onChange={(e) => setDraft({ ...draft, unitSystem: e.target.value as 'cm' | 'inch' })}
              className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] text-xs text-[#F5F5F5]"
            >
              <option value="cm">Centimeter (cm)</option>
              <option value="inch">Inches (in)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
              {lang === 'id' ? 'Resolusi Master' : 'Master DPI'}
            </label>
            <select
              value={draft.defaultDpi}
              onChange={(e) => setDraft({ ...draft, defaultDpi: Number(e.target.value) as 300 | 600 })}
              className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] text-xs text-[#F5F5F5]"
            >
              <option value={300}>300 DPI (Standard Print)</option>
              <option value={600}>600 DPI (Fine Line / Engraving)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
              {lang === 'id' ? 'Gramasi Kain Bawaan' : 'Default Fabric GSM'}
            </label>
            <input
              type="text"
              value={draft.defaultFabricGsm}
              onChange={(e) => setDraft({ ...draft, defaultFabricGsm: e.target.value })}
              className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] text-xs text-[#F5F5F5]"
            />
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <label className="flex items-center justify-between p-3 rounded-[4px] bg-[#101010] border border-[#2C2C2C] text-xs">
            <span className="text-[#F5F5F5]">
              {lang === 'id' ? 'Auto-save projek & aset ke browser' : 'Auto-save projects & assets locally'}
            </span>
            <input
              type="checkbox"
              checked={draft.autoSaveArchive}
              onChange={(e) => setDraft({ ...draft, autoSaveArchive: e.target.checked })}
              className="w-4 h-4 accent-[#E8E4DC]"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-[4px] bg-[#101010] border border-[#2C2C2C] text-xs">
            <span className="text-[#F5F5F5]">
              {lang === 'id' ? 'Tampilkan garis aman cetak (Safe Print Guide)' : 'Show safe print boundary guides'}
            </span>
            <input
              type="checkbox"
              checked={draft.showSafeGuides}
              onChange={(e) => setDraft({ ...draft, showSafeGuides: e.target.checked })}
              className="w-4 h-4 accent-[#E8E4DC]"
            />
          </label>
        </div>

        <div className="pt-3 border-t border-[#303030] flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            className="px-4 py-2 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs"
          >
            {lang === 'id' ? 'Simpan Pengaturan' : 'Save Settings'}
          </button>

          <button
            type="button"
            onClick={onResetAllLocalData}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] border border-rose-500/40 bg-rose-500/10 text-rose-300 font-mono text-xs hover:bg-rose-500/20"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{lang === 'id' ? 'Reset Data Lokal ke Default' : 'Reset Local Data to Default'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
