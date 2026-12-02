'use client';

import React, { useState } from 'react';
import { Shirt, Eye, Layers, Sparkles, Download } from 'lucide-react';
import { DesignBriefSpec } from '@/lib/copilotEngine';
import { CanvasLayer, GarmentSide } from '@/components/editor/LayeredCanvasEditor';
import { Language } from '@/types/studio';

interface MockupStudioProps {
  spec: DesignBriefSpec;
  layers: CanvasLayer[];
  lang: Language;
  onGoToEditor: () => void;
  onGoToProduction: () => void;
}

interface ColorwayOption {
  id: string;
  name: string;
  fabricHex: string;
  inkHex: string;
  isLightFabric?: boolean;
}

const COLORWAYS: ColorwayOption[] = [
  { id: 'washed-charcoal', name: 'Washed Charcoal / Bone', fabricHex: '#181818', inkHex: '#E8E4DC' },
  { id: 'jet-black', name: 'Jet Black / Electric Lime', fabricHex: '#101010', inkHex: '#D4F34A' },
  { id: 'vintage-bone', name: 'Vintage Bone / Charcoal', fabricHex: '#E8E4DC', inkHex: '#101010', isLightFabric: true },
  { id: 'ash-slate', name: 'Ash Slate / Warm Bone', fabricHex: '#2A2A2A', inkHex: '#E8E4DC' },
  { id: 'deep-espresso', name: 'Deep Espresso / Ecru', fabricHex: '#1C1917', inkHex: '#F5F5F4' },
];

function getFontClass(style?: CanvasLayer['fontStyle']) {
  if (style === 'mono') return 'font-mono tracking-widest uppercase';
  if (style === 'gothic') return 'font-serif italic tracking-wider uppercase';
  if (style === 'sans') return 'font-sans font-bold tracking-tight uppercase';
  return 'font-serif tracking-wide';
}

function downloadMockupSidePng(
  side: GarmentSide,
  spec: DesignBriefSpec,
  layers: CanvasLayer[],
  colorway: ColorwayOption
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 1750;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#121212';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = colorway.fabricHex;
  ctx.strokeStyle = '#454545';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(170, 170, 1060, 1360, 48);
  ctx.fill();
  ctx.stroke();

  const textBase = colorway.isLightFabric ? '#101010' : '#F5F5F5';
  ctx.fillStyle = textBase;
  ctx.font = '600 24px monospace';
  ctx.fillText(
    `${side.toUpperCase()} MOCKUP · ${spec.garment.value.toUpperCase()} (${spec.fit.value.toUpperCase()})`,
    220,
    230
  );

  const sideLayers = layers.filter((l) => l.side === side && l.visible);
  for (const layer of sideLayers) {
    ctx.save();
    const px = 170 + (layer.x / 100) * 1060;
    const py = 260 + (layer.y / 100) * 1140;
    ctx.translate(px, py);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    const s = layer.scale / 100;
    ctx.scale(s, s);

    const effectiveColor =
      layer.color === '#E8E4DC' && colorway.isLightFabric
        ? '#101010'
        : layer.color === '#101010' && !colorway.isLightFabric
          ? colorway.inkHex
          : layer.color;

    ctx.strokeStyle = effectiveColor;
    ctx.fillStyle = effectiveColor;

    if (layer.kind === 'image' && layer.imageUrl) {
      const imgEl = document.querySelector(`img[src="${layer.imageUrl.replace(/"/g, '&quot;')}"]`) as HTMLImageElement | null;
      if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
        const maxW = 420;
        const maxH = 480;
        const ratio = Math.min(maxW / imgEl.naturalWidth, maxH / imgEl.naturalHeight);
        const w = imgEl.naturalWidth * ratio;
        const h = imgEl.naturalHeight * ratio;
        ctx.drawImage(imgEl, -w / 2, -h / 2, w, h);
      } else {
        ctx.lineWidth = 3;
        ctx.strokeRect(-160, -180, 320, 360);
        ctx.font = '500 22px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(layer.name, 0, 0);
      }
    } else if (layer.kind === 'typography') {
      ctx.font =
        layer.fontStyle === 'mono'
          ? '600 34px monospace'
          : layer.fontStyle === 'sans'
            ? '700 36px sans-serif'
            : 'italic 500 38px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.textContent || layer.name, 0, 0);
    } else if (layer.kind === 'emblem') {
      ctx.lineWidth = 3;
      ctx.strokeRect(-80, -80, 160, 160);
      ctx.font = '700 24px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.textContent || 'ARC', 0, 0);
    } else {
      ctx.lineWidth = 3;
      ctx.strokeRect(-160, -180, 320, 360);
      ctx.beginPath();
      ctx.arc(0, -10, 80, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = 'italic 600 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(spec.visualStyle.value.slice(0, 3).toUpperCase(), 0, -10);
    }

    ctx.restore();
  }

  ctx.fillStyle = '#A0A0A0';
  ctx.font = '500 22px monospace';
  const specLine =
    side === 'front'
      ? `FRONT: ${spec.frontZone.value} · ${spec.frontSize.value}`
      : `BACK: ${spec.backZone.value} · ${spec.backSize.value}`;
  ctx.fillText(`${colorway.name} · ${specLine}`, 170, 1590);

  const slug = (spec.title || 'mockup')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = `${slug || 'apparel'}-mockup-${side}.png`;
  link.click();
}

function GarmentMockupCard({
  side,
  spec,
  layers,
  colorway,
  framing,
  lang,
  onDownloadSide,
}: {
  side: GarmentSide;
  spec: DesignBriefSpec;
  layers: CanvasLayer[];
  colorway: ColorwayOption;
  framing: 'studio' | 'editorial';
  lang: Language;
  onDownloadSide: () => void;
}) {
  const sideLayers = layers.filter((l) => l.side === side && l.visible);
  const zoneSpec =
    side === 'front'
      ? `${spec.frontZone.value} · ${spec.frontSize.value}`
      : `${spec.backZone.value} · ${spec.backSize.value}`;

  return (
    <div className="border border-[#303030] bg-[#141414] rounded-[6px] p-4 flex flex-col justify-between space-y-3">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-[#303030] bg-[#171717] rounded-[6px] px-4 py-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
          {lang === 'id' ? 'TAHAP 4 · MOCKUP & EXPORT' : 'STEP 4 · MOCKUP & EXPORT'}
        </span>
        {onGoToEditor && (
          <button
            type="button"
            onClick={onGoToEditor}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] font-mono text-xs text-[#E8E4DC] transition-colors"
          >
            <span>{lang === 'id' ? '<- Kembali Edit Kanvas' : '<- Back to Canvas'}</span>
          </button>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
        <span className="uppercase tracking-widest text-[#E8E4DC]">{side} MOCKUP</span>
        <button
          type="button"
          onClick={onDownloadSide}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-[3px] border border-[#303030] bg-[#202020] hover:border-[#E8E4DC] text-[#E8E4DC]"
        >
          <Download className="w-3 h-3" />
          <span>PNG {side.toUpperCase()}</span>
        </button>
      </div>

      <div className="font-mono text-[10px] text-[#707070] truncate">{zoneSpec}</div>

      <div
        className={`rounded-[6px] flex items-center justify-center p-5 ${
          framing === 'editorial'
            ? 'bg-gradient-to-b from-[#1E1E1E] to-[#111111] border border-[#2C2C2C]'
            : 'bg-[#101010]'
        }`}
      >
        <div
          style={{
            backgroundColor: colorway.fabricHex,
            color: colorway.isLightFabric ? '#101010' : '#F5F5F5',
          }}
          className="relative w-full max-w-[300px] aspect-[4/5] rounded-[14px] border border-[#3E3E3E] shadow-2xl overflow-hidden flex flex-col justify-between p-5"
        >
          <div className="flex items-center justify-between font-mono text-[9px] opacity-60">
            <span>{spec.garment.value.toUpperCase()}</span>
            <span>{spec.fit.value.toUpperCase()}</span>
          </div>

          <div className="relative flex-1 my-2">
            {sideLayers.length === 0 ? (
              <div className="h-full flex items-center justify-center font-mono text-[9px] opacity-40">
                {lang === 'id' ? 'TIDAK ADA LAYER AKTIF' : 'NO ACTIVE LAYERS'}
              </div>
            ) : (
              sideLayers.map((layer) => {
                const effectiveColor =
                  layer.color === '#E8E4DC' && colorway.isLightFabric
                    ? '#101010'
                    : layer.color === '#101010' && !colorway.isLightFabric
                      ? colorway.inkHex
                      : layer.color;

                return (
                  <div
                    key={layer.id}
                    style={{
                      left: `${layer.x}%`,
                      top: `${layer.y}%`,
                      transform: `translate(-50%, -50%) scale(${layer.scale / 100}) rotate(${layer.rotation}deg)`,
                      color: effectiveColor,
                    }}
                    className="absolute select-none pointer-events-none"
                  >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-[#303030] bg-[#171717] rounded-[6px] px-4 py-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
          {lang === 'id' ? 'TAHAP 4 · MOCKUP & EXPORT' : 'STEP 4 · MOCKUP & EXPORT'}
        </span>
        {onGoToEditor && (
          <button
            type="button"
            onClick={onGoToEditor}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] font-mono text-xs text-[#E8E4DC] transition-colors"
          >
            <span>{lang === 'id' ? '<- Kembali Edit Kanvas' : '<- Back to Canvas'}</span>
          </button>
        )}
      </div>
                    {layer.kind === 'image' && layer.imageUrl && (
                      <img
                        src={layer.imageUrl}
                        alt={layer.name}
                        className="w-28 h-32 object-contain rounded-[4px]"
                      />
                    )}

                    {layer.kind === 'typography' && (
                      <div className={`text-xs sm:text-sm whitespace-nowrap ${getFontClass(layer.fontStyle)}`}>
                        {layer.textContent || layer.name}
                      </div>
                    )}

                    {layer.kind === 'emblem' && (
                      <div className="w-14 h-14 border border-current rounded-[4px] flex flex-col items-center justify-center font-mono text-[8px] tracking-widest">
                        <span>{layer.textContent || 'ARC'}</span>
                        <span className="opacity-70 text-[7px]">SPEC</span>
                      </div>
                    )}

                    {layer.kind === 'graphic' && (
                      <div className="w-28 h-32 border border-current/70 rounded-[4px] p-2 flex flex-col justify-between bg-current/5">
                        <div className="flex items-center justify-between font-mono text-[7px] opacity-80">
                          <span>{spec.printMethod.value.toUpperCase()}</span>
                          <span>300DPI</span>
                        </div>
                        <div className="my-auto mx-auto w-14 h-14 rounded-full border border-current/80 flex items-center justify-center font-serif text-xs italic">
                          {spec.visualStyle.value.slice(0, 3).toUpperCase()}
                        </div>
                        <div className="font-mono text-[7px] text-center opacity-75 truncate">
                          {spec.visualStyle.value}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between font-mono text-[9px] opacity-60">
            <span>{colorway.name.split('/')[0].trim().toUpperCase()}</span>
            <span>{spec.printMethod.value.toUpperCase()}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] text-[#707070]">
        <span>{lang === 'id' ? 'Layer terpasang' : 'Active layers'}: {sideLayers.length}</span>
        <span>{framing === 'editorial' ? 'LOOKBOOK FRAMING' : 'STUDIO FLAT'}</span>
      </div>
    </div>
  );
}

export function MockupStudio({
  spec,
  layers,
  lang,
  onGoToEditor,
  onGoToProduction,
}: MockupStudioProps) {
  const [selectedColorwayId, setSelectedColorwayId] = useState<string>(COLORWAYS[0].id);
  const [viewMode, setViewMode] = useState<'both' | 'front' | 'back'>('both');
  const [framing, setFraming] = useState<'studio' | 'editorial'>('studio');

  const activeColorway =
    COLORWAYS.find((c) => c.id === selectedColorwayId) ?? COLORWAYS[0];

  return (
    <div className="space-y-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-[#303030] bg-[#171717] rounded-[6px] px-4 py-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
          {lang === 'id' ? 'TAHAP 4 · MOCKUP & EXPORT' : 'STEP 4 · MOCKUP & EXPORT'}
        </span>
        {onGoToEditor && (
          <button
            type="button"
            onClick={onGoToEditor}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] font-mono text-xs text-[#E8E4DC] transition-colors"
          >
            <span>{lang === 'id' ? '<- Kembali Edit Kanvas' : '<- Back to Canvas'}</span>
          </button>
        )}
      </div>
      <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#707070]">
            {lang === 'id'
              ? 'FASE 4 · PRATINJAU MOCKUP MULTI-SUDUT'
              : 'PHASE 4 · MULTI-ANGLE GARMENT MOCKUP STUDIO'}
          </span>
          <h1 className="font-serif text-2xl text-[#F5F5F5]">
            {spec.title} — {spec.garment.value} ({spec.fit.value})
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onGoToEditor}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#505050] font-mono text-xs text-[#E8E4DC]"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{lang === 'id' ? 'Edit Layer' : 'Edit Layers'}</span>
          </button>
          <button
            type="button"
            onClick={onGoToProduction}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{lang === 'id' ? 'Cek Pusat Produksi' : 'Production Check'}</span>
          </button>
        </div>
      </div>

      <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-6 space-y-2">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-[#A0A0A0]">
            {lang === 'id' ? 'Pilihan Colorway Kain & Tinta' : 'Fabric & Ink Colorway'}
          </span>
          <div className="flex flex-wrap gap-2">
            {COLORWAYS.map((cw) => (
              <button
                key={cw.id}
                type="button"
                onClick={() => setSelectedColorwayId(cw.id)}
                className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-[4px] border font-mono text-[11px] ${
                  selectedColorwayId === cw.id
                    ? 'bg-[#202020] border-[#E8E4DC] text-[#F5F5F5]'
                    : 'bg-[#101010] border-[#2C2C2C] text-[#A0A0A0]'
                }`}
              >
                <span
                  style={{ backgroundColor: cw.fabricHex }}
                  className="w-3 h-3 rounded-[2px] border border-[#606060]"
                />
                <span>{cw.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 space-y-2">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-[#A0A0A0]">
            {lang === 'id' ? 'Sudut Tampilan' : 'Camera Angle'}
          </span>
          <div className="inline-flex rounded-[4px] border border-[#303030] bg-[#101010] p-0.5 w-full">
            {(['both', 'front', 'back'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={`flex-1 py-1.5 rounded-[3px] font-mono text-[11px] uppercase ${
                  viewMode === m
                    ? 'bg-[#202020] text-[#E8E4DC] border border-[#404040]'
                    : 'text-[#707070] hover:text-[#A0A0A0]'
                }`}
              >
                {m === 'both' ? (lang === 'id' ? 'Depan & Blkg' : 'Both') : m}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 space-y-2">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-[#A0A0A0]">
            {lang === 'id' ? 'Gaya Framing' : 'Framing Preset'}
          </span>
          <div className="inline-flex rounded-[4px] border border-[#303030] bg-[#101010] p-0.5 w-full">
            <button
              type="button"
              onClick={() => setFraming('studio')}
              className={`flex-1 py-1.5 rounded-[3px] font-mono text-[11px] ${
                framing === 'studio'
                  ? 'bg-[#202020] text-[#E8E4DC] border border-[#404040]'
                  : 'text-[#707070]'
              }`}
            >
              Studio
            </button>
            <button
              type="button"
              onClick={() => setFraming('editorial')}
              className={`flex-1 py-1.5 rounded-[3px] font-mono text-[11px] ${
                framing === 'editorial'
                  ? 'bg-[#202020] text-[#E8E4DC] border border-[#404040]'
                  : 'text-[#707070]'
              }`}
            >
              Lookbook
            </button>
          </div>
        </div>
      </div>

      <div
        className={`grid gap-6 ${
          viewMode === 'both' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 max-w-xl mx-auto'
        }`}
      >
        {(viewMode === 'both' || viewMode === 'front') && (
          <GarmentMockupCard
            side="front"
            spec={spec}
            layers={layers}
            colorway={activeColorway}
            framing={framing}
            lang={lang}
            onDownloadSide={() => downloadMockupSidePng('front', spec, layers, activeColorway)}
          />
        )}
        {(viewMode === 'both' || viewMode === 'back') && (
          <GarmentMockupCard
            side="back"
            spec={spec}
            layers={layers}
            colorway={activeColorway}
            framing={framing}
            lang={lang}
            onDownloadSide={() => downloadMockupSidePng('back', spec, layers, activeColorway)}
          />
        )}
      </div>

      <div className="border border-[#303030] bg-[#171717] rounded-[6px] p-4 flex items-center gap-3 text-xs text-[#A0A0A0]">
        <Shirt className="w-4 h-4 text-[#E8E4DC] shrink-0" />
        <span>
          {lang === 'id'
            ? 'Setiap sisi (Front, Back, dan Mockup)—termasuk layer gambar yang di-import—bisa diunduh sebagai file PNG terpisah.'
            : 'Each view (Front artwork, Back artwork, and Mockup preview)—including imported image layers—can be exported as a separate PNG.'}
        </span>
        <Eye className="w-4 h-4 text-[#707070] shrink-0 ml-auto hidden sm:block" />
      </div>
    </div>
  );
}
