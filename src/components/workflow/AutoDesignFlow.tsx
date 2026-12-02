'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles, ArrowRight, Layers, Type, Shapes, SlidersHorizontal } from 'lucide-react';
import { DesignBriefSpec, parseBriefFromPrompt } from '@/lib/copilotEngine';
import { CanvasLayer } from '@/components/editor/LayeredCanvasEditor';
import { Language } from '@/types/studio';

export interface SplitDesignBundle {
  ideaTitle: string;
  ideaAngle: string;
  mainGraphicLabel: string;
  typographyText: string;
  typographyStyle: 'serif' | 'mono' | 'sans' | 'gothic';
  supportingElementLabel: string;
  accentColor: string;
}

interface IdeaOption {
  id: string;
  code: string;
  title: string;
  angle: string;
  summary: string;
  mainGraphicLabel: string;
  typographyText: string;
  typographyStyle: 'serif' | 'mono' | 'sans' | 'gothic';
  supportingElementLabel: string;
  accentColor: string;
}

interface AutoDesignFlowProps {
  spec: DesignBriefSpec;
  onChangeSpec: React.Dispatch<React.SetStateAction<DesignBriefSpec>>;
  onSendBundleToCanvas: (bundle: SplitDesignBundle) => void;
  onGoManualCanvas: () => void;
  lang: Language;
  initialMode?: 'ideas' | 'split';
  bundle: SplitDesignBundle | null;
}

function buildThreeIdeas(rawPrompt: string, currentSpec: DesignBriefSpec): IdeaOption[] {
  const cleanPrompt = rawPrompt.trim() || currentSpec.rawPrompt.trim() || 'Oversized Streetwear Graphic';
  const shortTopic =
    cleanPrompt.length > 36 ? cleanPrompt.slice(0, 36).trim() + '...' : cleanPrompt;
  const baseTitle =
    currentSpec.title && currentSpec.title !== 'Untitled Studio Master'
      ? currentSpec.title
      : 'VELTORA // 01';

  const palettePick = currentSpec.palette.value.includes('#D4F34A')
    ? '#D4F34A'
    : currentSpec.palette.value.includes('Crimson')
      ? '#DC2626'
      : '#E8E4DC';

  return [
    {
      id: 'idea-a',
      code: 'OPSI A · CENTER STATEMENT',
      title: `${baseTitle} — Core Emblem`,
      angle: 'Komposisi tengah seimbang dengan tipografi tegas di bawah grafis.',
      summary: `Fokus pada bentuk utama "${shortTopic}" di tengah kanvas dengan frame garis tipis.`,
      mainGraphicLabel: `Grafis Utama: ${shortTopic}`,
      typographyText: `${baseTitle} · CORE`,
      typographyStyle: 'mono',
      supportingElementLabel: 'Garis Bingkai Presisi & Penanda Koordinat',
      accentColor: palettePick,
    },
    {
      id: 'idea-b',
      code: 'OPSI B · BACK ARCHIVE LAYOUT',
      title: `${baseTitle} — Back Editorial`,
      angle: 'Grafis besar di punggung dipadukan label editorial & aksen nomor seri.',
      summary: `Menonjolkan karakter "${shortTopic}" dengan tata letak arsip punggung yang lega.`,
      mainGraphicLabel: `Ilustrasi Punggung: ${shortTopic}`,
      typographyText: shortTopic.toUpperCase(),
      typographyStyle: 'serif',
      supportingElementLabel: 'Garis Pemisah Horizontal & Tag Seri',
      accentColor: palettePick,
    },
    {
      id: 'idea-c',
      code: 'OPSI C · UTILITY GRID SYSTEM',
      title: `${baseTitle} — Utility Spec`,
      angle: 'Susunan modular gaya teknis dengan tipografi bold dan aksen sudut.',
      summary: `Memecah elemen "${shortTopic}" menjadi blok terukur agar mudah diatur di kanvas.`,
      mainGraphicLabel: `Modul Grafis Utama: ${shortTopic}`,
      typographyText: `SPEC // ${shortTopic.slice(0, 18).toUpperCase()}`,
      typographyStyle: 'sans',
      supportingElementLabel: 'Aksen Sudut Geometris & Garis Grid',
      accentColor: palettePick,
    },
  ];
}

export function AutoDesignFlow({
  spec,
  onChangeSpec,
  onSendBundleToCanvas,
  onGoManualCanvas,
  lang,
  initialMode = 'ideas',
  bundle,
}: AutoDesignFlowProps) {
  const [promptInput, setPromptInput] = useState<string>(spec.rawPrompt || '');
  const [ideas, setIdeas] = useState<IdeaOption[]>(() =>
    buildThreeIdeas(spec.rawPrompt || '', spec)
  );
  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);
  const [isBuilding, setIsBuilding] = useState<boolean>(false);
  const [buildStepText, setBuildStepText] = useState<string>('');
  const [viewStage, setViewStage] = useState<'ideas' | 'split'>(
    initialMode === 'split' && bundle ? 'split' : 'ideas'
  );

  useEffect(() => {
    if (initialMode === 'split' && bundle) {
      setViewStage('split');
    } else if (initialMode === 'ideas') {
      setViewStage('ideas');
    }
  }, [initialMode, bundle]);

  const handleGenerateIdeas = () => {
    const nextSpec = promptInput.trim() ? parseBriefFromPrompt(promptInput) : spec;
    if (promptInput.trim()) {
      onChangeSpec(nextSpec);
    }
    setIdeas(buildThreeIdeas(promptInput, nextSpec));
    setSelectedIdeaId(null);
    setViewStage('ideas');
  };

  const handleSelectIdea = (idea: IdeaOption) => {
    setSelectedIdeaId(idea.id);
    setIsBuilding(true);
    setBuildStepText(
      lang === 'id'
        ? 'Langkah 1/3 · Menyusun struktur gambar utama...'
        : 'Step 1/3 · Structuring main graphic...'
    );

    const timer1 = window.setTimeout(() => {
      setBuildStepText(
        lang === 'id'
          ? 'Langkah 2/3 · Merapikan tipografi & proporsi...'
          : 'Step 2/3 · Refining typography & scale...'
      );
    }, 550);

    const timer2 = window.setTimeout(() => {
      setBuildStepText(
        lang === 'id'
          ? 'Langkah 3/3 · Memisahkan elemen pendukung siap masuk kanvas...'
          : 'Step 3/3 · Separating supporting elements for canvas...'
      );
    }, 1100);

    const timer3 = window.setTimeout(() => {
      const nextBundle: SplitDesignBundle = {
        ideaTitle: idea.title,
        ideaAngle: idea.angle,
        mainGraphicLabel: idea.mainGraphicLabel,
        typographyText: idea.typographyText,
        typographyStyle: idea.typographyStyle,
        supportingElementLabel: idea.supportingElementLabel,
        accentColor: idea.accentColor,
      };
      onSendBundleToCanvas(nextBundle);
      setIsBuilding(false);
      setViewStage('split');
    }, 1650);

    return () => {
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
      window.clearTimeout(timer3);
    };
  };

  return (
    <div className="space-y-6">
      <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-5 lg:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#D4F34A]">
              {lang === 'id' ? 'ALUR SEMI-OTOMATIS & MANUAL' : 'SEMI-AUTO & MANUAL FLOW'}
            </span>
            <h2 className="font-serif text-2xl text-[#F5F5F5] mt-0.5">
              {viewStage === 'ideas'
                ? lang === 'id'
                  ? 'Tahap 1 · Masukkan Ide & Pilih Konsep Desain'
                  : 'Stage 1 · Enter Prompt & Pick Design Concept'
                : lang === 'id'
                  ? 'Tahap 2 · Hasil Komponen Terpisah Sebelum Masuk Kanvas'
                  : 'Stage 2 · Separated Components Ready for Canvas'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onGoManualCanvas}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] font-mono text-xs text-[#E8E4DC] transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#D4F34A]" />
            <span>
              {lang === 'id'
                ? 'Jalur Manual · Langsung ke Kanvas'
                : 'Manual Flow · Go Straight to Canvas'}
            </span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder={
              lang === 'id'
                ? 'Tulis konsep desain (misal: kaos oversized hitam, tema garis brutalist, warna cream)...'
                : 'Describe your concept (e.g., oversized black tee, brutalist line art, cream ink)...'
            }
            className="flex-1 px-4 py-2.5 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5] placeholder:text-[#707070]"
          />
          <button
            type="button"
            onClick={handleGenerateIdeas}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs transition-colors shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{lang === 'id' ? 'Buat 3 Pilihan Ide' : 'Generate 3 Ideas'}</span>
          </button>
        </div>
      </div>

      {isBuilding && (
        <div className="border border-[#D4F34A]/50 bg-[#171717] rounded-[6px] p-6 space-y-3">
          <div className="flex items-center gap-2.5 font-mono text-xs text-[#D4F34A]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D4F34A] animate-ping" />
            <span>
              {lang === 'id' ? 'SEDANG MEMPROSES DESAIN...' : 'BUILDING DESIGN COMPONENTS...'}
            </span>
          </div>
          <p className="text-sm text-[#F5F5F5]">{buildStepText}</p>
          <div className="w-full h-1.5 bg-[#101010] rounded-full overflow-hidden">
            <div className="h-full bg-[#D4F34A] w-2/3 transition-all duration-500" />
          </div>
        </div>
      )}

      {!isBuilding && viewStage === 'ideas' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ideas.map((idea) => {
            const isPicked = selectedIdeaId === idea.id;
            return (
              <div
                key={idea.id}
                className={`border rounded-[6px] p-5 flex flex-col justify-between space-y-4 transition-colors ${
                  isPicked
                    ? 'border-[#D4F34A] bg-[#1c1c1c]'
                    : 'border-[#303030] bg-[#171717] hover:border-[#505050]'
                }`}
              >
                <div className="space-y-2.5">
                  <span className="inline-block font-mono text-[10px] tracking-widest uppercase text-[#A0A0A0]">
                    {idea.code}
                  </span>
                  <h3 className="font-serif text-xl text-[#F5F5F5]">{idea.title}</h3>
                  <p className="text-xs text-[#A0A0A0] leading-relaxed">{idea.angle}</p>
                  <div className="pt-2 border-t border-[#282828] space-y-1 font-mono text-[11px] text-[#E8E4DC]">
                    <div>- {idea.mainGraphicLabel}</div>
                    <div>- Teks: &quot;{idea.typographyText}&quot;</div>
                    <div>- Pendukung: {idea.supportingElementLabel}</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectIdea(idea)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs transition-colors"
                >
                  <span>{lang === 'id' ? 'Pilih Ide & Proses' : 'Select & Build'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {!isBuilding && viewStage === 'split' && bundle && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-mono text-[10px] tracking-widest uppercase text-[#A0A0A0]">
                {bundle.ideaTitle} · {bundle.ideaAngle}
              </span>
              <p className="text-xs text-[#A0A0A0] mt-0.5">
                {lang === 'id'
                  ? 'Periksa 3 komponen terpisah di bawah ini. Saat lanjut ke kanvas, semuanya jadi layer terpisah yang bisa kamu geser & atur sendiri.'
                  : 'Review the 3 separated parts below. Moving to canvas turns each into an editable layer.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setViewStage('ideas')}
              className="px-3 py-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] font-mono text-xs text-[#E8E4DC]"
            >
              {lang === 'id' ? 'Ganti Pilihan Ide' : 'Change Idea'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-5 space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs uppercase text-[#D4F34A]">
                <Layers className="w-4 h-4" />
                <span>{lang === 'id' ? '1. Gambar Utama' : '1. Main Graphic'}</span>
              </div>
              <div className="aspect-square rounded-[4px] border border-dashed border-[#383838] bg-[#101010] flex flex-col items-center justify-center p-4 text-center">
                <div
                  className="w-24 h-24 rounded-full border-2 flex items-center justify-center font-serif italic text-xl"
                  style={{ borderColor: bundle.accentColor, color: bundle.accentColor }}
                >
                  CORE
                </div>
                <span className="mt-3 font-mono text-[11px] text-[#E8E4DC]">
                  {bundle.mainGraphicLabel}
                </span>
              </div>
            </div>

            <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-5 space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs uppercase text-[#D4F34A]">
                <Type className="w-4 h-4" />
                <span>{lang === 'id' ? '2. Tipografi' : '2. Typography'}</span>
              </div>
              <div className="aspect-square rounded-[4px] border border-dashed border-[#383838] bg-[#101010] flex flex-col items-center justify-center p-4 text-center">
                <span
                  className="text-xl font-bold tracking-wider break-words"
                  style={{ color: bundle.accentColor }}
                >
                  {bundle.typographyText}
                </span>
                <span className="mt-2 font-mono text-[10px] text-[#A0A0A0] uppercase">
                  Style: {bundle.typographyStyle}
                </span>
              </div>
            </div>

            <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-5 space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs uppercase text-[#D4F34A]">
                <Shapes className="w-4 h-4" />
                <span>{lang === 'id' ? '3. Elemen Pendukung' : '3. Supporting Element'}</span>
              </div>
              <div className="aspect-square rounded-[4px] border border-dashed border-[#383838] bg-[#101010] flex flex-col items-center justify-center p-4 text-center">
                <div
                  className="w-32 h-20 border flex items-center justify-center font-mono text-[10px]"
                  style={{ borderColor: bundle.accentColor, color: bundle.accentColor }}
                >
                  [ FRAME // GRID ]
                </div>
                <span className="mt-3 font-mono text-[11px] text-[#E8E4DC]">
                  {bundle.supportingElementLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => onSendBundleToCanvas(bundle)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-semibold text-xs transition-colors"
            >
              <span>
                {lang === 'id'
                  ? 'Kirim ke Kanvas & Atur Tata Letak ->'
                  : 'Send to Canvas & Arrange Layout ->'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}