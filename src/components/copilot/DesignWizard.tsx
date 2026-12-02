'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sliders,
  Layers,
  ShieldCheck,
  Wand2,
  FileCheck2,
  ImagePlus,
  X,
} from 'lucide-react';
import {
  BackZoneOption,
  DesignBriefSpec,
  FieldSource,
  FrontZoneOption,
  PlacementOption,
  PrintSizeOption,
  applyTargetedPatch,
  parseBriefFromPrompt,
} from '@/lib/copilotEngine';
import { FitType, GarmentType, Language, PrintMethod } from '@/types/studio';

interface DesignWizardProps {
  spec: DesignBriefSpec;
  onChangeSpec: (next: DesignBriefSpec) => void;
  lang: Language;
  onGoToEditor: () => void;
}

const STEPS_META = [
  { num: 1, id: 'brief', labelId: 'Brief & Ide Awal', labelEn: 'Brief & Concept' },
  { num: 2, id: 'garment', labelId: 'Tipe & Potongan', labelEn: 'Garment & Fit' },
  { num: 3, id: 'placement', labelId: 'Posisi & Ukuran', labelEn: 'Placement & Size' },
  { num: 4, id: 'print', labelId: 'Metode Cetak', labelEn: 'Print Method' },
  { num: 5, id: 'style', labelId: 'Gaya Visual & Mood', labelEn: 'Visual Style & Mood' },
  { num: 6, id: 'palette', labelId: 'Warna & Tipografi', labelEn: 'Color & Typography' },
  { num: 7, id: 'density', labelId: 'Kepadatan & Layer', labelEn: 'Density & Layers' },
  { num: 8, id: 'approval', labelId: 'Gerbang Persetujuan', labelEn: 'Approval Gate' },
  { num: 9, id: 'summary', labelId: 'Ringkasan Master', labelEn: 'Master Summary' },
];

const GARMENTS: GarmentType[] = ['T-Shirt', 'Hoodie', 'Sweatshirt', 'Jersey', 'Long Sleeve', 'Tank Top'];
const FITS: FitType[] = ['Oversized', 'Regular', 'Boxy', 'Slim'];
const PLACEMENTS: PlacementOption[] = [
  'Full Back',
  'Center Chest',
  'Left Chest',
  'Front + Back',
  'Sleeve',
  'Bottom Hem',
];
const FRONT_ZONES: FrontZoneOption[] = ['Left Chest', 'Center Chest', 'Full Chest', 'None'];
const BACK_ZONES: BackZoneOption[] = ['Full Back', 'Upper Back Yoke', 'Lower Back Hem', 'None'];
const PRINT_SIZES: PrintSizeOption[] = [
  'Small (8-10 cm)',
  'Medium (18-22 cm)',
  'Large (28-32 cm)',
  'Oversized Master (35-42 cm)',
];
const PRINT_METHODS: PrintMethod[] = ['Screen Printing', 'DTF', 'DTG', 'Embroidery'];
const VISUAL_STYLES = [
  'Industrial Engraving & Hatching',
  'Archival Tarot & Mystical Linework',
  '90s Skate & Retro Streetwear',
  'Minimal High-Contrast Editorial',
  'Graphic Comic & Inked Illustration',
];
const PALETTES = [
  'Garment: Washed Charcoal (#181818) · Ink: Off-White (#E8E4DC)',
  'Garment: Jet Black (#101010) · Accent: Electric Lime (#D4F34A)',
  'Garment: Vintage Bone (#E8E4DC) · Ink: Charcoal (#101010)',
  'Garment: Deep Charcoal (#141414) · Accent: Crimson (#DC2626)',
];
const TYPOGRAPHIES = [
  'Editorial Serif + Technical Mono',
  'Technical Mono + Condensed Label',
  'Editorial Serif + Clean Sans',
  'Gothic Display + Minimalist Code',
];
const DENSITIES = [
  'Balanced Hero + Negative Space',
  'Minimalist Single Focal Point',
  'Rich Multi-Element Composition',
];

function SourceBadge({ source, lang }: { source: FieldSource; lang: Language }) {
  if (source === 'user') {
    return (
      <span className="px-1.5 py-0.5 rounded-[2px] border border-[#E8E4DC]/40 bg-[#E8E4DC]/10 font-mono text-[9px] text-[#E8E4DC]">
        {lang === 'id' ? 'Dipilih User' : 'User Selected'}
      </span>
    );
  }
  if (source === 'undecided') {
    return (
      <span className="px-1.5 py-0.5 rounded-[2px] border border-amber-400/40 bg-amber-400/10 font-mono text-[9px] text-amber-300">
        {lang === 'id' ? 'Perlu Konfirmasi' : 'Undecided'}
      </span>
    );
  }
  return (
    <span className="px-1.5 py-0.5 rounded-[2px] border border-[#D4F34A]/40 bg-[#D4F34A]/10 font-mono text-[9px] text-[#D4F34A]">
      {lang === 'id' ? 'Saran AI' : 'AI Recommended'}
    </span>
  );
}

export function DesignWizard({ spec, onChangeSpec, lang, onGoToEditor }: DesignWizardProps) {
  const [step, setStep] = useState<number>(1);
  const [promptDraft, setPromptDraft] = useState<string>(spec.rawPrompt);
  const [patchInput, setPatchInput] = useState<string>('');
  const [patchFeedback, setPatchFeedback] = useState<string>('');

  const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      const nextSpec: DesignBriefSpec = {
        ...spec,
        referenceImageName: file.name,
        referenceImageUrl: url,
      };
      onChangeSpec(nextSpec);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleClearReference = () => {
    onChangeSpec({
      ...spec,
      referenceImageName: '',
      referenceImageUrl: '',
    });
  };

  const handleParseBrief = () => {
    const parsed = parseBriefFromPrompt(promptDraft, spec, {
      name: spec.referenceImageName,
      dataUrl: spec.referenceImageUrl,
    });
    onChangeSpec(parsed);
    setStep(2);
  };

  const handleApplyPatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patchInput.trim()) return;
    const { updated, summaryId, summaryEn } = applyTargetedPatch(spec, patchInput);
    onChangeSpec(updated);
    setPatchFeedback(lang === 'id' ? summaryId : summaryEn);
    setPatchInput('');
  };

  const currentMeta = STEPS_META[step - 1] ?? STEPS_META[0];

  const matrixRows: Array<{
    key: string;
    labelId: string;
    labelEn: string;
    val: string;
    src: FieldSource;
    note: string;
  }> = [
    {
      key: 'garment',
      labelId: 'Garment',
      labelEn: 'Garment',
      val: spec.garment.value,
      src: spec.garment.source,
      note: lang === 'id' ? spec.garment.noteId : spec.garment.noteEn,
    },
    {
      key: 'fit',
      labelId: 'Potongan',
      labelEn: 'Fit',
      val: spec.fit.value,
      src: spec.fit.source,
      note: lang === 'id' ? spec.fit.noteId : spec.fit.noteEn,
    },
    {
      key: 'front',
      labelId: 'Front Spec',
      labelEn: 'Front Spec',
      val: `${spec.frontZone.value} (${spec.frontSize.value})`,
      src: spec.frontZone.source,
      note: lang === 'id' ? spec.frontZone.noteId : spec.frontZone.noteEn,
    },
    {
      key: 'back',
      labelId: 'Back Spec',
      labelEn: 'Back Spec',
      val: `${spec.backZone.value} (${spec.backSize.value})`,
      src: spec.backZone.source,
      note: lang === 'id' ? spec.backZone.noteId : spec.backZone.noteEn,
    },
    {
      key: 'print',
      labelId: 'Metode Cetak',
      labelEn: 'Print Method',
      val: spec.printMethod.value,
      src: spec.printMethod.source,
      note: lang === 'id' ? spec.printMethod.noteId : spec.printMethod.noteEn,
    },
    {
      key: 'style',
      labelId: 'Gaya Visual',
      labelEn: 'Visual Style',
      val: spec.visualStyle.value,
      src: spec.visualStyle.source,
      note: lang === 'id' ? spec.visualStyle.noteId : spec.visualStyle.noteEn,
    },
    {
      key: 'palette',
      labelId: 'Warna & Tinta',
      labelEn: 'Colorway',
      val: spec.palette.value,
      src: spec.palette.source,
      note: lang === 'id' ? spec.palette.noteId : spec.palette.noteEn,
    },
    {
      key: 'typo',
      labelId: 'Tipografi',
      labelEn: 'Typography',
      val: spec.typography.value,
      src: spec.typography.source,
      note: lang === 'id' ? spec.typography.noteId : spec.typography.noteEn,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#707070]">
              {lang === 'id'
                ? 'FASE 1 · WIZARD PERENCANAAN DESAIN 9-LANGKAH'
                : 'PHASE 1 · 9-STEP DESIGN PLANNING WIZARD'}
            </span>
            <h1 className="font-serif text-2xl text-[#F5F5F5]">
              {lang === 'id'
                ? `Langkah ${String(currentMeta.num).padStart(2, '0')} — ${currentMeta.labelId}`
                : `Step ${String(currentMeta.num).padStart(2, '0')} — ${currentMeta.labelEn}`}
            </h1>
          </div>
          <span className="font-mono text-xs text-[#A0A0A0]">
            {step} / {STEPS_META.length}
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5 pt-1">
          {STEPS_META.map((item) => {
            const active = item.num === step;
            const done = item.num < step;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => setStep(item.num)}
                className={`px-2 py-1.5 rounded-[3px] border font-mono text-[10px] text-left truncate transition-colors ${
                  active
                    ? 'bg-[#E8E4DC] text-[#101010] border-[#E8E4DC] font-semibold'
                    : done
                      ? 'bg-[#202020] text-[#E8E4DC] border-[#404040]'
                      : 'bg-[#101010] text-[#707070] border-[#282828] hover:text-[#A0A0A0]'
                }`}
              >
                {String(item.num).padStart(2, '0')}. {lang === 'id' ? item.labelId : item.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 border border-[#303030] bg-[#171717] rounded-[6px] p-6 flex flex-col justify-between space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#D4F34A]">
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'id'
                      ? 'Tulis Ide Konsep & Lampirkan Contoh Gambar'
                      : 'Describe Concept & Attach Reference Image'}
                  </span>
                </div>

                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] font-mono text-[11px] text-[#E8E4DC] cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5 text-[#D4F34A]" />
                  <span>{lang === 'id' ? 'Import Gambar Referensi' : 'Import Reference Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReferenceUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <p className="text-xs text-[#A0A0A0] leading-relaxed">
                {lang === 'id'
                  ? 'Ceritakan ide pakaian atau konsep yang kamu inginkan dan/atau lampirkan contoh gambar referensi agar konsepnya ikut tercantum pada spesifikasi.'
                  : 'Describe your garment idea naturally and/or attach a reference image so your concept is captured in the design brief.'}
              </p>

              {spec.referenceImageUrl && (
                <div className="p-3 rounded-[4px] bg-[#101010] border border-[#303030] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={spec.referenceImageUrl}
                      alt={spec.referenceImageName || 'Reference'}
                      className="w-12 h-12 rounded-[4px] object-cover border border-[#404040] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] uppercase text-[#D4F34A]">
                        {lang === 'id' ? 'REFERENSI GAMBAR TERPASANG' : 'REFERENCE IMAGE ATTACHED'}
                      </div>
                      <div className="text-xs text-[#F5F5F5] truncate">
                        {spec.referenceImageName || 'reference-image'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearReference}
                    className="p-1.5 rounded-[4px] border border-[#2C2C2C] text-[#A0A0A0] hover:text-rose-400"
                    title="Remove reference image"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <textarea
                rows={5}
                value={promptDraft}
                onChange={(e) => setPromptDraft(e.target.value)}
                placeholder={
                  lang === 'id'
                    ? 'Contoh: Kaos oversized hitam washed, grafis engraving industrial di punggung, sablon plastisol...'
                    : 'e.g., Washed charcoal oversized tee, industrial engraving graphic on full back, screen print...'
                }
                className="w-full p-3.5 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5] leading-relaxed"
              />

              <div className="flex flex-wrap gap-2">
                {[
                  {
                    labelId: 'Oversized Tee · Engraving Back',
                    labelEn: 'Oversized Tee · Engraving Back',
                    sampleId: 'Kaos oversized hitam washed dengan grafis engraving industrial di punggung penuh, sablon',
                    sampleEn: 'Washed charcoal oversized t-shirt with industrial engraving graphic on full back, screen printing',
                  },
                  {
                    labelId: 'Boxy Hoodie · Front & Back',
                    labelEn: 'Boxy Hoodie · Front & Back',
                    sampleId: 'Hoodie boxy warna bone dengan emblem dada kiri dan grafis tarot di punggung, DTF',
                    sampleEn: 'Boxy bone hoodie with left chest emblem and tarot graphic on back, DTF',
                  },
                ].map((preset) => (
                  <button
                    key={preset.labelEn}
                    type="button"
                    onClick={() => setPromptDraft(lang === 'id' ? preset.sampleId : preset.sampleEn)}
                    className="px-2.5 py-1 rounded-[3px] border border-[#2C2C2C] bg-[#101010] hover:border-[#505050] font-mono text-[10px] text-[#A0A0A0]"
                  >
                    + {lang === 'id' ? preset.labelId : preset.labelEn}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleParseBrief}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {lang === 'id' ? 'Uraikan Brief Menjadi Spesifikasi' : 'Parse Brief Into Structured Spec'}
                </span>
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#A0A0A0]">
                  {lang === 'id' ? 'Tipe Garment / Pakaian' : 'Garment Type'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {GARMENTS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() =>
                        onChangeSpec({
                          ...spec,
                          garment: {
                            value: g,
                            source: 'user',
                            noteId: 'Dipilih manual di Langkah 02.',
                            noteEn: 'Selected manually in Step 02.',
                          },
                        })
                      }
                      className={`p-3 rounded-[4px] border text-left font-mono text-xs ${
                        spec.garment.value === g
                          ? 'bg-[#202020] border-[#E8E4DC] text-[#F5F5F5]'
                          : 'bg-[#101010] border-[#2C2C2C] text-[#A0A0A0]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#A0A0A0]">
                  {lang === 'id' ? 'Potongan / Silhouette Fit' : 'Silhouette Fit'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {FITS.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() =>
                        onChangeSpec({
                          ...spec,
                          fit: {
                            value: f,
                            source: 'user',
                            noteId: 'Dipilih manual di Langkah 02.',
                            noteEn: 'Selected manually in Step 02.',
                          },
                        })
                      }
                      className={`p-3 rounded-[4px] border text-center font-mono text-xs ${
                        spec.fit.value === f
                          ? 'bg-[#202020] border-[#E8E4DC] text-[#F5F5F5]'
                          : 'bg-[#101010] border-[#2C2C2C] text-[#A0A0A0]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#A0A0A0]">
                  {lang === 'id' ? 'Mode Penempatan Cetak' : 'Placement Mode'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PLACEMENTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() =>
                        onChangeSpec({
                          ...spec,
                          placement: {
                            value: p,
                            source: 'user',
                            noteId: 'Dipilih di Langkah 03.',
                            noteEn: 'Selected in Step 03.',
                          },
                        })
                      }
                      className={`p-2.5 rounded-[4px] border font-mono text-xs text-left ${
                        spec.placement.value === p
                          ? 'bg-[#202020] border-[#E8E4DC] text-[#F5F5F5]'
                          : 'bg-[#101010] border-[#2C2C2C] text-[#A0A0A0]'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#282828]">
                <div className="space-y-2">
                  <span className="block font-mono text-[10px] uppercase text-[#D4F34A]">
                    FRONT ZONE & SIZE
                  </span>
                  <select
                    value={spec.frontZone.value}
                    onChange={(e) =>
                      onChangeSpec({
                        ...spec,
                        frontZone: {
                          value: e.target.value as FrontZoneOption,
                          source: 'user',
                          noteId: 'Zona depan diperbarui.',
                          noteEn: 'Front zone updated.',
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] text-xs text-[#F5F5F5]"
                  >
                    {FRONT_ZONES.map((fz) => (
                      <option key={fz} value={fz}>
                        {fz}
                      </option>
                    ))}
                  </select>
                  <select
                    value={spec.frontSize.value}
                    onChange={(e) =>
                      onChangeSpec({
                        ...spec,
                        frontSize: {
                          value: e.target.value as PrintSizeOption,
                          source: 'user',
                          noteId: 'Ukuran depan diperbarui.',
                          noteEn: 'Front size updated.',
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] text-xs text-[#F5F5F5]"
                  >
                    {PRINT_SIZES.map((ps) => (
                      <option key={ps} value={ps}>
                        {ps}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <span className="block font-mono text-[10px] uppercase text-[#E8E4DC]">
                    BACK ZONE & SIZE
                  </span>
                  <select
                    value={spec.backZone.value}
                    onChange={(e) =>
                      onChangeSpec({
                        ...spec,
                        backZone: {
                          value: e.target.value as BackZoneOption,
                          source: 'user',
                          noteId: 'Zona belakang diperbarui.',
                          noteEn: 'Back zone updated.',
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] text-xs text-[#F5F5F5]"
                  >
                    {BACK_ZONES.map((bz) => (
                      <option key={bz} value={bz}>
                        {bz}
                      </option>
                    ))}
                  </select>
                  <select
                    value={spec.backSize.value}
                    onChange={(e) =>
                      onChangeSpec({
                        ...spec,
                        backSize: {
                          value: e.target.value as PrintSizeOption,
                          source: 'user',
                          noteId: 'Ukuran belakang diperbarui.',
                          noteEn: 'Back size updated.',
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-[4px] bg-[#101010] border border-[#303030] text-xs text-[#F5F5F5]"
                  >
                    {PRINT_SIZES.map((ps) => (
                      <option key={ps} value={ps}>
                        {ps}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <label className="block font-mono text-[10px] uppercase tracking-widest text-[#A0A0A0]">
                {lang === 'id' ? 'Pilih Metode Produksi & Cetak' : 'Select Print & Production Method'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PRINT_METHODS.map((pm) => (
                  <button
                    key={pm}
                    type="button"
                    onClick={() =>
                      onChangeSpec({
                        ...spec,
                        printMethod: {
                          value: pm,
                          source: 'user',
                          noteId: 'Dipilih di Langkah 04.',
                          noteEn: 'Selected in Step 04.',
                        },
                      })
                    }
                    className={`p-4 rounded-[4px] border text-left space-y-1 ${
                      spec.printMethod.value === pm
                        ? 'bg-[#202020] border-[#E8E4DC] text-[#F5F5F5]'
                        : 'bg-[#101010] border-[#2C2C2C] text-[#A0A0A0]'
                    }`}
                  >
                    <div className="font-mono text-xs font-semibold">{pm}</div>
                    <div className="font-mono text-[10px] text-[#707070]">
                      {pm === 'Embroidery'
                        ? 'Stitches · Crest & Monogram'
                        : pm === 'Screen Printing'
                          ? 'Spot Ink · Batch Production'
                          : '300 DPI · Full Detail'}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-3">
              <label className="block font-mono text-[10px] uppercase tracking-widest text-[#A0A0A0]">
                {lang === 'id' ? 'Arah Gaya Visual' : 'Visual Style Direction'}
              </label>
              <div className="space-y-2">
                {VISUAL_STYLES.map((vs) => (
                  <button
                    key={vs}
                    type="button"
                    onClick={() =>
                      onChangeSpec({
                        ...spec,
                        visualStyle: {
                          value: vs,
                          source: 'user',
                          noteId: 'Dipilih di Langkah 05.',
                          noteEn: 'Selected in Step 05.',
                        },
                      })
                    }
                    className={`w-full p-3 rounded-[4px] border text-left font-mono text-xs ${
                      spec.visualStyle.value === vs
                        ? 'bg-[#202020] border-[#E8E4DC] text-[#F5F5F5]'
                        : 'bg-[#101010] border-[#2C2C2C] text-[#A0A0A0]'
                    }`}
                  >
                    {vs}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#A0A0A0]">
                  {lang === 'id' ? 'Palet Kain & Tinta' : 'Fabric & Ink Palette'}
                </label>
                <div className="space-y-2">
                  {PALETTES.map((pal) => (
                    <button
                      key={pal}
                      type="button"
                      onClick={() =>
                        onChangeSpec({
                          ...spec,
                          palette: {
                            value: pal,
                            source: 'user',
                            noteId: 'Dipilih di Langkah 06.',
                            noteEn: 'Selected in Step 06.',
                          },
                        })
                      }
                      className={`w-full p-3 rounded-[4px] border text-left font-mono text-xs ${
                        spec.palette.value === pal
                          ? 'bg-[#202020] border-[#E8E4DC] text-[#F5F5F5]'
                          : 'bg-[#101010] border-[#2C2C2C] text-[#A0A0A0]'
                      }`}
                    >
                      {pal}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#A0A0A0]">
                  {lang === 'id' ? 'Pasangan Tipografi' : 'Typography Pairing'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {TYPOGRAPHIES.map((ty) => (
                    <button
                      key={ty}
                      type="button"
                      onClick={() =>
                        onChangeSpec({
                          ...spec,
                          typography: {
                            value: ty,
                            source: 'user',
                            noteId: 'Dipilih di Langkah 06.',
                            noteEn: 'Selected in Step 06.',
                          },
                        })
                      }
                      className={`p-2.5 rounded-[4px] border text-left font-mono text-[11px] ${
                        spec.typography.value === ty
                          ? 'bg-[#202020] border-[#E8E4DC] text-[#F5F5F5]'
                          : 'bg-[#101010] border-[#2C2C2C] text-[#A0A0A0]'
                      }`}
                    >
                      {ty}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#A0A0A0]">
                <Layers className="w-3.5 h-3.5 text-[#E8E4DC]" />
                <span>
                  {lang === 'id' ? 'Kepadatan Komposisi & Layer' : 'Composition Density & Layers'}
                </span>
              </div>
              <div className="space-y-2">
                {DENSITIES.map((den) => (
                  <button
                    key={den}
                    type="button"
                    onClick={() =>
                      onChangeSpec({
                        ...spec,
                        density: {
                          value: den,
                          source: 'user',
                          noteId: 'Dipilih di Langkah 07.',
                          noteEn: 'Selected in Step 07.',
                        },
                      })
                    }
                    className={`w-full p-3 rounded-[4px] border text-left font-mono text-xs ${
                      spec.density.value === den
                        ? 'bg-[#202020] border-[#E8E4DC] text-[#F5F5F5]'
                        : 'bg-[#101010] border-[#2C2C2C] text-[#A0A0A0]'
                    }`}
                  >
                    {den}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 8 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#D4F34A]">
                <ShieldCheck className="w-4 h-4" />
                <span>{lang === 'id' ? 'Gerbang Persetujuan Spesifikasi' : 'Specification Approval Gate'}</span>
              </div>
              <p className="text-xs text-[#A0A0A0] leading-relaxed">
                {lang === 'id'
                  ? 'Setujui spesifikasi terstruktur sebelum dibawa ke Kanvas Layer non-destruktif.'
                  : 'Approve the structured specification before opening the non-destructive Layered Canvas.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onChangeSpec({ ...spec, approvalMode: 'require-approval' })}
                  className={`p-3.5 rounded-[4px] border text-left font-mono text-xs ${
                    spec.approvalMode === 'require-approval'
                      ? 'bg-[#202020] border-[#E8E4DC] text-[#F5F5F5]'
                      : 'bg-[#101010] border-[#2C2C2C] text-[#A0A0A0]'
                  }`}
                >
                  Require Approval (Recommended)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSpec({ ...spec, approvalMode: 'auto-continue' })}
                  className={`p-3.5 rounded-[4px] border text-left font-mono text-xs ${
                    spec.approvalMode === 'auto-continue'
                      ? 'bg-[#202020] border-[#E8E4DC] text-[#F5F5F5]'
                      : 'bg-[#101010] border-[#2C2C2C] text-[#A0A0A0]'
                  }`}
                >
                  Auto-Continue Flow
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onChangeSpec({ ...spec, approved: true });
                  setStep(9);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {lang === 'id' ? 'Setujui Spesifikasi Desain' : 'Approve Design Specification'}
                </span>
              </button>
            </div>
          )}

          {step === 9 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#E8E4DC]">
                <FileCheck2 className="w-4 h-4 text-[#D4F34A]" />
                <span>{lang === 'id' ? 'Ringkasan Spesifikasi Master' : 'Master Specification Summary'}</span>
              </div>

              <div className="p-4 rounded-[4px] bg-[#101010] border border-[#2C2C2C] space-y-2 font-mono text-xs">
                <div>
                  <span className="text-[#707070]">TITLE:</span>{' '}
                  <span className="text-[#F5F5F5]">{spec.title}</span>
                </div>
                <div>
                  <span className="text-[#707070]">GARMENT:</span>{' '}
                  <span className="text-[#F5F5F5]">
                    {spec.garment.value} ({spec.fit.value})
                  </span>
                </div>
                <div>
                  <span className="text-[#707070]">FRONT:</span>{' '}
                  <span className="text-[#E8E4DC]">
                    {spec.frontZone.value} · {spec.frontSize.value}
                  </span>
                </div>
                <div>
                  <span className="text-[#707070]">BACK:</span>{' '}
                  <span className="text-[#E8E4DC]">
                    {spec.backZone.value} · {spec.backSize.value}
                  </span>
                </div>
                <div>
                  <span className="text-[#707070]">PRINT:</span>{' '}
                  <span className="text-[#F5F5F5]">{spec.printMethod.value}</span>
                </div>
                {spec.referenceImageName && (
                  <div>
                    <span className="text-[#707070]">REFERENCE:</span>{' '}
                    <span className="text-[#D4F34A]">{spec.referenceImageName}</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={onGoToEditor}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs"
              >
                <Layers className="w-4 h-4" />
                <span>
                  {lang === 'id' ? 'Bawa ke Kanvas Layer (Fase 3)' : 'Open in Layered Canvas (Phase 3)'}
                </span>
              </button>
            </div>
          )}

          <div className="pt-4 border-t border-[#303030] flex items-center justify-between">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#303030] bg-[#101010] disabled:opacity-40 font-mono text-xs text-[#E8E4DC]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === 'id' ? 'Sebelumnya' : 'Previous'}</span>
            </button>

            <button
              type="button"
              disabled={step === 9}
              onClick={() => setStep((s) => Math.min(9, s + 1))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#303030] bg-[#202020] disabled:opacity-40 font-mono text-xs text-[#E8E4DC]"
            >
              <span>{lang === 'id' ? 'Berikutnya' : 'Next'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#303030] pb-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#A0A0A0]">
                {lang === 'id' ? 'MATRIKS SPESIFIKASI & SUMBER' : 'SPECIFICATION & SOURCE MATRIX'}
              </span>
              <span className="font-mono text-[10px] text-[#707070]">{spec.title}</span>
            </div>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {matrixRows.map((row) => (
                <div
                  key={row.key}
                  className="p-2.5 rounded-[4px] bg-[#101010] border border-[#262626] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase text-[#707070]">
                      {lang === 'id' ? row.labelId : row.labelEn}
                    </span>
                    <SourceBadge source={row.src} lang={lang} />
                  </div>
                  <div className="text-xs font-medium text-[#F5F5F5]">{row.val}</div>
                  <div className="font-mono text-[10px] text-[#707070]">{row.note}</div>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleApplyPatch}
            className="border border-[#303030] bg-[#171717] rounded-[6px] p-4 space-y-2.5"
          >
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#D4F34A]">
              <Sliders className="w-3.5 h-3.5" />
              <span>{lang === 'id' ? 'Revisi Terarah (Patch)' : 'Targeted Revision Patch'}</span>
            </div>
            <p className="font-mono text-[10px] text-[#707070]">
              {lang === 'id'
                ? 'Ubah satu bagian spesifik tanpa mereset detail lain (misal: "pindahkan ke left chest" atau "ganti bordir").'
                : 'Patch a single detail without resetting other fields (e.g., "move to left chest" or "switch to embroidery").'}
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={patchInput}
                onChange={(e) => setPatchInput(e.target.value)}
                placeholder={
                  lang === 'id' ? 'Instruksi revisi terarah...' : 'Targeted patch instruction...'
                }
                className="flex-1 px-3 py-1.5 rounded-[4px] bg-[#101010] border border-[#303030] focus:border-[#E8E4DC] focus:outline-none text-xs text-[#F5F5F5]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-[4px] bg-[#E8E4DC] text-[#101010] font-medium text-xs shrink-0"
              >
                Apply
              </button>
            </div>
            {patchFeedback && (
              <div className="font-mono text-[10px] text-[#D4F34A] pt-0.5">{patchFeedback}</div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
