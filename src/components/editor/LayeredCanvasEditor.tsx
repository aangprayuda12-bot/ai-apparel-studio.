'use client';

import React, { useEffect, useState } from 'react';
import {
  Layers,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ArrowUp,
  ArrowDown,
  Type,
  Image as ImageIcon,
  BadgeCheck,
  FlipHorizontal2,
  RotateCcw,
  Download,
} from 'lucide-react';
import { DesignBriefSpec } from '@/lib/copilotEngine';
import { Language } from '@/types/studio';

export type LayerKind = 'graphic' | 'typography' | 'emblem' | 'image';
export type GarmentSide = 'front' | 'back';

export interface CanvasLayer {
  id: string;
  name: string;
  kind: LayerKind;
  side: GarmentSide;
  visible: boolean;
  locked: boolean;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  color: string;
  textContent?: string;
  fontStyle?: 'serif' | 'mono' | 'sans' | 'gothic';
  imageUrl?: string;
}

interface LayeredCanvasEditorProps {
  spec: DesignBriefSpec;
  layers: CanvasLayer[];
  onChangeLayers: React.Dispatch<React.SetStateAction<CanvasLayer[]>>;
  lang: Language;
  onGoToMockup?: () => void;
}

const imageCache = new Map<string, HTMLImageElement>();

function loadCachedImage(url: string, onReady: () => void): HTMLImageElement | null {
  const existing = imageCache.get(url);
  if (existing) {
    if (existing.complete) return existing;
    return null;
  }
  const img = new Image();
  img.onload = () => {
    onReady();
  };
  img.src = url;
  imageCache.set(url, img);
  return null;
}

function getFontClass(style?: CanvasLayer['fontStyle']) {
  if (style === 'mono') return 'font-mono tracking-widest uppercase';
  if (style === 'gothic') return 'font-serif italic tracking-wider uppercase';
  if (style === 'sans') return 'font-sans font-bold tracking-tight uppercase';
  return 'font-serif tracking-wide';
}

export function exportArtworkSidePng(
  side: GarmentSide,
  spec: DesignBriefSpec,
  layers: CanvasLayer[]
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 2000;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const sideLayers = layers.filter((l) => l.side === side && l.visible);

  ctx.fillStyle = '#101010';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(232, 228, 220, 0.25)';
  ctx.setLineDash([12, 12]);
  ctx.lineWidth = 3;
  ctx.strokeRect(180, 220, 1240, 1520);
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(232, 228, 220, 0.65)';
  ctx.font = '600 22px monospace';
  const zoneInfo =
    side === 'front'
      ? `${spec.frontZone.value} · ${spec.frontSize.value}`
      : `${spec.backZone.value} · ${spec.backSize.value}`;
  ctx.fillText(
    `${side.toUpperCase()} ARTWORK MASTER · ${spec.printMethod.value.toUpperCase()} · ${zoneInfo}`,
    180,
    170
  );

  for (const layer of sideLayers) {
    ctx.save();
    const px = (layer.x / 100) * canvas.width;
    const py = (layer.y / 100) * canvas.height;
    ctx.translate(px, py);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    const s = layer.scale / 100;
    ctx.scale(s, s);
    ctx.strokeStyle = layer.color;
    ctx.fillStyle = layer.color;

    if (layer.kind === 'image' && layer.imageUrl) {
      const cached = imageCache.get(layer.imageUrl);
      if (cached && cached.complete) {
        const maxW = 540;
        const maxH = 620;
        const ratio = Math.min(
          maxW / (cached.naturalWidth || 1),
          maxH / (cached.naturalHeight || 1)
        );
        const drawW = (cached.naturalWidth || maxW) * ratio;
        const drawH = (cached.naturalHeight || maxH) * ratio;
        ctx.drawImage(cached, -drawW / 2, -drawH / 2, drawW, drawH);
      } else {
        ctx.lineWidth = 4;
        ctx.strokeRect(-220, -250, 440, 500);
        ctx.font = '500 22px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(layer.name, 0, 0);
      }
    } else if (layer.kind === 'typography') {
      ctx.font =
        layer.fontStyle === 'mono'
          ? '600 44px monospace'
          : layer.fontStyle === 'sans'
            ? '700 48px sans-serif'
            : 'italic 500 50px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.textContent || layer.name, 0, 0);
    } else if (layer.kind === 'emblem') {
      ctx.lineWidth = 4;
      ctx.strokeRect(-110, -110, 220, 220);
      ctx.font = '700 32px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.textContent || 'ARC', 0, -12);
      ctx.font = '400 20px monospace';
      ctx.fillText('EMBLEM SPEC', 0, 32);
    } else {
      ctx.lineWidth = 4;
      ctx.strokeRect(-220, -250, 440, 500);
      ctx.beginPath();
      ctx.arc(0, -20, 110, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = 'italic 600 38px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(spec.visualStyle.value.slice(0, 3).toUpperCase(), 0, -20);
      ctx.font = '500 22px monospace';
      ctx.fillText(spec.visualStyle.value, 0, 175);
    }

    ctx.restore();
  }

  const slug = (spec.title || 'design')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = `${slug || 'apparel'}-${side}-print.png`;
  link.click();
}

export function LayeredCanvasEditor({
  spec,
  layers,
  onChangeLayers,
  lang,
  onGoToMockup,
}: LayeredCanvasEditorProps) {
  const [activeSide, setActiveSide] = useState<GarmentSide>(() =>
    spec.placement.value === 'Center Chest' || spec.placement.value === 'Left Chest'
      ? 'front'
      : 'back'
  );
  const [selectedId, setSelectedId] = useState<string>(() => layers[0]?.id ?? '');
  const [, setImageTick] = useState<number>(0);

  useEffect(() => {
    for (const l of layers) {
      if (l.kind === 'image' && l.imageUrl) {
        loadCachedImage(l.imageUrl, () => setImageTick((t) => t + 1));
      }
    }
  }, [layers]);

  const sideLayers = layers.filter((l) => l.side === activeSide);
  const selectedLayer =
    layers.find((l) => l.id === selectedId) || sideLayers[0] || layers[0] || null;

  const updateSelected = (patch: Partial<CanvasLayer>) => {
    if (!selectedLayer || selectedLayer.locked) return;
    onChangeLayers((prev) =>
      prev.map((l) => (l.id === selectedLayer.id ? { ...l, ...patch } : l))
    );
  };

  const handleAddLayer = (kind: LayerKind) => {
    const newId = `layer-${kind}-${Date.now()}`;
    const created: CanvasLayer = {
      id: newId,
      name:
        kind === 'typography'
          ? 'New Typography Layer'
          : kind === 'emblem'
            ? 'New Emblem Layer'
            : 'New Graphic Layer',
      kind,
      side: activeSide,
      visible: true,
      locked: false,
      x: 50,
      y: 50,
      scale: kind === 'emblem' ? 75 : 100,
      rotation: 0,
      color: '#E8E4DC',
      textContent: kind === 'typography' ? 'ARCHIVE // LAYER' : kind === 'emblem' ? 'VLT' : undefined,
      fontStyle: 'mono',
    };
    onChangeLayers((prev) => [...prev, created]);
    setSelectedId(newId);
  };

  const handleUploadExternalImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const newId = `layer-upload-${Date.now()}`;
      const newLayer: CanvasLayer = {
        id: newId,
        name: file.name,
        kind: 'image',
        side: activeSide,
        visible: true,
        locked: false,
        x: 50,
        y: 48,
        scale: 100,
        rotation: 0,
        color: '#E8E4DC',
        imageUrl: dataUrl,
      };
      onChangeLayers((prev) => [...prev, newLayer]);
      setSelectedId(newId);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDeleteLayer = (id: string) => {
    onChangeLayers((prev) => prev.filter((l) => l.id !== id));
    if (selectedId === id) {
      setSelectedId('');
    }
  };

  const handleMoveLayerOrder = (id: string, dir: 'up' | 'down') => {
    onChangeLayers((prev) => {
      const idx = prev.findIndex((l) => l.id === id);
      if (idx === -1) return prev;
      const targetIdx = dir === 'up' ? idx + 1 : idx - 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
  };

  const handleResetSelected = () => {
    updateSelected({ x: 50, y: 50, scale: 100, rotation: 0 });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#303030] bg-[#171717] rounded-[6px] px-4 py-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
          {lang === 'id' ? 'TAHAP 3 · KANVAS TATA LETAK' : 'STEP 3 · LAYOUT CANVAS'}
        </span>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] font-mono text-xs text-[#E8E4DC] cursor-pointer transition-colors">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>{lang === 'id' ? '+ Upload Gambar Luar' : '+ Upload Artwork'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleUploadExternalImage}
              className="hidden"
            />
          </label>

          {onGoToMockup && (
            <button
              type="button"
              onClick={onGoToMockup}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-[4px] bg-[#E8E4DC] text-[#101010] hover:bg-white font-medium text-xs transition-colors"
            >
              <span>{lang === 'id' ? 'Lanjut ke Mockup & Export ->' : 'Go to Mockup & Export ->'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 border border-[#303030] bg-[#171717] rounded-[6px] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono text-xs uppercase text-[#E8E4DC]">
              <Layers className="w-4 h-4 text-[#D4F34A]" />
              <span>{lang === 'id' ? 'Daftar Layer' : 'Layers'}</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleAddLayer('graphic')}
                className="p-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] text-[#E8E4DC]"
                title="Add Graphic Layer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleAddLayer('typography')}
                className="p-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] text-[#E8E4DC]"
                title="Add Typography Layer"
              >
                <Type className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleAddLayer('emblem')}
                className="p-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] text-[#E8E4DC]"
                title="Add Emblem Layer"
              >
                <BadgeCheck className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-[4px] bg-[#101010] border border-[#282828]">
            <button
              type="button"
              onClick={() => setActiveSide('front')}
              className={`py-1.5 rounded-[3px] font-mono text-[11px] uppercase transition-colors ${
                activeSide === 'front'
                  ? 'bg-[#E8E4DC] text-[#101010] font-semibold'
                  : 'text-[#A0A0A0] hover:text-[#F5F5F5]'
              }`}
            >
              {lang === 'id' ? 'Sisi Depan' : 'Front'}
            </button>
            <button
              type="button"
              onClick={() => setActiveSide('back')}
              className={`py-1.5 rounded-[3px] font-mono text-[11px] uppercase transition-colors ${
                activeSide === 'back'
                  ? 'bg-[#E8E4DC] text-[#101010] font-semibold'
                  : 'text-[#A0A0A0] hover:text-[#F5F5F5]'
              }`}
            >
              {lang === 'id' ? 'Sisi Belakang' : 'Back'}
            </button>
          </div>

          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {sideLayers.length === 0 && (
              <div className="p-4 rounded-[4px] border border-dashed border-[#303030] text-center font-mono text-[11px] text-[#707070]">
                {lang === 'id'
                  ? 'Belum ada layer di sisi ini. Tambah layer atau upload gambar.'
                  : 'No layers on this side yet.'}
              </div>
            )}

            {sideLayers.map((layer) => {
              const active = selectedLayer?.id === layer.id;
              return (
                <div
                  key={layer.id}
                  onClick={() => setSelectedId(layer.id)}
                  className={`p-2.5 rounded-[4px] border cursor-pointer transition-colors ${
                    active
                      ? 'border-[#E8E4DC] bg-[#202020]'
                      : 'border-[#2B2B2B] bg-[#121212] hover:border-[#454545]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[#F5F5F5] truncate">{layer.name}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onChangeLayers((prev) =>
                            prev.map((item) =>
                              item.id === layer.id ? { ...item, visible: !item.visible } : item
                            )
                          );
                        }}
                        className="p-1 text-[#A0A0A0] hover:text-[#F5F5F5]"
                      >
                        {layer.visible ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onChangeLayers((prev) =>
                            prev.map((item) =>
                              item.id === layer.id ? { ...item, locked: !item.locked } : item
                            )
                          );
                        }}
                        className="p-1 text-[#A0A0A0] hover:text-[#F5F5F5]"
                      >
                        {layer.locked ? (
                          <Lock className="w-3.5 h-3.5 text-[#D4F34A]" />
                        ) : (
                          <Unlock className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveLayerOrder(layer.id, 'up');
                        }}
                        className="p-1 text-[#A0A0A0] hover:text-[#F5F5F5]"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveLayerOrder(layer.id, 'down');
                        }}
                        className="p-1 text-[#A0A0A0] hover:text-[#F5F5F5]"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteLayer(layer.id);
                        }}
                        className="p-1 text-[#A0A0A0] hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-[#707070]">
                    <span>{layer.kind}</span>
                    <span>
                      X:{layer.x}% Y:{layer.y}% · {layer.scale}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 border border-[#303030] bg-[#171717] rounded-[6px] p-5 flex flex-col items-center justify-between gap-4">
          <div className="w-full flex items-center justify-between font-mono text-[11px] text-[#A0A0A0]">
            <span>
              {activeSide === 'front'
                ? `${spec.frontZone.value} · ${spec.frontSize.value}`
                : `${spec.backZone.value} · ${spec.backSize.value}`}
            </span>
            <button
              type="button"
              onClick={() => setActiveSide(activeSide === 'front' ? 'back' : 'front')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] text-[#E8E4DC]"
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              <span>{lang === 'id' ? 'Balik Sisi' : 'Flip Side'}</span>
            </button>
          </div>

          <div className="relative w-full max-w-[380px] aspect-[4/5] bg-[#101010] border border-[#303030] rounded-[6px] overflow-hidden">
            <div className="absolute inset-6 border border-dashed border-[#2C2C2C] pointer-events-none" />

            {sideLayers
              .filter((l) => l.visible)
              .map((layer) => {
                const isSelected = selectedLayer?.id === layer.id;
                return (
                  <div
                    key={layer.id}
                    onClick={() => setSelectedId(layer.id)}
                    style={{
                      left: `${layer.x}%`,
                      top: `${layer.y}%`,
                      transform: `translate(-50%, -50%) rotate(${layer.rotation}deg) scale(${layer.scale / 100})`,
                      color: layer.color,
                      borderColor: isSelected ? '#D4F34A' : 'transparent',
                    }}
                    className={`absolute cursor-pointer select-none px-3 py-2 border transition-colors ${
                      isSelected ? 'ring-1 ring-[#D4F34A]/50' : ''
                    }`}
                  >
                    {layer.kind === 'image' && layer.imageUrl ? (
                      <img
                        src={layer.imageUrl}
                        alt={layer.name}
                        className="max-w-[180px] max-h-[210px] object-contain pointer-events-none"
                      />
                    ) : layer.kind === 'typography' ? (
                      <div className={`text-lg font-bold whitespace-nowrap ${getFontClass(layer.fontStyle)}`}>
                        {layer.textContent || layer.name}
                      </div>
                    ) : layer.kind === 'emblem' ? (
                      <div
                        className="w-24 h-24 border flex flex-col items-center justify-center font-mono text-xs"
                        style={{ borderColor: layer.color }}
                      >
                        <span className="font-bold">{layer.textContent || 'VLT'}</span>
                        <span className="text-[9px] opacity-70">EMBLEM</span>
                      </div>
                    ) : (
                      <div
                        className="w-36 h-44 border flex flex-col items-center justify-center p-2 text-center"
                        style={{ borderColor: layer.color }}
                      >
                        <div
                          className="w-16 h-16 rounded-full border flex items-center justify-center font-serif italic text-sm"
                          style={{ borderColor: layer.color }}
                        >
                          GFX
                        </div>
                        <span className="mt-2 font-mono text-[10px] truncate max-w-full">
                          {layer.name}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>

          <div className="w-full flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#262626]">
            <button
              type="button"
              onClick={handleResetSelected}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] font-mono text-xs text-[#E8E4DC]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'id' ? 'Reset Posisi Layer' : 'Reset Transform'}</span>
            </button>

            <button
              type="button"
              onClick={() => exportArtworkSidePng(activeSide, spec, layers)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#303030] bg-[#101010] hover:border-[#E8E4DC] font-mono text-xs text-[#E8E4DC]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'id' ? 'Export PNG Sisi Ini' : 'Export Side PNG'}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-3 border border-[#303030] bg-[#171717] rounded-[6px] p-4 space-y-4">
          <div className="font-mono text-xs uppercase text-[#E8E4DC]">
            {lang === 'id' ? 'Properti Layer' : 'Layer Properties'}
          </div>

          {selectedLayer ? (
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-mono text-[10px] text-[#A0A0A0] uppercase mb-1">
                  {lang === 'id' ? 'Nama Layer' : 'Layer Name'}
                </label>
                <input
                  type="text"
                  value={selectedLayer.name}
                  disabled={selectedLayer.locked}
                  onChange={(e) => updateSelected({ name: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-[4px] bg-[#101010] border border-[#303030] text-[#F5F5F5] text-xs"
                />
              </div>

              {(selectedLayer.kind === 'typography' || selectedLayer.kind === 'emblem') && (
                <div>
                  <label className="block font-mono text-[10px] text-[#A0A0A0] uppercase mb-1">
                    {lang === 'id' ? 'Isi Teks' : 'Text Content'}
                  </label>
                  <input
                    type="text"
                    value={selectedLayer.textContent || ''}
                    disabled={selectedLayer.locked}
                    onChange={(e) => updateSelected({ textContent: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-[4px] bg-[#101010] border border-[#303030] text-[#F5F5F5] text-xs"
                  />
                </div>
              )}

              <div>
                <div className="flex justify-between font-mono text-[10px] text-[#A0A0A0] mb-1">
                  <span>POSISI X</span>
                  <span>{selectedLayer.x}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={90}
                  value={selectedLayer.x}
                  disabled={selectedLayer.locked}
                  onChange={(e) => updateSelected({ x: Number(e.target.value) })}
                  className="w-full accent-[#E8E4DC]"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-[10px] text-[#A0A0A0] mb-1">
                  <span>POSISI Y</span>
                  <span>{selectedLayer.y}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={90}
                  value={selectedLayer.y}
                  disabled={selectedLayer.locked}
                  onChange={(e) => updateSelected({ y: Number(e.target.value) })}
                  className="w-full accent-[#E8E4DC]"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-[10px] text-[#A0A0A0] mb-1">
                  <span>SKALA</span>
                  <span>{selectedLayer.scale}%</span>
                </div>
                <input
                  type="range"
                  min={35}
                  max={180}
                  value={selectedLayer.scale}
                  disabled={selectedLayer.locked}
                  onChange={(e) => updateSelected({ scale: Number(e.target.value) })}
                  className="w-full accent-[#E8E4DC]"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-[10px] text-[#A0A0A0] mb-1">
                  <span>ROTASI</span>
                  <span>{selectedLayer.rotation}°</span>
                </div>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={selectedLayer.rotation}
                  disabled={selectedLayer.locked}
                  onChange={(e) => updateSelected({ rotation: Number(e.target.value) })}
                  className="w-full accent-[#E8E4DC]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] text-[#A0A0A0] uppercase mb-1">
                  {lang === 'id' ? 'Warna Tinta' : 'Ink Color'}
                </label>
                <div className="flex items-center gap-2">
                  {['#E8E4DC', '#D4F34A', '#DC2626', '#38BDF8', '#F59E0B'].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => updateSelected({ color: hex })}
                      className={`w-6 h-6 rounded-full border ${
                        selectedLayer.color === hex ? 'border-white scale-110' : 'border-[#303030]'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="font-mono text-[11px] text-[#707070]">
              {lang === 'id' ? 'Pilih layer untuk mengatur properti.' : 'Select a layer to edit.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}