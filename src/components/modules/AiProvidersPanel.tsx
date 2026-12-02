'use client';

import React, { useState } from 'react';
import { Cpu, CheckCircle2, ShieldAlert } from 'lucide-react';
import { AiProviderConfig } from '@/lib/studioModulesStorage';
import { Language } from '@/types/studio';

interface AiProvidersPanelProps {
  config: AiProviderConfig;
  lang: Language;
  onSaveConfig: (next: AiProviderConfig) => void;
}

export function AiProvidersPanel({ config, lang, onSaveConfig }: AiProvidersPanelProps) {
  const [draft, setDraft] = useState<AiProviderConfig>(config);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(draft);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#707070]">
            {lang === 'id' ? 'ENGINE COPILOT & MODEL' : 'COPILOT ENGINE & PROVIDERS'}
          </span>
          <h1 className="font-serif text-2xl text-[#F5F5F5]">
            {lang === 'id' ? 'Konfigurasi AI' : 'AI Providers'}
          </h1>
        </div>
        {savedBanner && (
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#D4F34A]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {lang === 'id' ? 'Konfigurasi AI tersimpan' : 'AI configuration saved'}
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="border border-[#303030] bg-[#171717] rounded-[6px] p-6 space-y-5 max-w-3xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(
            [
              {
                id: 'local-offline',
                title: 'Local Studio Parser (Offline)',
                desc: 'Jalan 100% lokal tanpa API key atau kuota berbayar.',
              },
              {
                id: 'gemini',
                title: 'Google Gemini API',
                desc: 'Siap dihubungkan saat kunci API / integrasi aktif.',
              },
              {
                id: 'openai',
                title: 'OpenAI API',
                desc: 'Profil konektor opsional untuk brief & revisi.',
              },
              {
                id: 'anthropic',
                title: 'Anthropic / Claude Code Workflow',
                desc: 'Selaras dengan CLAUDE.md & .claude/skills di folder projek.',
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setDraft({ ...draft, activeProvider: item.id })}
              className={`p-3.5 rounded-[4px] border text-left transition-colors ${
                draft.activeProvider === item.id
                  ? 'bg-[#202020] border-[#E8E4DC] text-[#F5F5F5]'
                  : 'bg-[#101010] border-[#2C2C2C] text-[#A0A0A0]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">{item.title}</span>
                <Cpu className="w-3.5 h-3.5 text-[#D4F34A]" />
              </div>
              <p className="font-mono text-[10px] text-[#707070] mt-1">{item.desc}</p>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="space-y-1">
            <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
              {lang === 'id' ? 'Nama Model / Profil' : 'Model / Profile Label'}
            </label>
            <input
              type="text"
              value={draft.modelName}
              onChange={(e) => setDraft({ ...draft, modelName: e.target.value })}
              className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] text-xs text-[#F5F5F5]"
            />
          </div>

          <div className="space-y-1">
            <label className="block font-mono text-[10px] uppercase text-[#A0A0A0]">
              Temperature ({draft.temperature.toFixed(2)})
            </label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={draft.temperature}
              onChange={(e) => setDraft({ ...draft, temperature: Number(e.target.value) })}
              className="w-full accent-[#E8E4DC] mt-2"
            />
          </div>
        </div>

        <div className="p-3.5 rounded-[4px] bg-[#101010] border border-[#2C2C2C] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-[#D4F34A] shrink-0" />
            <div>
              <div className="text-xs font-medium text-[#F5F5F5]">
                {lang === 'id' ? 'Mode Patch Terarah Ketat' : 'Strict Targeted Patch Mode'}
              </div>
              <div className="font-mono text-[10px] text-[#707070]">
                {lang === 'id'
                  ? 'Revisi kecil hanya mengubah bagian yang diminta tanpa mereset layer lain.'
                  : 'Localized edits only patch requested fields without resetting existing layers.'}
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={draft.strictPatchMode}
            onChange={(e) => setDraft({ ...draft, strictPatchMode: e.target.checked })}
            className="w-4 h-4 accent-[#E8E4DC]"
          />
        </div>

        <button
          type="submit"
          className="px-4 py-2 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs"
        >
          {lang === 'id' ? 'Simpan Konfigurasi AI' : 'Save AI Configuration'}
        </button>
      </form>
    </div>
  );
}
