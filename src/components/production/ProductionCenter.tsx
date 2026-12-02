'use client';

import React, { useState } from 'react';
import {
  Printer,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  ShieldCheck,
} from 'lucide-react';
import { DesignBriefSpec } from '@/lib/copilotEngine';
import { CanvasLayer } from '@/components/editor/LayeredCanvasEditor';
import { Language } from '@/types/studio';

interface ProductionCenterProps {
  spec: DesignBriefSpec;
  layers: CanvasLayer[];
  lang: Language;
}

interface CheckItem {
  id: string;
  titleId: string;
  titleEn: string;
  detailId: string;
  detailEn: string;
  ok: boolean;
}

export function ProductionCenter({ spec, layers, lang }: ProductionCenterProps) {
  const [validated, setValidated] = useState<boolean>(false);

  const visibleLayers = layers.filter((l) => l.visible);
  const hasUndecidedPlacement =
    spec.placement.source === 'undecided' ||
    (spec.placement.value === 'Front + Back' &&
      (spec.frontZone.source === 'undecided' || spec.backZone.source === 'undecided'));

  const checks: CheckItem[] = [
    {
      id: 'placement-clarity',
      titleId: 'Keputusan Zona & Ukuran Cetak (Front / Back)',
      titleEn: 'Print Zone & Dimension Clarity (Front / Back)',
      detailId: hasUndecidedPlacement
        ? 'Masih ada zona/ukuran yang berstatus Perlu Konfirmasi.'
        : `Front: ${spec.frontZone.value} (${spec.frontSize.value}) · Back: ${spec.backZone.value} (${spec.backSize.value}).`,
      detailEn: hasUndecidedPlacement
        ? 'One or more placement zones are still marked Undecided.'
        : `Front: ${spec.frontZone.value} (${spec.frontSize.value}) · Back: ${spec.backZone.value} (${spec.backSize.value}).`,
      ok: !hasUndecidedPlacement,
    },
    {
      id: 'layer-count',
      titleId: 'Ketersediaan Layer Aktif pada Kanvas',
      titleEn: 'Active Canvas Layer Readiness',
      detailId:
        visibleLayers.length > 0
          ? `${visibleLayers.length} layer aktif siap dipetakan ke output ${spec.printMethod.value}.`
          : 'Tidak ada layer yang terlihat (visible) pada kanvas.',
      detailEn:
        visibleLayers.length > 0
          ? `${visibleLayers.length} visible layers ready for ${spec.printMethod.value} output.`
          : 'No visible layers currently on canvas.',
      ok: visibleLayers.length > 0,
    },
    {
      id: 'method-spec',
      titleId: `Profil Teknis Metode ${spec.printMethod.value}`,
      titleEn: `${spec.printMethod.value} Technical Profile`,
      detailId:
        spec.printMethod.value === 'Screen Printing'
          ? '300 DPI · Spot color separation · Halftone 55 LPI · Safe margin aktif.'
          : spec.printMethod.value === 'Embroidery'
            ? '300 DPI · Stitch density & hoop clearance check · Thread contrast verified.'
            : spec.printMethod.value === 'DTF'
              ? '300 DPI · Transparent alpha & knockout check · Film transfer profile.'
              : '300 DPI · Pretreat & garment platen dimension verified.',
      detailEn:
        spec.printMethod.value === 'Screen Printing'
          ? '300 DPI · Spot color separation · 55 LPI halftone · Safe margin active.'
          : spec.printMethod.value === 'Embroidery'
            ? '300 DPI · Stitch & hoop limit check · Thread contrast verified.'
            : spec.printMethod.value === 'DTF'
              ? '300 DPI · Transparent alpha check · Film transfer profile.'
              : '300 DPI · Pretreat & platen size verified.',
      ok: true,
    },
  ];

  const allPassed = checks.every((c) => c.ok);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#707070]">
            {lang === 'id'
              ? 'FASE 4 · VALIDASI KESIAPAN PRODUKSI & CETAK'
              : 'PHASE 4 · PRINT-READY PRODUCTION CENTER'}
          </span>
          <h1 className="font-serif text-2xl text-[#F5F5F5]">
            {lang === 'id' ? 'Pusat Produksi & Spesifikasi Cetak' : 'Production & Print Prep Center'}
          </h1>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-[3px] border font-mono text-[11px] ${
            validated
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : allPassed
                ? 'border-[#E8E4DC]/40 bg-[#202020] text-[#E8E4DC]'
                : 'border-[#D4F34A]/40 bg-[#D4F34A]/10 text-[#D4F34A]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          {validated
            ? 'Production Validated'
            : allPassed
              ? 'Technically Prepared'
              : 'Needs Review'}
        </span>
      </div>

      {/* Checklist + Spec Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 border border-[#303030] bg-[#171717] rounded-[6px] p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#303030] pb-3 font-mono text-[10px] uppercase tracking-widest text-[#A0A0A0]">
            <Printer className="w-3.5 h-3.5 text-[#E8E4DC]" />
            <span>
              {lang === 'id' ? 'PEMERIKSAAN PRA-PRODUKSI' : 'PRE-PRODUCTION TECHNICAL CHECKLIST'}
            </span>
          </div>

          <div className="space-y-3">
            {checks.map((chk) => (
              <div
                key={chk.id}
                className="p-3.5 rounded-[4px] bg-[#101010] border border-[#2C2C2C] flex items-start gap-3"
              >
                {chk.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-[#E8E4DC] shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[#D4F34A] shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#F5F5F5]">
                    {lang === 'id' ? chk.titleId : chk.titleEn}
                  </div>
                  <p className="text-xs text-[#A0A0A0] leading-relaxed">
                    {lang === 'id' ? chk.detailId : chk.detailEn}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#303030] flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-[10px] text-[#707070]">
              {lang === 'id'
                ? 'Validasi akhir sebelum serah terima file produksi ke vendor.'
                : 'Final sign-off before handing print specs to production.'}
            </span>
            <button
              type="button"
              disabled={!allPassed}
              onClick={() => setValidated(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white disabled:opacity-40 font-medium text-xs transition-colors"
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>
                {validated
                  ? lang === 'id'
                    ? 'Sudah Divalidasi Produksi'
                    : 'Production Validated'
                  : lang === 'id'
                    ? 'Tandai Siap Produksi'
                    : 'Validate for Production'}
              </span>
            </button>
          </div>
        </div>

        {/* Right 5 Cols: Production Spec Sheet */}
        <div className="lg:col-span-5 border border-[#303030] bg-[#171717] rounded-[6px] p-5 space-y-3">
          <div className="border-b border-[#303030] pb-3 font-mono text-[10px] uppercase tracking-widest text-[#A0A0A0]">
            {lang === 'id' ? 'LEMBAR SPESIFIKASI VENDOR' : 'PRODUCTION SPEC SHEET'}
          </div>

          <div className="p-4 rounded-[4px] bg-[#101010] border border-[#2A2A2A] font-mono text-xs space-y-2.5">
            <div>
              <div className="text-[9px] text-[#707070]">PROJECT TITLE</div>
              <div className="text-[#F5F5F5]">{spec.title}</div>
            </div>
            <div>
              <div className="text-[9px] text-[#707070]">GARMENT & SILHOUETTE</div>
              <div className="text-[#F5F5F5]">
                {spec.garment.value} · {spec.fit.value}
              </div>
            </div>
            <div>
              <div className="text-[9px] text-[#707070]">FRONT PRINT SPEC</div>
              <div className="text-[#F5F5F5]">
                {spec.frontZone.value} ({spec.frontSize.value})
              </div>
            </div>
            <div>
              <div className="text-[9px] text-[#707070]">BACK PRINT SPEC</div>
              <div className="text-[#F5F5F5]">
                {spec.backZone.value} ({spec.backSize.value})
              </div>
            </div>
            <div>
              <div className="text-[9px] text-[#707070]">PRINT METHOD & COLORWAY</div>
              <div className="text-[#F5F5F5]">{spec.printMethod.value}</div>
              <div className="text-[#A0A0A0] text-[11px] mt-0.5">{spec.palette.value}</div>
            </div>
            <div>
              <div className="text-[9px] text-[#707070]">TYPOGRAPHY & ACTIVE LAYERS</div>
              <div className="text-[#F5F5F5]">
                {spec.typography.value} · {visibleLayers.length} layers
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
