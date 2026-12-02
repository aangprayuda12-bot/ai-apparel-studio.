'use client';

import React, { useState } from 'react';
import { Send, Sparkles, Wrench } from 'lucide-react';
import {
  DesignBriefSpec,
  applyTargetedRevision,
  parseBriefFromPrompt,
} from '@/lib/copilotEngine';
import { Language } from '@/types/studio';

interface CopilotPanelProps {
  spec: DesignBriefSpec;
  onChangeSpec: (next: DesignBriefSpec) => void;
  lang: Language;
}

interface ChatTurn {
  id: string;
  role: 'user' | 'copilot';
  textId: string;
  textEn: string;
  tag: string;
}

export function CopilotPanel({ spec, onChangeSpec, lang }: CopilotPanelProps) {
  const [input, setInput] = useState<string>('');
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: 'welcome',
      role: 'copilot',
      textId:
        'Halo! Ceritakan ide baju yang mau kamu buat atau revisi spesifik yang kamu mau (misalnya: "kaos boxy hitam sablon dada kiri" atau "ganti warna jadi abu-abu").',
      textEn:
        'Hello! Share a garment brief or a targeted revision (e.g., "boxy black tee with left chest print" or "change color to ash grey").',
      tag: 'COPILOT READY',
    },
  ]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const lower = trimmed.toLowerCase();
    const isPatch =
      lower.includes('ganti') ||
      lower.includes('ubah') ||
      lower.includes('terlalu besar') ||
      lower.includes('kecil') ||
      lower.includes('warna') ||
      lower.includes('patch');

    const updated = isPatch
      ? applyTargetedRevision(spec, trimmed)
      : parseBriefFromPrompt(trimmed);

    onChangeSpec(updated);

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      textId: trimmed,
      textEn: trimmed,
      tag: isPatch ? 'PATCH REQUEST' : 'CREATIVE BRIEF',
    };

    const copilotTurn: ChatTurn = {
      id: `c-${Date.now() + 1}`,
      role: 'copilot',
      textId: isPatch
        ? `Revisi terarah diterapkan: ${updated.lastPatchLogId} Status alur: ${updated.workflowState}.`
        : `Brief diurai menjadi ${updated.garment.value} (${updated.fit.value}), penempatan ${updated.placement.value} [${updated.placement.source}], metode ${updated.printMethod.value}. Status: ${updated.workflowState}.`,
      textEn: isPatch
        ? `Targeted patch applied: ${updated.lastPatchLogEn} Workflow state: ${updated.workflowState}.`
        : `Brief parsed into ${updated.garment.value} (${updated.fit.value}), placement ${updated.placement.value} [${updated.placement.source}], method ${updated.printMethod.value}. State: ${updated.workflowState}.`,
      tag: updated.workflowState.toUpperCase(),
    };

    setTurns((prev) => [...prev, userTurn, copilotTurn]);
    setInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-8 border border-[#303030] bg-[#171717] rounded-[6px] flex flex-col min-h-[480px]">
        <div className="p-4 border-b border-[#303030] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#D4F34A]" />
            <h1 className="font-serif text-xl text-[#F5F5F5]">AI Creative Copilot</h1>
          </div>
          <span className="font-mono text-[10px] px-2 py-0.5 rounded-[3px] border border-[#303030] bg-[#101010] text-[#E8E4DC]">
            {spec.workflowState}
          </span>
        </div>

        <div className="flex-1 p-4 space-y-3 overflow-y-auto">
          {turns.map((t) => (
            <div
              key={t.id}
              className={`p-3.5 rounded-[4px] border max-w-2xl ${
                t.role === 'user'
                  ? 'ml-auto bg-[#202020] border-[#404040] text-[#F5F5F5]'
                  : 'mr-auto bg-[#101010] border-[#2C2C2C] text-[#E8E4DC]'
              }`}
            >
              <div className="font-mono text-[9px] uppercase tracking-wider text-[#707070] mb-1">
                {t.tag}
              </div>
              <p className="text-xs leading-relaxed">{lang === 'id' ? t.textId : t.textEn}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleSend} className="p-3 border-t border-[#303030] flex gap-2 bg-[#141414]">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              lang === 'id'
                ? 'Ketik brief atau revisi terarah...'
                : 'Type a brief or targeted revision...'
            }
            className="flex-1 px-3.5 py-2 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{lang === 'id' ? 'Kirim' : 'Send'}</span>
          </button>
        </form>
      </div>

      <div className="lg:col-span-4 border border-[#303030] bg-[#171717] rounded-[6px] p-5 space-y-4">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#A0A0A0]">
          <Wrench className="w-3.5 h-3.5 text-[#E8E4DC]" />
          <span>{lang === 'id' ? 'STATUS SPESIFIKASI AKTIF' : 'ACTIVE SPEC SNAPSHOT'}</span>
        </div>
        <div className="space-y-2.5 font-mono text-xs">
          <div className="p-2.5 rounded-[4px] bg-[#101010] border border-[#282828]">
            <div className="text-[9px] text-[#707070]">GARMENT & FIT</div>
            <div className="text-[#F5F5F5] mt-0.5">
              {spec.garment.value} · {spec.fit.value}
            </div>
          </div>
          <div className="p-2.5 rounded-[4px] bg-[#101010] border border-[#282828]">
            <div className="text-[9px] text-[#707070]">PLACEMENT</div>
            <div className="text-[#F5F5F5] mt-0.5">
              {spec.placement.value} ({spec.placement.source})
            </div>
          </div>
          <div className="p-2.5 rounded-[4px] bg-[#101010] border border-[#282828]">
            <div className="text-[9px] text-[#707070]">PRINT METHOD</div>
            <div className="text-[#F5F5F5] mt-0.5">{spec.printMethod.value}</div>
          </div>
          <div className="p-2.5 rounded-[4px] bg-[#101010] border border-[#282828]">
            <div className="text-[9px] text-[#707070]">PALETTE</div>
            <div className="text-[#F5F5F5] mt-0.5">{spec.palette.value}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
